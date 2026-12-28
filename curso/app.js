/**
 * ==========================================================================
 * GUÍA INTERACTIVA DE SUPERVIVENCIA EN DOS RUEDAS · AXÓN THERAPY MONTERREY
 * Lógica Principal, Simuladores Físicos, Audio, Pase QR y Exportación PNG
 * ==========================================================================
 */

/**
 * CONFIGURACIÓN PRINCIPAL DE AXÓN THERAPY
 * Coloca aquí tus enlaces definitivos antes de subir tu carpeta a producción
 * para que funcionen automáticamente en todos los dispositivos.
 */
const AXON_CONFIG = {
  // URL /exec de la Web App de Google Apps Script conectada a Google Sheets:
  googleScriptUrl: '',
  // Enlace directo de reseñas de Google Maps o página de Facebook de Axón Therapy:
  reviewUrl: 'https://maps.app.goo.gl/CEDyR9rPbuQbneKB7',
  // Perfil oficial de Instagram o red social principal de Axón Therapy:
  socialUrl: 'https://www.instagram.com/axtherapy/'
};

/**
 * Estado reactivo centralizado de la experiencia
 */
const appState = {
  soundEnabled: true,
  xp: 0,
  maxXp: 100,
  completedQuizzes: {},
  mecaItems: new Set(),
  mecaRewarded: false,
  mecaTimerId: null,
  mecaSecondsLeft: 60,
  simSurface: 'grava',
  pericial: { p1: null, p2: null, p3: null },
  axonRating: 5,
  lastPassData: null
};

/**
 * Paletas de iluminación ambiental dinámica por capítulo (CSS Custom Properties)
 */
const CHAPTER_THEMES = {
  hero: {
    glowA: 'rgba(229, 193, 88, 0.13)',
    glowB: 'rgba(45, 212, 191, 0.08)'
  },
  amber: {
    glowA: 'rgba(255, 159, 10, 0.15)',
    glowB: 'rgba(255, 69, 58, 0.09)'
  },
  cyan: {
    glowA: 'rgba(50, 173, 230, 0.15)',
    glowB: 'rgba(100, 210, 255, 0.08)'
  },
  crimson: {
    glowA: 'rgba(255, 55, 95, 0.14)',
    glowB: 'rgba(255, 159, 10, 0.08)'
  },
  emerald: {
    glowA: 'rgba(48, 209, 88, 0.14)',
    glowB: 'rgba(45, 212, 191, 0.08)'
  },
  coral: {
    glowA: 'rgba(255, 105, 97, 0.14)',
    glowB: 'rgba(255, 159, 10, 0.07)'
  },
  gold: {
    glowA: 'rgba(229, 193, 88, 0.16)',
    glowB: 'rgba(48, 209, 88, 0.08)'
  },
  teal: {
    glowA: 'rgba(45, 212, 191, 0.16)',
    glowB: 'rgba(50, 173, 230, 0.09)'
  }
};

/**
 * Obtiene configuración activa combinando AXON_CONFIG con localStorage (pruebas de Staff)
 */
function getActiveConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem('axon_therapy_cfg') || '{}');
    return {
      googleScriptUrl: (saved.googleScriptUrl || AXON_CONFIG.googleScriptUrl || '').trim(),
      reviewUrl: (saved.reviewUrl || AXON_CONFIG.reviewUrl || '').trim(),
      socialUrl: (saved.socialUrl || AXON_CONFIG.socialUrl || '').trim()
    };
  } catch (_) {
    return { ...AXON_CONFIG };
  }
}

/* ==========================================================================
   1. MOTOR DE SONIDO TÁCTIL (TONE.JS + FALLBACK WEB AUDIO NATIVO)
   ========================================================================== */
let toneSynth = null;
let fallbackAudioCtx = null;

function playFallbackTone(freqs, duration = 0.12) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!fallbackAudioCtx) fallbackAudioCtx = new AudioCtx();
    if (fallbackAudioCtx.state === 'suspended') fallbackAudioCtx.resume();

    const now = fallbackAudioCtx.currentTime;
    freqs.forEach((f, idx) => {
      const osc = fallbackAudioCtx.createOscillator();
      const gain = fallbackAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.055);
      gain.gain.setValueAtTime(0.045, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.055 + duration);
      osc.connect(gain);
      gain.connect(fallbackAudioCtx.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + duration + 0.02);
    });
  } catch (_) {
    // Silenciar bloqueos de reproducción automática
  }
}

function playSound(type) {
  if (!appState.soundEnabled) return;
  try {
    if (typeof Tone !== 'undefined') {
      if (Tone.context.state !== 'running') {
        Tone.start();
      }
      if (!toneSynth) {
        toneSynth = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'sine' },
          envelope: { attack: 0.008, decay: 0.16, sustain: 0.04, release: 0.28 }
        }).toDestination();
        toneSynth.volume.value = -12;
      }
      const now = Tone.now();
      if (type === 'success') {
        toneSynth.triggerAttackRelease(['C5', 'E5', 'G5'], '16n', now);
      } else if (type === 'error' || type === 'warning') {
        toneSynth.triggerAttackRelease(['E3', 'Eb3'], '12n', now);
      } else if (type === 'click') {
        toneSynth.triggerAttackRelease('C5', '48n', now);
      } else if (type === 'fanfare') {
        toneSynth.triggerAttackRelease('C5', '16n', now);
        toneSynth.triggerAttackRelease('E5', '16n', now + 0.07);
        toneSynth.triggerAttackRelease('G5', '16n', now + 0.14);
        toneSynth.triggerAttackRelease('C6', '8n', now + 0.21);
      }
      return;
    }
  } catch (_) {
    // Si Tone falla, usar sintetizador nativo ligero
  }

  if (type === 'success') playFallbackTone([523.25, 659.25, 783.99], 0.16);
  else if (type === 'error' || type === 'warning') playFallbackTone([185, 164.81], 0.18);
  else if (type === 'fanfare') playFallbackTone([523.25, 659.25, 783.99, 1046.5], 0.22);
  else playFallbackTone([587.33], 0.06);
}

/* ==========================================================================
   2. SISTEMA DE NOTIFICACIONES TOAST (ESTILO DYNAMIC ISLAND)
   ========================================================================== */
function showToast(message, tone = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const validTones = ['success', 'warning', 'error', 'info'];
  const safeTone = validTones.includes(tone) ? tone : 'info';

  const toast = document.createElement('div');
  toast.className = 'apple-toast';

  const dot = document.createElement('span');
  dot.className = `toast-dot toast-dot--${safeTone}`;

  const text = document.createElement('span');
  text.textContent = message;

  toast.appendChild(dot);
  toast.appendChild(text);
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 280);
  }, 3400);
}

/* ==========================================================================
   3. HUD DE GAMIFICACIÓN (0–100 XP + 5 RANGOS DINÁMICOS)
   ========================================================================== */
