const COURSE_CONFIG = {
    eyebrow: "Curso Interactivo · Promo 2×$1,000",
    title: "Guía de Supervivencia en Dos Ruedas",
    description: "Manual interactivo de seguridad vial y física aplicada para scooter y bici en Monterrey. Completa los 6 módulos y activa tu Pase QR 2 × $1,000 en masaje completo.",
    ctaLabel: "Iniciar guía interactiva",
    url: "./curso/"
};

const PRIMARY_LINKS = [
    {
        id: "link-whatsapp",
        name: "Agenda tu cita por WhatsApp",
        subtitle: "Atención directa con nuestro equipo",
        url: "https://api.whatsapp.com/send/?phone=528116907946&text&type=phone_number&app_absent=0",
        iconKey: "whatsapp",
        iconClass: "icon-whatsapp"
    },
    {
        id: "link-ubicacion",
        name: "Ubicación",
        subtitle: "Cómo llegar en Google Maps",
        url: "https://maps.app.goo.gl/CEDyR9rPbuQbneKB7",
        iconKey: "location",
        iconClass: "icon-location"
    }
];

const SOCIAL_LINKS = [
    {
        id: "link-instagram",
        name: "Instagram",
        handle: "@axtherapy",
        url: "https://www.instagram.com/axtherapy/",
        iconKey: "instagram",
        iconClass: "icon-instagram"
    },
    {
        id: "link-facebook",
        name: "Facebook",
        handle: "AXTherapy",
        url: "https://www.facebook.com/AXTherapy",
        iconKey: "facebook",
        iconClass: "icon-facebook"
    },
    {
        id: "link-linkedin",
        name: "LinkedIn",
        handle: "Iván Rocha",
        url: "https://linkedin.com/in/roochaz/",
        iconKey: "linkedin",
        iconClass: "icon-linkedin"
    },
    {
        id: "link-email",
        name: "Contacto por Email",
        handle: "Escribir correo",
        url: "mailto:ivanrocha@viaeducacion.org",
        iconKey: "email",
        iconClass: "icon-email"
    }
];

const ICONS = {
    course: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6.5" cy="17" r="3.2"></circle><circle cx="17.5" cy="17" r="3.2"></circle><path d="M6.5 17 10.2 8.5h4.3L17.5 17M10.2 8.5 8.8 5.5h3.4"></path></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>`,
    chevronRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>`,
    location: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
    whatsapp: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91a9.83 9.83 0 0 0-2.91-7.01Zm-7.01 15.24h-.01a8.22 8.22 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.21 8.21 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.48-.41-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.13.16 1.75 2.67 4.24 3.75.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.17-.48-.29Z"></path></svg>`,
    instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg>`,
    facebook: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.45 2.91h-2.33V22c4.78-.76 8.43-4.92 8.43-9.94Z"></path></svg>`,
    linkedin: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"></path></svg>`,
    email: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>`
};

function trackLinkClick(name, url) {
    if (typeof window.gtag === "function") {
        window.gtag("event", "select_content", {
            content_type: "linktree_link",
            item_id: name,
            link_url: url
        });
    }
}

function showToast(message) {
    const toast = document.getElementById("toast-banner");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => {
        toast.classList.remove("is-visible");
    }, 2800);
}

function renderCourseCard(container) {
    if (!container) return;

    const hasDestination = Boolean(COURSE_CONFIG.url && COURSE_CONFIG.url.trim());
    const card = document.createElement("article");
    card.className = "course-hero-card reveal-item";
    card.style.animationDelay = "40ms";
    card.id = "course-cta-card";

    card.innerHTML = `
        <div class="course-header-row">
            <span class="course-eyebrow">${COURSE_CONFIG.eyebrow}</span>
            <div class="course-icon-badge">${ICONS.course}</div>
        </div>
        <div class="course-copy">
            <h2 class="course-title">${COURSE_CONFIG.title}</h2>
            <p class="course-description">${COURSE_CONFIG.description}</p>
        </div>
    `;

    const cta = document.createElement("a");
    cta.id = "course-cta-link";
    cta.className = "course-cta-button";
    cta.href = hasDestination ? COURSE_CONFIG.url : "#course-cta-card";
    if (hasDestination && /^https?:\/\//i.test(COURSE_CONFIG.url)) {
        cta.target = "_blank";
        cta.rel = "noopener noreferrer";
    }
    cta.innerHTML = `<span>${COURSE_CONFIG.ctaLabel}</span>${ICONS.arrowRight}`;

    cta.addEventListener("click", (event) => {
        trackLinkClick(COURSE_CONFIG.title, COURSE_CONFIG.url || "pending_course_url");
        if (!hasDestination) {
            event.preventDefault();
            showToast("Curso listo para vincularse en cuanto confirmemos la URL final.");
        }
    });

    card.appendChild(cta);
    container.appendChild(card);
}

function createPrimaryActionCard(link, delayMs) {
    const anchor = document.createElement("a");
    anchor.id = link.id;
    anchor.href = link.url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.className = "action-card reveal-item";
    anchor.style.animationDelay = `${delayMs}ms`;

    anchor.innerHTML = `
        <div class="action-icon ${link.iconClass}">${ICONS[link.iconKey] || ""}</div>
        <div class="action-text">
            <span class="action-title">${link.name}</span>
            <span class="action-subtitle">${link.subtitle}</span>
        </div>
        <span class="action-chevron">${ICONS.chevronRight}</span>
    `;

    anchor.addEventListener("click", () => trackLinkClick(link.name, link.url));
    return anchor;
}

function createSocialCard(link, delayMs) {
    const anchor = document.createElement("a");
    anchor.id = link.id;
    anchor.href = link.url;
    if (!link.url.startsWith("mailto:")) {
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
    }
    anchor.className = "social-card reveal-item";
    anchor.style.animationDelay = `${delayMs}ms`;

    anchor.innerHTML = `
        <div class="social-icon ${link.iconClass}">${ICONS[link.iconKey] || ""}</div>
        <div class="social-meta">
            <span class="social-name">${link.name}</span>
            <span class="social-handle">${link.handle}</span>
        </div>
    `;

    anchor.addEventListener("click", () => trackLinkClick(link.name, link.url));
    return anchor;
}

function setupShareButton() {
    const shareBtn = document.getElementById("share-page-btn");
    if (!shareBtn) return;

    shareBtn.addEventListener("click", async () => {
        const shareUrl = "https://rochanovski.github.io/AXTlinkTree/";
        const shareData = {
            title: "Axón Therapy (@AXTherapy)",
            text: "Conecta con Axón Therapy — Curso interactivo, citas y redes oficiales.",
            url: shareUrl
        };

        trackLinkClick("Compartir página", shareUrl);

        if (navigator.share) {
            try {
                await navigator.share(shareData);
                return;
            } catch (err) {
                if (err && err.name === "AbortError") return;
            }
        }

        try {
            await navigator.clipboard.writeText(shareUrl);
            showToast("Enlace copiado al portapapeles");
        } catch {
            showToast(shareUrl);
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    const courseContainer = document.getElementById("course-container");
    const primaryContainer = document.getElementById("primary-links-container");
    const socialContainer = document.getElementById("social-links-container");

    renderCourseCard(courseContainer);

    if (primaryContainer) {
        PRIMARY_LINKS.forEach((link, idx) => {
            primaryContainer.appendChild(createPrimaryActionCard(link, 110 + idx * 65));
        });
    }

    if (socialContainer) {
        SOCIAL_LINKS.forEach((link, idx) => {
            socialContainer.appendChild(createSocialCard(link, 240 + idx * 55));
        });
    }

    setupShareButton();
});
