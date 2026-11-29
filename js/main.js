// Comportamiento minimalista del sitio.
document.addEventListener("DOMContentLoaded", () => {
  // Año dinámico del footer.
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Textos según el idioma de la página (<html lang>). Cualquier valor distinto de "en" usa español.
  const root = document.documentElement;
  const lang = root.getAttribute("lang") === "en" ? "en" : "es";
  const strings = {
    es: { toLight: "Cambiar a tema claro", toDark: "Cambiar a tema oscuro" },
    en: { toLight: "Switch to light theme", toDark: "Switch to dark theme" },
  };
  const t = strings[lang];

  // Cambio de tema claro / oscuro. El tema inicial lo aplica el script del <head>.
  const toggle = document.getElementById("theme-toggle");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const themeColors = { dark: "#14161a", light: "#f7f7f5" };

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    if (themeColor) {
      themeColor.setAttribute("content", themeColors[theme]);
    }
    if (toggle) {
      toggle.setAttribute("aria-label", theme === "dark" ? t.toLight : t.toDark);
    }
  };

  applyTheme(root.getAttribute("data-theme") === "light" ? "light" : "dark");

  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      try {
        localStorage.setItem("theme", next);
      } catch (e) {}
    });
  }

  // Si el visitante no eligió tema, seguir los cambios del sistema.
  window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", (event) => {
    let saved = null;
    try {
      saved = localStorage.getItem("theme");
    } catch (e) {}
    if (!saved) {
      applyTheme(event.matches ? "light" : "dark");
    }
  });

  // Selector de idioma: al pulsarlo, conserva la sección actual (#ancla) en el otro idioma.
  // Sin JS, o sin ancla conocida, el enlace lleva al inicio de la otra página.
  const sectionsEsToEn = {
    hero: "hero",
    "sobre-mi": "about",
    formacion: "education",
    stack: "stack",
    proyectos: "projects",
    contacto: "contact",
  };
  const sectionsEnToEs = Object.fromEntries(
    Object.entries(sectionsEsToEn).map(([es, en]) => [en, es])
  );
  const langSwitch = document.querySelector(".lang-switch");

  if (langSwitch) {
    langSwitch.addEventListener("click", () => {
      const current = decodeURIComponent(window.location.hash.slice(1));
      const target = (lang === "en" ? sectionsEnToEs : sectionsEsToEn)[current];
      const base = langSwitch.getAttribute("href").split("#")[0];
      langSwitch.setAttribute("href", target ? `${base}#${target}` : base);
    });
  }

  // Reveal-on-scroll de las secciones (progresivo: sin JS o sin soporte,
  // el contenido queda visible por defecto vía CSS).
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    return;
  }

  const sections = document.querySelectorAll("main .section");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  sections.forEach((section) => {
    section.classList.add("js-reveal");
    observer.observe(section);
  });
});