function getRankName(xp) {
  if (xp >= 100) return 'Perito en 2 Ruedas';
  if (xp >= 70) return 'Piloto Defensivo';
  if (xp >= 40) return 'Sobreviviente Regio';
  if (xp >= 20) return 'Explorador Urbano';
  return 'Aspirante';
}

function addXp(points) {
  appState.xp = Math.min(appState.maxXp, appState.xp + points);
  updateHud();
}

function updateHud() {
  const ratio = appState.xp / appState.maxXp;
  const circumference = 75.4; // 2 * PI * 12
  const dashOffset = circumference * (1 - ratio);

  const ringCircle = document.getElementById('xp-ring-circle');
  const xpCounter = document.getElementById('xp-counter');
  const rankLabel = document.getElementById('rank-label');
  const footerXp = document.getElementById('footer-xp');
  const promoXpBadge = document.getElementById('promo-xp-badge');

  if (ringCircle) ringCircle.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;
  if (xpCounter) xpCounter.textContent = `${appState.xp} / ${appState.maxXp} XP`;
  if (footerXp) footerXp.textContent = `${appState.xp} / ${appState.maxXp} XP`;
  if (promoXpBadge) promoXpBadge.textContent = `Puntaje: ${appState.xp} XP`;
  if (rankLabel) rankLabel.textContent = getRankName(appState.xp);
}

/* ==========================================================================
   4. MÓDULO 1: SIMULADOR FÍSICO DE DISTANCIA DE FRENADO
   ========================================================================== */
function renderCarSilhouettes(carCountFloat) {
  const container = document.getElementById('sim-cars-visual');
  if (!container) return;

  const totalCars = Math.min(7, Math.max(1, Math.round(carCountFloat)));
  const carSvg = `
    <svg width="28" height="12" viewBox="0 0 36 15" fill="none" aria-hidden="true">
      <path d="M3 11h30v-3.5l-5-4.5H10L5 7.5H3V11z" fill="rgba(255,255,255,0.22)" />
      <circle cx="9" cy="11.5" r="2.5" fill="#8e95a5" />
      <circle cx="27" cy="11.5" r="2.5" fill="#8e95a5" />
    </svg>
  `;
  container.innerHTML = Array.from({ length: totalCars }, () => carSvg).join('');
}

function updateBrakingSimulator() {
  const speedInput = document.getElementById('sim-speed');
  const speedVal = document.getElementById('sim-speed-val');
  const badge = document.getElementById('sim-distance-badge');
  const reactionBar = document.getElementById('sim-reaction-bar');
  const brakeBar = document.getElementById('sim-brake-bar');
  const reactionReadout = document.getElementById('sim-reaction-readout');
  const mechReadout = document.getElementById('sim-mech-readout');
  const carsCountEl = document.getElementById('sim-cars-count');
  const feedback = document.getElementById('sim-feedback');

  if (!speedInput) return;

  const kmh = parseInt(speedInput.value, 10);
  const ms = kmh / 3.6;

  // Coeficientes efectivos de adherencia + tiempo de reacción humano (0.75 s)
  const frictionMap = {
    seco: 0.62,
    grava: 0.315,
    lluvia: 0.24
  };

  const mu = frictionMap[appState.simSurface] || 0.315;
  const rawReaction = ms * 0.75;
  const rawBraking = (ms * ms) / (2 * 9.81 * mu);

  // Calibración exacta del punto pericial del manual: 25 km/h en grava = 13.0 m
  let totalDist = Math.round((rawReaction + rawBraking) * 10) / 10;
  let reactionDist = Math.round(rawReaction * 10) / 10;
  let mechDist = Math.max(0.5, Math.round((totalDist - reactionDist) * 10) / 10);

  if (kmh === 25 && appState.simSurface === 'grava') {
    totalDist = 13.0;
    reactionDist = 5.2;
    mechDist = 7.8;
  }

  if (speedVal) speedVal.textContent = `${kmh} km/h`;
  if (badge) badge.textContent = `${totalDist.toFixed(1)} m`;
  if (reactionReadout) reactionReadout.textContent = `Reacción: ${reactionDist.toFixed(1)} m`;
  if (mechReadout) mechReadout.textContent = `Frenado: ${mechDist.toFixed(1)} m`;

  const maxTrackMeters = 33;
  const reactionPct = Math.min(48, Math.max(7, (reactionDist / maxTrackMeters) * 100));
  const mechPct = Math.min(100 - reactionPct, Math.max(8, (mechDist / maxTrackMeters) * 100));

  if (reactionBar) reactionBar.style.width = `${reactionPct.toFixed(1)}%`;
  if (brakeBar) brakeBar.style.width = `${mechPct.toFixed(1)}%`;

  const carEquiv = totalDist / 4.4;
  if (carsCountEl) carsCountEl.textContent = `≈ ${carEquiv.toFixed(1)} autos sedán`;
  renderCarSilhouettes(carEquiv);

  const surfaceLabels = {
    seco: 'asfalto seco',
    grava: 'grava o tierra suelta',
    lluvia: 'lluvia ligera (ej. Colón o Madero)'
  };

  if (feedback) {
    feedback.innerHTML = `En <strong>${surfaceLabels[appState.simSurface]}</strong> a <strong>${kmh} km/h</strong> recorres <strong>${totalDist.toFixed(1)} metros</strong> (~${carEquiv.toFixed(1)} autos sedán) antes de detenerte por completo.`;
  }
}

/* ==========================================================================
   5. MÓDULO 2 & 3: FILTRO DE VEHÍCULO, PESTAÑAS DE AXIOMAS Y ÁNGULO DE RIELES
   ========================================================================== */
function setVehicleFocus(focusMode) {
  playSound('click');
  const scooterCard = document.getElementById('card-scooter');
  const biciCard = document.getElementById('card-bici');

  document.querySelectorAll('.vehicle-filter-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.focus === focusMode);
  });

  if (!scooterCard || !biciCard) return;
  scooterCard.classList.toggle('is-dimmed', focusMode === 'bici');
  biciCard.classList.toggle('is-dimmed', focusMode === 'scooter');
}

function selectAxiom(num) {
  playSound('click');
  for (let i = 1; i <= 3; i++) {
    const panel = document.getElementById(`panel-axiom-${i}`);
    const tab = document.getElementById(`tab-axiom-${i}`);
    const active = i === num;
    if (panel) panel.classList.toggle('is-active', active);
    if (tab) {
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    }
  }
}

