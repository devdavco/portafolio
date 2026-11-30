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

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // Contenido plegable ("Leer más" / "Mostrar más"). Sin JS todo queda visible y el botón
  // oculto. Se pliega con hidden="until-found" para que la búsqueda del navegador (Ctrl+F)
  // encuentre el texto y lo despliegue sola (evento beforematch).
  document.querySelectorAll(".expand-toggle[aria-controls]").forEach((button) => {
    const content = document.getElementById(button.getAttribute("aria-controls"));
    if (!content) {
      return;
    }
    const section = button.closest("section") || content;
    const labelMore = button.dataset.labelMore || button.textContent;
    const labelLess = button.dataset.labelLess || button.textContent;

    const setExpanded = (expanded) => {
      if (expanded) {
        content.removeAttribute("hidden");
      } else {
        content.setAttribute("hidden", "until-found");
      }
      button.setAttribute("aria-expanded", String(expanded));
      button.textContent = expanded ? labelLess : labelMore;
    };

    setExpanded(false);
    button.hidden = false;

    button.addEventListener("click", () => {
      const expand = button.getAttribute("aria-expanded") !== "true";
      setExpanded(expand);
      // Al plegar, si el inicio de la sección quedó fuera de vista, volver a él.
      if (!expand && section.getBoundingClientRect().top < 0) {
        section.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    });

    content.addEventListener("beforematch", () => setExpanded(true));
  });

  // Reveal-on-scroll de las secciones (progresivo: sin JS o sin soporte,
  // el contenido queda visible por defecto vía CSS).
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
