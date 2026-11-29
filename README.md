# Portafolio - David Corrales

Portafolio hecho con HTML, CSS y JavaScript puro. Sin frameworks ni build. Está en español (`/`) y en inglés (`/en/`), e incluye un blog oculto por ahora.

## Estructura por capas

```
.
├── index.html                  # Página principal en español: estructura y contenido
├── en/
│   └── index.html              # Versión en inglés (/en/), con rutas absolutas
├── CV_Juan_David_Corrales_Java_Full_Stack_Developer_ES.pdf  # CV en español (enlace "CV" de /)
├── CV_Juan_David_Corrales_Java_Full_Stack_Developer_EN.pdf  # CV en inglés (enlace "CV" de /en/)
├── blog/
│   ├── index.html              # Listado de artículos
│   ├── articulo-ejemplo.html   # Artículo de ejemplo (estructura con TODO)
│   └── plantilla-articulo.html # Plantilla para artículos nuevos (sin enlazar)
├── css/
│   └── styles.css              # Presentación (tokens de tema al inicio)
├── js/
│   └── main.js                 # Comportamiento (tema, año, selector de idioma, reveal-on-scroll)
├── img/
│   ├── Juan_Corrales_Dev_FullStack_Java_SpringBoot_Backend.jpg  # Foto del hero
│   ├── coworking-dashboard.webp                                 # Captura de Coworking
│   ├── hotkey-translate.webp                                    # Captura de Hotkey Translate
│   ├── technopet.webp                                           # Captura de TechnoPet
│   └── icons/                                                   # Iconos SVG del stack
├── vercel.json                 # cleanUrls y redirect del blog oculto; /en/ no necesita reglas
└── .kiro/specs/                # Specs: auditoria-pf1 y version-ingles
```

## Cómo editar

- **Textos y datos** (nombre, contacto, tecnologías): edita `index.html`.
- **Nueva tecnología en el stack**: agrega su SVG en `img/icons/` y un `<li>` en el bloque correspondiente de `index.html`.
- **Colores y tipografía**: edita las variables al inicio de `css/styles.css`.
- **Comportamiento**: edita `js/main.js`.
- **Contenido pendiente**: busca los marcadores con `grep -rn "TODO(David)" .` y reemplázalos por contenido real.

### Versión en inglés

`en/index.html` es una copia de `index.html` con el texto en inglés. No hay build ni plantillas, así que:

1. **Cualquier cambio de contenido se hace en los dos archivos.** Si agregas un proyecto, una tecnología o una frase en `index.html`, agrégala también traducida en `en/index.html`.
2. En `en/index.html` usa rutas absolutas (`/img/...`, `/css/...`, `/js/...`).
3. Los IDs de sección son distintos: `sobre-mi`/`about`, `formacion`/`education`, `proyectos`/`projects` y `contacto`/`contact`. Si agregas una sección, añade el par en `sectionsEsToEn` de `js/main.js` para que el selector EN/ES conserve el ancla.
4. Los textos de `js/main.js` que ve el usuario están en el objeto `strings` (`es` y `en`).
5. El glosario y la guía de estilo del inglés están en `.kiro/specs/version-ingles/design.md`.

### Reemplazar el CV

Sustituye los PDF de la raíz conservando sus nombres: el `_ES.pdf` lo descarga `/` y el `_EN.pdf` lo descarga `/en/`. Si cambias un nombre, actualiza el `href` del enlace "CV" en el hero de la página correspondiente.

### Agregar una captura a un proyecto

1. Guarda la imagen en `img/` en formato `.webp` de 1400x560.
2. En la tarjeta del proyecto en `index.html`, agrega un bloque `project-media` como el de Coworking o Hotkey Translate.
3. Para convertir una captura PNG: `cwebp -q 82 captura.png -o img/proyecto.webp`.

### Blog oculto por ahora

El blog existe en `blog/`, pero no es visible en el sitio. Para publicarlo:

1. En `index.html`, descomenta el enlace "Blog" del nav y el bloque `#blog` (vista previa).
2. En `vercel.json`, elimina las dos reglas de `redirects` hacia `/`.
3. En `blog/index.html`, quita la línea `<meta name="robots" content="noindex">`.

### Publicar un artículo del blog

1. Copia `blog/plantilla-articulo.html` a `blog/<nombre-corto>.html` (sin tildes ni espacios).
2. Cambia el título, la descripción, la fecha, las etiquetas y el cuerpo, y quita la línea `noindex`.
3. Agrega el artículo a `blog/index.html` y a la vista previa `#blog` de `index.html`, del más reciente al más antiguo.

## Desarrollo local

```bash
pnpm install
npm run dev
```

Luego abre `http://localhost:3000` (español) o `http://localhost:3000/en/` (inglés). En local el blog responde en `/blog/` porque `serve` no aplica los redirects de `vercel.json`; en Vercel redirige a `/`.