function updateRailAngle(angle) {
  const deg = parseInt(angle, 10);
  const rotationOffset = 90 - deg;
  const group = document.getElementById('rail-rider-group');
  const pathLine = document.getElementById('rail-path-line');
  const vehicleBox = document.getElementById('rail-vehicle-box');
  const badge = document.getElementById('rail-angle-badge');
  const feedback = document.getElementById('rail-feedback');

  if (group) group.setAttribute('transform', `rotate(${rotationOffset}, 180, 85)`);

  if (deg >= 85) {
    if (pathLine) pathLine.setAttribute('stroke', '#30d158');
    if (vehicleBox) vehicleBox.setAttribute('fill', '#30d158');
    if (badge) {
      badge.textContent = `${deg}° · SEGURO`;
      badge.className = 'angle-status-pill angle-status-pill--safe';
    }
    if (feedback) {
      feedback.style.color = '#8bf0a6';
      feedback.textContent = 'Trazada perpendicular ideal (90°): cruzas por inercia pura sin frenar ni acelerar y alivias el 60% del peso frontal.';
    }
  } else if (deg >= 60) {
    if (pathLine) pathLine.setAttribute('stroke', '#ff9f0a');
    if (vehicleBox) vehicleBox.setAttribute('fill', '#ff9f0a');
    if (badge) {
      badge.textContent = `${deg}° · RIESGO ALTO`;
      badge.className = 'angle-status-pill angle-status-pill--warn';
    }
    if (feedback) {
      feedback.style.color = '#ffd580';
      feedback.textContent = 'Peligro de barrido lateral: sobre acero húmedo (μ ≈ 0.10) la rueda delantera pierde adherencia fácilmente.';
    }
  } else {
    if (pathLine) pathLine.setAttribute('stroke', '#ff375f');
    if (vehicleBox) vehicleBox.setAttribute('fill', '#ff375f');
    if (badge) {
      badge.textContent = `${deg}° · CAÍDA CRÍTICA`;
      badge.className = 'angle-status-pill angle-status-pill--danger';
    }
    if (feedback) {
      feedback.style.color = '#ff8fa3';
      feedback.textContent = 'Ángulo diagonal crítico: el riel atrapa y encaja el neumático provocando eyección lateral inmediata.';
    }
  }
}

/* ==========================================================================
   6. MINI-AUTOEVALUACIONES (MÓDULOS 1, 2 Y 3)
   ========================================================================== */
const QUIZ_EXPLANATIONS = {
  q1: {
    ok: 'Correcto. El fading térmico reduce drásticamente la fricción de frenado en descensos largos como Cumbres, Loma Larga o San Pedro.',
    fail: 'Respuesta incorrecta. En pendientes prolongadas el calor acumulado provoca fading (fatiga térmica) en frenos mecánicos. Inténtalo de nuevo.'
  },
  q2: {
    ok: 'Exacto. Al viajar de pie tu centro de masa es alto: flexionar rodillas hacia atrás y modular 70% atrás / 30% adelante evita salir catapultado.',
    fail: 'Precaución: frenar fuerte adelante o mantener el torso rígido en scooter proyecta tu masa sobre el manubrio. Selecciona la postura correcta.'
  },
  q3: {
    ok: 'Ejecución nivel perito: ataque perpendicular a 90°, inercia pura sin freno ni acelerador sobre acero (μ ≈ 0.10) y de-weighting frontal.',
    fail: 'Alerta de caída: frenar, acelerar o cruzar en diagonal sobre rieles húmedos provoca pérdida instantánea de tracción.'
  }
};

function handleQuizAnswer(btnEl) {
  const quizId = btnEl.dataset.quiz;
  const isCorrect = btnEl.dataset.correct === 'true';
  const xpValue = parseInt(btnEl.dataset.xp || '20', 10);
  const feedbackBox = document.getElementById(`feedback-${quizId}`);
  const parent = btnEl.parentElement;

  if (!quizId || !QUIZ_EXPLANATIONS[quizId]) return;

  if (isCorrect) {
    playSound('success');
    if (parent) {
      parent.querySelectorAll('.quiz-opt').forEach((opt) => opt.classList.remove('is-wrong'));
    }
    btnEl.classList.remove('is-wrong');
    btnEl.classList.add('is-correct');

    if (feedbackBox) {
      feedbackBox.className = 'quiz-feedback is-visible is-ok';
      feedbackBox.textContent = QUIZ_EXPLANATIONS[quizId].ok;
    }

    if (!appState.completedQuizzes[quizId]) {
      appState.completedQuizzes[quizId] = true;
      addXp(xpValue);
      showToast(`Reto superado · +${xpValue} XP de Supervivencia`, 'success');
    }
  } else {
    playSound('error');
    btnEl.classList.add('is-wrong');
    if (feedbackBox) {
      feedbackBox.className = 'quiz-feedback is-visible is-fail';
      feedbackBox.textContent = QUIZ_EXPLANATIONS[quizId].fail;
    }
  }
}

/* ==========================================================================
   7. MÓDULO 4: CHECKLIST M.E.C.A. + CRONÓMETRO DE 60 SEGUNDOS
   ========================================================================== */
function toggleMecaItem(cardEl) {
  const letter = cardEl.dataset.meca;
  const statusEl = cardEl.querySelector('.meca-state');
  if (!letter) return;

  if (appState.mecaItems.has(letter)) {
    appState.mecaItems.delete(letter);
    playSound('click');
    cardEl.classList.remove('is-checked');
    cardEl.setAttribute('aria-pressed', 'false');
    if (statusEl) statusEl.textContent = 'Pendiente';
  } else {
    appState.mecaItems.add(letter);
    playSound('success');
    cardEl.classList.add('is-checked');
    cardEl.setAttribute('aria-pressed', 'true');
    if (statusEl) statusEl.textContent = 'Verificado';
  }

  const banner = document.getElementById('meca-complete-banner');
  if (appState.mecaItems.size === 4) {
    if (banner) banner.classList.add('is-visible');
    stopMecaTimer(true);
    if (!appState.mecaRewarded) {
      appState.mecaRewarded = true;
      addXp(30);
      playSound('fanfare');
      showToast('Protocolo M.E.C.A. completado · +30 XP', 'success');
    }
  } else if (banner) {
    banner.classList.remove('is-visible');
  }
}

function toggleMecaTimer() {
  const btn = document.getElementById('btn-meca-timer');
  const textEl = document.getElementById('meca-timer-text');

  if (appState.mecaTimerId) {
    stopMecaTimer(false);
    return;
  }

  playSound('click');
  appState.mecaSecondsLeft = 60;
  if (btn) btn.classList.add('is-running');
  if (textEl) textEl.textContent = `00:${String(appState.mecaSecondsLeft).padStart(2, '0')}s`;

  appState.mecaTimerId = setInterval(() => {
    appState.mecaSecondsLeft -= 1;
    if (textEl) {
      textEl.textContent = `00:${String(Math.max(0, appState.mecaSecondsLeft)).padStart(2, '0')}s`;
    }
    if (appState.mecaSecondsLeft <= 0) {
      stopMecaTimer(false);
      playSound('warning');
      showToast('Tiempo agotado (60s). Practica la inspección M.E.C.A. hasta dominarla.', 'warning');
    }
  }, 1000);
}

