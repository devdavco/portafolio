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
    es: {
      toLight: "Cambiar a tema claro",
      toDark: "Cambiar a tema oscuro",
      close: "Cerrar",
      moreTags: (n) => `y ${n} tecnologías más`,
    },
    en: {
      toLight: "Switch to light theme",
      toDark: "Switch to dark theme",
      close: "Close",
      moreTags: (n) => `and ${n} more technologies`,
    },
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

  // Tarjetas de proyecto de igual tamaño: la tarjeta muestra imagen, tipo, nombre y las primeras
  // tecnologías; "Detalles" abre el resto en una ventana modal. Sin JS (o sin <dialog>)
  // el <details> de cada tarjeta se despliega en línea como antes.
  const projectsGrid = document.querySelector(".projects-grid");
  const VISIBLE_TAGS = 5;

  if (projectsGrid && typeof HTMLDialogElement === "function") {
    projectsGrid.querySelectorAll(".project-card").forEach((card, index) => {
      const details = card.querySelector(":scope > details.project-more");
      const summary = details && details.querySelector(":scope > summary");
      const title = card.querySelector(":scope > .project-title");
      if (!details || !summary || !title) {
        return;
      }
      const id = `proyecto-${index + 1}`;

      // Modal: cabecera (tipo, nombre y cerrar) + el contenido del <details>.
      const dialog = document.createElement("dialog");
      dialog.className = "project-dialog";
      dialog.id = `${id}-dialogo`;
      dialog.setAttribute("aria-labelledby", `${id}-titulo`);

      const header = document.createElement("div");
      header.className = "project-dialog-header";
      const heading = document.createElement("div");
      const meta = card.querySelector(":scope > .project-meta");
      if (meta) {
        heading.append(meta.cloneNode(true));
      }
      const dialogTitle = document.createElement("h3");
      dialogTitle.className = "project-title";
      dialogTitle.id = `${id}-titulo`;
      dialogTitle.textContent = title.textContent;
      heading.append(dialogTitle);

      const closeForm = document.createElement("form");
      closeForm.method = "dialog";
      const closeButton = document.createElement("button");
      closeButton.className = "project-dialog-close";
      closeButton.textContent = t.close;
      closeForm.append(closeButton);
      header.append(heading, closeForm);

      const body = document.createElement("div");
      body.className = "project-dialog-body";
      [...details.children].forEach((child) => {
        if (child !== summary) {
          body.append(child);
        }
      });

      // La modal lleva la lista completa de tecnologías después de la descripción y de los
      // botones de enlaces, para que los botones queden a la vista sin desplazarse.
      const tags = card.querySelector(":scope > .project-tags");
      if (tags) {
        const allTags = tags.cloneNode(true);
        const anchor =
          body.querySelector(".project-links") || body.querySelector(".project-description");
        if (anchor) {
          anchor.after(allTags);
        } else {
          body.prepend(allTags);
        }

        // En la tarjeta solo se ven las primeras tecnologías y una ficha "+N".
        const items = [...tags.children];
        if (items.length > VISIBLE_TAGS) {
          items.slice(VISIBLE_TAGS).forEach((item) => {
            item.hidden = true;
          });
          const more = document.createElement("li");
          more.className = "project-tags-more";
          const hiddenCount = items.length - VISIBLE_TAGS;
          const moreLabel = document.createElement("span");
          moreLabel.className = "visually-hidden";
          moreLabel.textContent = ` ${t.moreTags(hiddenCount)}`;
          more.append(`+${hiddenCount}`, moreLabel);
          tags.append(more);
        }
      }

      dialog.append(header, body);

      // Botón que reemplaza al <summary>; conserva su texto ("Detalles" / "Details").
      const openButton = document.createElement("button");
      openButton.type = "button";
      openButton.className = "project-open";
      openButton.textContent = summary.textContent.trim();
      openButton.setAttribute("aria-haspopup", "dialog");
      openButton.setAttribute("aria-controls", dialog.id);
      openButton.addEventListener("click", () => {
        dialog.showModal();
        body.scrollTop = 0;
      });

      // Clic en el fondo oscuro (fuera del contenido) cierra la modal.
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
          dialog.close();
        }
      });

      details.replaceWith(openButton, dialog);
    });

    projectsGrid.classList.add("is-enhanced");
  }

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