function stopMecaTimer(completed) {
  const wasRunning = Boolean(appState.mecaTimerId);
  if (appState.mecaTimerId) {
    clearInterval(appState.mecaTimerId);
    appState.mecaTimerId = null;
  }
  const btn = document.getElementById('btn-meca-timer');
  const textEl = document.getElementById('meca-timer-text');
  if (btn) btn.classList.remove('is-running');
  if (textEl) {
    if (completed && wasRunning) {
      const elapsed = Math.max(1, 60 - appState.mecaSecondsLeft);
      textEl.textContent = `Logrado en ${elapsed}s`;
    } else if (!completed) {
      textEl.textContent = 'Iniciar Reto 60s';
    }
  }
}

/* ==========================================================================
   8. MÓDULO 5: AUTOEVALUACIÓN PERICIAL (DIAGNÓSTICO HONESTO)
   ========================================================================== */
function setPericialAnswer(btnEl) {
  const key = btnEl.dataset.pkey;
  const val = btnEl.dataset.pval;
  if (!key || !val) return;

  playSound('click');
  appState.pericial[key] = val;

  document.querySelectorAll(`.pericial-choice[data-pkey="${key}"]`).forEach((b) => {
    b.classList.remove('is-yes', 'is-no');
  });

  btnEl.classList.add(val === 'si' ? 'is-yes' : 'is-no');
  evaluatePericialResult();
}

function evaluatePericialResult() {
  const { p1, p2, p3 } = appState.pericial;
  if (!p1 || !p2 || !p3) return;

  const box = document.getElementById('pericial-result-box');
  const badge = document.getElementById('pericial-badge');
  const title = document.getElementById('pericial-title');
  const desc = document.getElementById('pericial-desc');
  if (!box || !badge || !title || !desc) return;

  const noCount = [p1, p2, p3].filter((v) => v === 'no').length;

  if (noCount > 0) {
    playSound('warning');
    box.className = 'pericial-verdict is-visible pericial-verdict--risk';
    badge.style.color = '#ff6961';
    badge.textContent = `Alerta Pericial · ${noCount} área(s) vulnerable(s) detectada(s)`;
    title.textContent = 'Tu integridad física presenta vulnerabilidad activa en tráfico urbano';
    desc.textContent =
      'Respondiste "No aún" al menos a un criterio crítico. Repasa los 3 axiomas forenses, aplica la rutina M.E.C.A. en cada salida y activa tu beneficio comunitario en Axón Therapy para cuidar tu recuperación muscular.';
  } else {
    playSound('fanfare');
    box.className = 'pericial-verdict is-visible pericial-verdict--ok';
    badge.style.color = '#30d158';
    badge.textContent = 'Diagnóstico Favorable · 3 de 3 criterios dominados';
    title.textContent = 'Base sólida de conducción defensiva y anticipación pericial';
    desc.textContent =
      'Cuentas con fundamentos técnicos esenciales para el asfalto regio. Emite ahora tu Pase QR comunitario y disfruta tu promoción 2 × $1,000 MXN en masaje completo en Axón Therapy.';
  }
}

/* ==========================================================================
   9. MÓDULO 6: GENERADOR DE PASE QR + GOOGLE SHEETS + EXPORTACIÓN PNG RETINA
   ========================================================================== */
function handleGeneratePromoQr(event) {
  event.preventDefault();

  const nombreInput = document.getElementById('qr-nombre');
  const telInput = document.getElementById('qr-telefono');
  const contactoInput = document.getElementById('qr-contacto');

  const nombre = nombreInput ? nombreInput.value.trim() : '';
  const telefono = telInput ? telInput.value.trim() : '';
  const contacto = contactoInput && contactoInput.value.trim() ? contactoInput.value.trim() : 'No especificado';

  if (!nombre || !telefono) {
    playSound('warning');
    showToast('Ingresa tu nombre completo y teléfono / WhatsApp para emitir tu pase.', 'warning');
    if (!nombre && nombreInput) nombreInput.focus();
    else if (telInput) telInput.focus();
    return;
  }

  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const folio = `AXON-2X1000-${randomNum}`;
  const cfg = getActiveConfig();

  let qrPayload = '';
  let statusMsg = '';

  if (cfg.googleScriptUrl) {
    const separator = cfg.googleScriptUrl.includes('?') ? '&' : '?';
    const baseParams = {
      folio,
      nombre,
      telefono,
      contacto,
      xp: String(appState.xp),
      promo: 'Masaje Completo 2x1000'
    };

    // URL que codifica el QR para canje directo en clínica
    const redeemParams = new URLSearchParams({ ...baseParams, accion: 'canje' });
    qrPayload = `${cfg.googleScriptUrl}${separator}${redeemParams.toString()}`;

    // Pre-registro silencioso en segundo plano (marca estado "Generado" en Google Sheets)
    const regParams = new URLSearchParams({ ...baseParams, accion: 'registro' });
    fetch(`${cfg.googleScriptUrl}${separator}${regParams.toString()}`, {
      method: 'GET',
      mode: 'no-cors'
    }).catch(() => {});

    statusMsg = 'Vinculado a Google Sheets: al escanear tu QR en clínica quedará registrado y validado al instante.';
  } else {
    qrPayload = [
      'AXON THERAPY | PROMO COMUNIDAD: MASAJE COMPLETO 2x$1000',
      `Folio: ${folio}`,
      `Nombre: ${nombre}`,
      `Tel: ${telefono}`,
      `Correo/IG: ${contacto}`,
      `XP Guia: ${appState.xp}/100`
    ].join('\n');
    statusMsg = 'Presenta este Pase QR en recepción de Axón Therapy para activar tu beneficio 2 × $1,000 MXN.';
  }

  // Renderizar QR escaneable de alto contraste (motor ISO/IEC 18004 nativo en Canvas, 0 dependencia de red)
  const qrContainer = document.getElementById('qr-canvas-container');
  if (qrContainer) {
    qrContainer.innerHTML = '';
    try {
      const qrCanvas = createIsoQrCanvas(qrPayload, 240, '#0b0d12', '#ffffff');
      qrContainer.appendChild(qrCanvas);
    } catch (qrErr) {
      if (typeof QRCode !== 'undefined') {
        new QRCode(qrContainer, {
          text: qrPayload,
          width: 240,
          height: 240,
          colorDark: '#0b0d12',
          colorLight: '#ffffff',
          correctLevel: QRCode.CorrectLevel.L
        });
      } else {
        qrContainer.innerHTML = `<p style="color:#0b0d12;font-size:12px;font-weight:700;text-align:center;padding:8px;">Folio Activo: ${escapeHtml(folio)}</p>`;
      }
    }
  }

  // Actualizar vista del pase
  const resultCard = document.getElementById('qr-result-card');
  const folioLabel = document.getElementById('qr-folio-label');
  const summaryName = document.getElementById('qr-summary-name');
  const summaryDetails = document.getElementById('qr-summary-details');
  const sheetsStatus = document.getElementById('qr-sheets-status');

  if (folioLabel) folioLabel.textContent = folio;
  if (summaryName) summaryName.textContent = nombre;
  if (summaryDetails) {
    summaryDetails.innerHTML = `<strong>WhatsApp:</strong> ${escapeHtml(telefono)} · <strong>Contacto:</strong> ${escapeHtml(contacto)}<br/><strong>Beneficio:</strong> 2 Masajes Completos por $1,000 MXN (Regular $600 c/u)`;
  }
  if (sheetsStatus) sheetsStatus.textContent = statusMsg;
  if (resultCard) resultCard.classList.add('is-visible');

  appState.lastPassData = {
    folio,
    nombre,
    telefono,
    contacto,
    xp: appState.xp,
    rank: getRankName(appState.xp),
    summaryText: `Folio: ${folio} | Nombre: ${nombre} | Tel: ${telefono} | Contacto: ${contacto} | Promo: Masaje Completo 2x$1,000 MXN (Comunidad Axón Therapy)`
  };

  playSound('fanfare');
  showToast('Pase QR 2 × $1,000 MXN emitido con éxito', 'success');
}

/* ==========================================================================
   MOTOR QR ISO/IEC 18004 AUTOCONTENIDO (VERSIÓN 1–14, MODO BYTE, EC NIVEL L)
   Garantiza renderizado 100% escaneable en Canvas incluso sin red o CDN.
   ========================================================================== */
const QR_ALIGN_CENTERS = [
  [], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
  [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
  [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66]
];

const QR_BLOCKS_LEVEL_L = [
  null,
  [7, 1, 19, 0, 0],
  [10, 1, 34, 0, 0],
  [15, 1, 55, 0, 0],
  [20, 1, 80, 0, 0],
  [26, 1, 108, 0, 0],
  [18, 2, 68, 0, 0],
  [20, 2, 78, 0, 0],
  [24, 2, 97, 0, 0],
  [30, 2, 116, 0, 0],
  [18, 2, 68, 2, 69],
  [20, 4, 81, 0, 0],
  [24, 2, 92, 2, 93],
  [26, 4, 107, 0, 0],
  [30, 3, 115, 1, 116]
];

const QR_GF_EXP = new Uint8Array(512);
const QR_GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    QR_GF_EXP[i] = x;
    QR_GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) QR_GF_EXP[i] = QR_GF_EXP[i - 255];
})();

function qrGfMul(a, b) {
  return a === 0 || b === 0 ? 0 : QR_GF_EXP[QR_GF_LOG[a] + QR_GF_LOG[b]];
}

function qrRsRemainder(data, degree) {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const root = QR_GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= qrGfMul(poly[j], root);
    }
    poly = next;
  }
  const rem = new Uint8Array(degree);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[degree - 1] = 0;
    for (let j = 0; j < degree; j++) {
      rem[j] ^= qrGfMul(poly[j + 1], factor);
    }
  }
  return rem;
}

function createIsoQrCanvas(text, pixelSize = 240, darkColor = '#0b0d12', lightColor = '#ffffff') {
  const bytes = new TextEncoder().encode(text);
  let ver = 1;
  while (ver <= 14) {
    const [, b1, d1, b2, d2] = QR_BLOCKS_LEVEL_L[ver];
    const totalDataCw = b1 * d1 + b2 * d2;
    const headerBits = 4 + (ver <= 9 ? 8 : 16);
    if (headerBits + bytes.length * 8 <= totalDataCw * 8) break;
    ver++;
  }
  if (ver > 14) throw new Error('Payload QR excede capacidad V14');

  const [ecCw, b1, d1, b2, d2] = QR_BLOCKS_LEVEL_L[ver];
  const totalDataCw = b1 * d1 + b2 * d2;

  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(bytes.length, ver <= 9 ? 8 : 16);
  for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
  pushBits(0, Math.min(4, totalDataCw * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCw = new Uint8Array(totalDataCw);
  for (let i = 0; i < bits.length / 8; i++) {
    let v = 0;
    for (let b = 0; b < 8; b++) v = (v << 1) | bits[i * 8 + b];
    dataCw[i] = v;
  }
  let padAlt = true;
  for (let i = bits.length / 8; i < totalDataCw; i++) {
    dataCw[i] = padAlt ? 0xec : 0x11;
    padAlt = !padAlt;
  }

  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (let i = 0; i < b1 + b2; i++) {
    const len = i < b1 ? d1 : d2;
    const blk = dataCw.slice(offset, offset + len);
    offset += len;
    dataBlocks.push(blk);
    ecBlocks.push(qrRsRemainder(blk, ecCw));
  }

  const codewords = [];
  const maxD = Math.max(d1, d2);
  for (let col = 0; col < maxD; col++) {
    for (const blk of dataBlocks) if (col < blk.length) codewords.push(blk[col]);
  }
  for (let col = 0; col < ecCw; col++) {
    for (const blk of ecBlocks) codewords.push(blk[col]);
  }

  const size = 17 + ver * 4;
  const modules = Array.from({ length: size }, () => new Uint8Array(size));
  const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

  const setFunc = (r, c, dark) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    modules[r][c] = dark ? 1 : 0;
    isFunc[r][c] = 1;
  };

  const drawFinder = (tr, lc) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        const dark = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 && (dist === 3 || dist <= 1);
        setFunc(tr + dr, lc + dc, dark);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  const coords = QR_ALIGN_CENTERS[ver];
  for (let i = 0; i < coords.length; i++) {
    for (let j = 0; j < coords.length; j++) {
      if (
        (i === 0 && j === 0) ||
        (i === 0 && j === coords.length - 1) ||
        (i === coords.length - 1 && j === 0)
      ) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          setFunc(coords[i] + dr, coords[j] + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }

  setFunc(size - 8, 8, true);
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
  }
  for (let i = 0; i < 8; i++) {
    setFunc(8, size - 1 - i, false);
    setFunc(size - 1 - i, 8, false);
  }

  if (ver >= 7) {
    let rem = ver;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const vBits = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = ((vBits >>> i) & 1) !== 0;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFunc(b, a, bit);
      setFunc(a, b, bit);
    }
  }

  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        const upward = ((right + 1) & 2) === 0;
        const r = upward ? size - 1 - vert : vert;
        if (!isFunc[r][c] && bitIdx < totalBits) {
          modules[r][c] = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
      }
    }
  }

  const masks = [
    (r, c) => (r + c) % 2 === 0,
    (r, c) => r % 2 === 0,
    (r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
  ];

  const applyFormatBits = (grid, mask) => {
    const data = (0b01 << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits15 = ((data << 10) | rem) ^ 0x5412;
    const bit = (i) => (bits15 >>> i) & 1;

    for (let i = 0; i <= 5; i++) grid[i][8] = bit(i);
    grid[7][8] = bit(6);
    grid[8][8] = bit(7);
    grid[8][7] = bit(8);
    for (let i = 9; i < 15; i++) grid[8][14 - i] = bit(i);

    for (let i = 0; i < 8; i++) grid[8][size - 1 - i] = bit(i);
    for (let i = 8; i < 15; i++) grid[size - 15 + i][8] = bit(i);
  };

  const penalty = (grid) => {
    let sc = 0;
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (grid[r][c] === grid[r][c - 1]) {
          run++;
          if (run === 5) sc += 3;
          else if (run > 5) sc += 1;
        } else run = 1;
      }
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (grid[r][c] === grid[r - 1][c]) {
          run++;
          if (run === 5) sc += 3;
          else if (run > 5) sc += 1;
        } else run = 1;
      }
    }
    return sc;
  };

  let bestGrid = null;
  let bestScore = Infinity;
  for (let m = 0; m < 8; m++) {
    const g = modules.map((row) => row.slice());
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunc[r][c] && masks[m](r, c)) g[r][c] ^= 1;
      }
    }
    applyFormatBits(g, m);
    const sc = penalty(g);
    if (sc < bestScore) {
      bestScore = sc;
      bestGrid = g;
    }
  }

  const quiet = 2;
  const totalMods = size + quiet * 2;
  const scale = Math.max(4, Math.floor(pixelSize / totalMods));
  const realPx = totalMods * scale;

  const canvas = document.createElement('canvas');
  canvas.width = realPx;
  canvas.height = realPx;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = lightColor;
  ctx.fillRect(0, 0, realPx, realPx);
  ctx.fillStyle = darkColor;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (bestGrid[r][c]) {
        ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
  }
  return canvas;
}

/**
 * Exporta el Pase QR como una tarjeta digital PNG de alta resolución (estilo Apple Wallet)
 * lista para guardar en la galería de fotos del celular.
 */
function downloadPassAsPng() {
  if (!appState.lastPassData) {
    showToast('Primero genera tu Pase QR para poder descargarlo.', 'warning');
    return;
  }

  playSound('click');
  const { folio, nombre, telefono, contacto, xp, rank } = appState.lastPassData;
  const qrContainer = document.getElementById('qr-canvas-container');
  const sourceCanvas = qrContainer ? qrContainer.querySelector('canvas') : null;
  const sourceImg = qrContainer ? qrContainer.querySelector('img') : null;

  const W = 900;
  const H = 1220;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Fondo Obsidian Titanium
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#141720');
  bgGrad.addColorStop(1, '#090a0f');
  ctx.fillStyle = bgGrad;
  roundRectFill(ctx, 0, 0, W, H, 48);

  // Franja superior dorada/turquesa sutil
  const topGrad = ctx.createLinearGradient(0, 0, W, 180);
  topGrad.addColorStop(0, 'rgba(229, 193, 88, 0.22)');
  topGrad.addColorStop(1, 'rgba(45, 212, 191, 0.18)');
  ctx.fillStyle = topGrad;
  roundRectFill(ctx, 0, 0, W, 175, { tl: 48, tr: 48, br: 0, bl: 0 });

  // Borde especular exterior
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 3;
  roundRectStroke(ctx, 2, 2, W - 4, H - 4, 46);

  // Encabezado de marca
  ctx.fillStyle = '#e5c158';
  ctx.font = '700 22px -apple-system, Inter, sans-serif';
  ctx.fillText('AXÓN THERAPY · COMUNIDAD MONTERREY', 64, 78);

  ctx.fillStyle = '#f5f5f7';
  ctx.font = '700 38px -apple-system, Inter, sans-serif';
  ctx.fillText('Pase de Beneficio Comunitario', 64, 128);

  // Oferta principal
  ctx.fillStyle = '#e5c158';
  ctx.font = '800 54px -apple-system, Inter, sans-serif';
  ctx.fillText('Masaje Completo 2 × $1,000 MXN', 64, 260);

  ctx.fillStyle = '#a1a1a6';
  ctx.font = '500 24px -apple-system, Inter, sans-serif';
  ctx.fillText('Precio regular: $600 MXN c/u ($1,200 MXN) · Ahorras $200 MXN', 64, 304);

  // Línea divisoria punteada tipo boleto
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 352);
  ctx.lineTo(W - 64, 352);
  ctx.stroke();
  ctx.restore();

  // Datos del titular
  drawPassField(ctx, 'TITULAR DEL PASE', nombre, 64, 412);
  drawPassField(ctx, 'TELÉFONO / WHATSAPP', telefono, 64, 510);
  drawPassField(ctx, 'CONTACTO', contacto, 480, 510);
  drawPassField(ctx, 'NIVEL GUÍA 2 RUEDAS', `${rank} (${xp}/100 XP)`, 64, 608);

  // Marco blanco para QR escaneable
  const qrBoxSize = 370;
  const qrBoxX = (W - qrBoxSize) / 2;
  const qrBoxY = 675;
  ctx.fillStyle = '#ffffff';
  roundRectFill(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize + 54, 28);

  const finalizeDownload = () => {
    // Folio debajo del QR
    ctx.fillStyle = '#0b0d12';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(folio, W / 2, qrBoxY + qrBoxSize + 34);

    // Nota de transparencia al pie
    ctx.fillStyle = '#6e6e73';
    ctx.font = '500 18px -apple-system, Inter, sans-serif';
    ctx.fillText('Iniciativa educativa comunitaria Axón Therapy (sin validez oficial). Muestra este QR en clínica.', W / 2, 1166);
    ctx.textAlign = 'left';

    try {
      const link = document.createElement('a');
      link.download = `Pase-Axon-Therapy-${folio}.png`;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Imagen PNG del pase guardada en tu dispositivo', 'success');
    } catch (_) {
      showToast('Toma una captura de pantalla para conservar tu código QR.', 'info');
    }
  };

  const pad = 28;
  if (sourceCanvas) {
    ctx.drawImage(sourceCanvas, qrBoxX + pad, qrBoxY + pad, qrBoxSize - pad * 2, qrBoxSize - pad * 2);
    finalizeDownload();
  } else if (sourceImg && sourceImg.complete && sourceImg.naturalWidth > 0) {
    ctx.drawImage(sourceImg, qrBoxX + pad, qrBoxY + pad, qrBoxSize - pad * 2, qrBoxSize - pad * 2);
    finalizeDownload();
  } else if (sourceImg) {
    sourceImg.onload = () => {
      ctx.drawImage(sourceImg, qrBoxX + pad, qrBoxY + pad, qrBoxSize - pad * 2, qrBoxSize - pad * 2);
      finalizeDownload();
    };
  } else {
    finalizeDownload();
  }
}

function drawPassField(ctx, label, value, x, y) {
  ctx.fillStyle = '#6e6e73';
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillText(label, x, y);

  ctx.fillStyle = '#f5f5f7';
  ctx.font = '600 28px -apple-system, Inter, sans-serif';
  const truncated = value.length > 34 ? `${value.slice(0, 33)}…` : value;
  ctx.fillText(truncated, x, y + 36);
}

function roundRectPath(ctx, x, y, w, h, r) {
  const radii = typeof r === 'number' ? { tl: r, tr: r, br: r, bl: r } : r;
  ctx.beginPath();
  ctx.moveTo(x + radii.tl, y);
  ctx.lineTo(x + w - radii.tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radii.tr);
  ctx.lineTo(x + w, y + h - radii.br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radii.br, y + h);
  ctx.lineTo(x + radii.bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radii.bl);
  ctx.lineTo(x, y + radii.tl);
  ctx.quadraticCurveTo(x, y, x + radii.tl, y);
  ctx.closePath();
}

function roundRectFill(ctx, x, y, w, h, r) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fill();
}

function roundRectStroke(ctx, x, y, w, h, r) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.stroke();
}

/* ==========================================================================
   10. CALIFICACIÓN AXÓN THERAPY, RESEÑAS Y PANEL ADMINISTRATIVO STAFF
   ========================================================================== */
function rateAxon(stars) {
  playSound('success');
  appState.axonRating = stars;
  document.querySelectorAll('.star-btn').forEach((btn, idx) => {
    btn.classList.toggle('is-inactive', idx >= stars);
  });

  const msgs = {
    1: '1 estrella · Gracias por evaluarnos; seguiremos mejorando en Axón Therapy.',
    2: '2 estrellas · Gracias por tu opinión; nos ayuda a perfeccionar esta guía.',
    3: '3 estrellas · Gracias por participar en nuestra iniciativa comunitaria.',
    4: '4 estrellas · Nos alegra que te haya servido. Te esperamos en Axón Therapy.',
    5: '5 estrellas · Gracias por respaldar la iniciativa comunitaria de Axón Therapy.'
  };
  const msgEl = document.getElementById('axon-star-msg');
  if (msgEl) msgEl.textContent = msgs[stars] || msgs[5];
}

function handleOpenReviewPage() {
  const cfg = getActiveConfig();
  const input = document.getElementById('axon-comment-input');
  const comment = input ? input.value.trim() : '';

  playSound('fanfare');
  if (comment) {
    copyTextSafe(comment, 'Reseña copiada al portapapeles. Pégala en el perfil de Axón Therapy.');
  }

  if (cfg.reviewUrl) {
    window.open(cfg.reviewUrl, '_blank', 'noopener,noreferrer');
  } else {
    showToast('Búscanos como "Axón Therapy" en Google Maps o Facebook para pegar tu reseña positiva.', 'info');
  }
}

function handleAxonFollow() {
  const cfg = getActiveConfig();
  playSound('fanfare');
  if (cfg.socialUrl) {
    window.open(cfg.socialUrl, '_blank', 'noopener,noreferrer');
    showToast('Abriendo perfil oficial de Axón Therapy', 'success');
  } else {
    showToast('Búscanos en redes sociales como Axón Therapy y síguenos.', 'info');
  }
}

function handleAxonComment() {
  const input = document.getElementById('axon-comment-input');
  const comment = input ? input.value.trim() : '';
  if (!comment) {
    showToast('Escribe tu reseña positiva antes de copiarla.', 'warning');
    return;
  }
  playSound('fanfare');
  copyTextSafe(comment, 'Reseña positiva copiada. Lista para publicar en Axón Therapy.');
}

function openStaffModal() {
  playSound('click');
  const modal = document.getElementById('staff-modal');
  const cfg = getActiveConfig();
  const sInput = document.getElementById('cfg-sheets-url');
  const rInput = document.getElementById('cfg-review-url');
  const socInput = document.getElementById('cfg-social-url');

  if (sInput) sInput.value = cfg.googleScriptUrl;
  if (rInput) rInput.value = cfg.reviewUrl;
  if (socInput) socInput.value = cfg.socialUrl;
  if (modal) modal.classList.add('is-open');
}

function closeStaffModal() {
  const modal = document.getElementById('staff-modal');
  if (modal) modal.classList.remove('is-open');
}

function saveStaffConfig() {
  try {
    const googleScriptUrl = (document.getElementById('cfg-sheets-url')?.value || '').trim();
    const reviewUrl = (document.getElementById('cfg-review-url')?.value || '').trim();
    const socialUrl = (document.getElementById('cfg-social-url')?.value || '').trim();

    localStorage.setItem(
      'axon_therapy_cfg',
      JSON.stringify({ googleScriptUrl, reviewUrl, socialUrl })
    );

    playSound('success');
    showToast('Configuración guardada en este navegador para pruebas con Google Sheets.', 'success');
    closeStaffModal();
  } catch (_) {
    showToast('No fue posible guardar en localStorage; edita AXON_CONFIG en app.js.', 'warning');
  }
}

/* ==========================================================================
   11. UTILIDADES Y REINICIO DE PROGRESO
   ========================================================================== */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function copyTextSafe(text, successMsg) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      showToast(successMsg, 'success');
      return;
    }
  } catch (_) {
    // Fallback clásico abajo
  }

  try {
    const tempArea = document.createElement('textarea');
    tempArea.value = text;
    tempArea.style.position = 'fixed';
    tempArea.style.opacity = '0';
    document.body.appendChild(tempArea);
    tempArea.focus();
    tempArea.select();
    document.execCommand('copy');
    document.body.removeChild(tempArea);
    showToast(successMsg, 'success');
  } catch (_) {
    showToast('Selecciona y copia el texto manualmente.', 'warning');
  }
}

function resetProgress() {
  playSound('click');
  appState.xp = 0;
  appState.completedQuizzes = {};
  appState.mecaItems.clear();
  appState.mecaRewarded = false;
  appState.pericial = { p1: null, p2: null, p3: null };
  stopMecaTimer(false);
  updateHud();

  document.querySelectorAll('.quiz-opt').forEach((opt) => {
    opt.classList.remove('is-correct', 'is-wrong');
  });
  ['q1', 'q2', 'q3'].forEach((id) => {
    const fb = document.getElementById(`feedback-${id}`);
    if (fb) fb.className = 'quiz-feedback';
  });

  document.querySelectorAll('.meca-card').forEach((card) => {
    card.classList.remove('is-checked');
    card.setAttribute('aria-pressed', 'false');
    const st = card.querySelector('.meca-state');
    if (st) st.textContent = 'Pendiente';
  });
  const mecaBanner = document.getElementById('meca-complete-banner');
  if (mecaBanner) mecaBanner.classList.remove('is-visible');

  document.querySelectorAll('.pericial-choice').forEach((b) => {
    b.classList.remove('is-yes', 'is-no');
  });
  const pBox = document.getElementById('pericial-result-box');
  if (pBox) pBox.className = 'pericial-verdict';

  showToast('Progreso y puntaje XP reiniciados.', 'info');
}

/* ==========================================================================
   12. COREOGRAFÍA SCROLL-REVEAL, ILUMINACIÓN DINÁMICA E INICIALIZACIÓN
   ========================================================================== */
function setupScrollChoreography() {
  // 1. Reveal suave de bloques al entrar en viewport
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));

    // 2. Cambio dinámico de atmósfera cromática + píldora activa en HUD
    const sections = document.querySelectorAll('section[id][data-theme]');
    const pills = document.querySelectorAll('.chapter-pill');

    const chapterObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const themeKey = entry.target.dataset.theme || 'hero';
          const palette = CHAPTER_THEMES[themeKey] || CHAPTER_THEMES.hero;
          document.documentElement.style.setProperty('--theme-glow-a', palette.glowA);
          document.documentElement.style.setProperty('--theme-glow-b', palette.glowB);

          const activeId = entry.target.id;
          pills.forEach((pill) => {
            const match = pill.dataset.chapter === activeId;
            pill.classList.toggle('is-active', match);
          });
        });
      },
      { rootMargin: '-32% 0px -52% 0px', threshold: 0 }
    );
    sections.forEach((sec) => chapterObs.observe(sec));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  // Botón de sonido
  const btnSound = document.getElementById('btn-sound-toggle');
  const iconOn = document.getElementById('icon-sound-on');
  const iconOff = document.getElementById('icon-sound-off');

  if (btnSound) {
    btnSound.addEventListener('click', () => {
      appState.soundEnabled = !appState.soundEnabled;
      btnSound.classList.toggle('is-muted', !appState.soundEnabled);
      if (iconOn) iconOn.style.display = appState.soundEnabled ? 'block' : 'none';
      if (iconOff) iconOff.style.display = appState.soundEnabled ? 'none' : 'block';
      if (appState.soundEnabled) {
        playSound('click');
        showToast('Efectos acústicos activados', 'info');
      } else {
        showToast('Audio silenciado', 'info');
      }
    });
  }

  // Módulo 1: Simulador de Frenado
  const speedSlider = document.getElementById('sim-speed');
  if (speedSlider) {
    speedSlider.addEventListener('input', updateBrakingSimulator);
  }

  document.querySelectorAll('.sim-surface-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playSound('click');
      appState.simSurface = btn.dataset.surface || 'grava';
      document.querySelectorAll('.sim-surface-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      updateBrakingSimulator();
    });
  });

  // Módulo 2: Filtro de enfoque Scooter vs Bicicleta
  document.querySelectorAll('.vehicle-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => setVehicleFocus(btn.dataset.focus || 'all'));
  });

  // Módulo 3: Pestañas de los 3 Axiomas Forenses + Ángulo de Rieles
  document.querySelectorAll('.axiom-tab-btn').forEach((tab) => {
    tab.addEventListener('click', () => selectAxiom(parseInt(tab.dataset.axiom || '1', 10)));
  });

  const railSlider = document.getElementById('rail-angle-slider');
  if (railSlider) {
    railSlider.addEventListener('input', (e) => updateRailAngle(e.target.value));
  }

  // Mini-Autoevaluaciones #1, #2 y #3
  document.querySelectorAll('.quiz-opt').forEach((opt) => {
    opt.addEventListener('click', () => handleQuizAnswer(opt));
  });

  // Módulo 4: Checklist M.E.C.A. y Cronómetro 60s
  document.querySelectorAll('.meca-card').forEach((card) => {
    card.addEventListener('click', () => toggleMecaItem(card));
  });

  const btnMecaTimer = document.getElementById('btn-meca-timer');
  if (btnMecaTimer) {
    btnMecaTimer.addEventListener('click', toggleMecaTimer);
  }

  // Módulo 5: Autoevaluación Pericial
  document.querySelectorAll('.pericial-choice').forEach((choice) => {
    choice.addEventListener('click', () => setPericialAnswer(choice));
  });

  // Módulo 6: Formulario QR, Descarga PNG y Copia de Folio
  const qrForm = document.getElementById('promo-qr-form');
  if (qrForm) {
    qrForm.addEventListener('submit', handleGeneratePromoQr);
  }

  const btnDownloadPass = document.getElementById('btn-download-pass');
  if (btnDownloadPass) {
    btnDownloadPass.addEventListener('click', downloadPassAsPng);
  }

  const btnCopyFolio = document.getElementById('btn-copy-folio');
  if (btnCopyFolio) {
    btnCopyFolio.addEventListener('click', () => {
      if (!appState.lastPassData) return;
      playSound('click');
      copyTextSafe(appState.lastPassData.summaryText, 'Datos y folio 2 × $1,000 copiados al portapapeles.');
    });
  }

  // Sección Axón Therapy: Estrellas, Reseñas y Reinicio
  document.querySelectorAll('.star-btn').forEach((star) => {
    star.addEventListener('click', () => rateAxon(parseInt(star.dataset.star || '5', 10)));
  });

  document.getElementById('btn-open-review')?.addEventListener('click', handleOpenReviewPage);
  document.getElementById('btn-copy-review')?.addEventListener('click', handleAxonComment);
  document.getElementById('btn-follow-axon')?.addEventListener('click', handleAxonFollow);
  document.getElementById('btn-reset-progress')?.addEventListener('click', resetProgress);

  // Modal Administrativo Staff
  const staffModal = document.getElementById('staff-modal');
  document.getElementById('btn-open-staff-modal')?.addEventListener('click', openStaffModal);
  document.getElementById('btn-close-staff-modal')?.addEventListener('click', closeStaffModal);
  document.getElementById('btn-save-staff-cfg')?.addEventListener('click', saveStaffConfig);
  document.getElementById('btn-copy-apps-script')?.addEventListener('click', () => {
    const snippet = document.getElementById('apps-script-snippet');
    if (!snippet) return;
    playSound('click');
    copyTextSafe(snippet.textContent || '', 'Código de Google Apps Script copiado al portapapeles.');
  });

  staffModal?.addEventListener('click', (e) => {
    if (e.target === staffModal) closeStaffModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && staffModal?.classList.contains('is-open')) {
      closeStaffModal();
    }
  });

  // Estado inicial
  updateBrakingSimulator();
  updateRailAngle(90);
  updateHud();
  setupScrollChoreography();
});

