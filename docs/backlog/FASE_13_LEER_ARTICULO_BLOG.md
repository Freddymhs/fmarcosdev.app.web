# FASE 13 — Leer un artículo del blog

> Propuesta 2026-12-09. Sin dependencias duras de otras fases. Se apoya en FASE 9 (accesibilidad)
> y toca 8.10 (`data-testid` en cards de blog). Hoy `/blog` lista artículos pero no se pueden leer.

## Contexto — por qué importa

El blog muestra una hélice 3D de tarjetas, pero la tarjeta no hace nada al tocarla. El contenido
ya viaja completo: `GET /api/articles` devuelve `title` y `content` (richtext de Strapi = markdown)
en cada item, y `blog.tsx` ya lo guarda en el estado. Falta solo mostrarlo.

Lo que ya existe y se reutiliza (nada nuevo que instalar):

- `react-markdown`, `remark-gfm`, `rehype-highlight`, `highlight.js` y `@tailwindcss/typography`
  están en `package.json` pero **ningún archivo de `src/` los importa**.
- `organisms/modal/modalContent.tsx` existe y está exportado, pero nadie lo usa. No tiene
  `role="dialog"`, ni Esc, ni foco atrapado.
- `SEOHead` ya acepta `type="article"`.
- Tokens de color y `tv()` de tailwind-variants ya definen el estilo del sitio.

Dos trampas detectadas al revisar:

1. **`prose` hoy no hace nada.** El plugin typography solo se declara en `tailwind.config.js`, que es
   de Tailwind v3 y el propio archivo dice "ya no se usa". En Tailwind v4 hace falta
   `@plugin "@tailwindcss/typography";` en `index.css`.
2. **Dos colores del tema no sirven para texto de lectura.** Sobre `card-background` (#fcf6e5):
   `text-primary` 9.5:1 (ok), `footer-dark` 11.5:1 (ok), pero `accent-green` 2.9:1 y
   `text-secondary` 4.1:1 **no pasan AA** (mínimo 4.5:1). Medido el 2026-12-09.

## Decisión de stack tomada

Principio de la fase: **simple = pocas piezas, cada una con un solo trabajo.** No significa poco
trabajo: lo difícil (clic sobre el canvas 3D) queda aislado en 13.5 para que lo demás avance sin él.

**1. Panel sobre la misma página, no ruta nueva.** El artículo se abre en un `<dialog>` y la URL
pasa a `/blog?articulo=<documentId>`. Motivos:
- La hélice sigue montada: al cerrar, el usuario vuelve donde estaba (una ruta nueva la desmonta
  y perdería el scroll y las páginas ya cargadas).
- El botón "atrás" cierra el panel y el enlace se puede compartir.
- No agrega ruta: `ACTIVE_ROUTES`, `sitemap.xml` y `validate:sitemap` no se tocan.
- Costo aceptado: el artículo no tiene URL indexable propia. Ver "Pendiente para después".

**2. `<dialog>` nativo con `showModal()`.** Da gratis Esc, foco atrapado, fondo inerte y retorno de
foco. Cero dependencias. Reemplaza al `ModalContent` huérfano (se borra en 13.2).

**3. Markdown con lo que ya está instalado, cargado bajo demanda.** El lector va en un chunk
`lazy()` que baja al abrir el primer artículo. El bundle de `/blog` (y el principal, 381 kB tras
FASE 10) no crece. `react-markdown` **no renderiza HTML crudo**: no agregar `rehype-raw`.

**4. Una sola lista de artículos para dos vistas.** Hélice 3D y lista accesible leen el mismo
arreglo y llaman a la misma `openArticle(documentId)`. La lista es la alternativa accesible a un
canvas (WCAG 1.1.1 / 2.1.1) y además lo que Cypress puede probar.

**5. Tipografía: mono para títulos y código, sans del sistema para el cuerpo.** Párrafos largos en
Space Mono cansan; el resto del sitio la usa en bloques cortos. El cuerpo usa `font-sans` (sin cargar
fuente nueva, así no hay peso extra ni CLS) y `font-mono` queda en `h1-h3`, `code` y `pre`. Decidido
2026-12-09; si en la revisión visual se siente ajeno al sitio, es una línea en 13.3.

**6. Estilo: solo tokens existentes.** Fondo `card-background`, texto `text-primary`, títulos y
borde `footer-dark`/#2f4732 (los mismos del tema de las tarjetas 3D), separadores `separator`,
acento amarillo `highlight-yellow` solo como decoración (nunca texto). Enlaces en `footer-dark`
subrayados. Sin variables CSS nuevas (el script `check-css-vars` las marcaría si no se usan).

---

## 🔴 Críticos (leer un artículo, vía lista)

### 13.0 — Mirar 3 artículos reales antes de elegir plugins — PENDIENTE (gateway local caído)
- **Archivo**: consola, ningún cambio. Requiere el gateway levantado (el 2026-12-09 el de
  `localhost` no respondía; no se consultó producción).
- **Comando**:
  ```bash
  curl -s "$VITE_API_GATEWAY_URL/api/articles?page=1&pageSize=3" \
    | jq '.data[] | {title, len: (.content|length), head: .content[0:200]}'
  ```
- **Decisión**: si usan solo texto, listas, enlaces, código y tablas → `remark-gfm` + `rehype-highlight`.
  Si usan fórmulas o `:emoji:` → recién ahí sumar `remark-math`/`rehype-katex`/`remark-emoji`.
  Lo que no se use y siga en `package.json` (`rehype-slug`, `rehype-katex`, `remark-math`,
  `remark-emoji`) lo marcará `npm run depcheck`: decidir quitarlo en un commit aparte.

### 13.1 — Tipo `Article` compartido + artículo seleccionado en la URL — HECHO 2026-12-09
- **Archivos**: nuevo `src/types/article.ts`, `src/components/pages/blog/blog.tsx`.
- **Problema**: `Article` vive dentro de `blog.tsx` y declara `richContent?`, un campo que ni Strapi
  (schema: solo `title` y `content`) ni el gateway (`cms.service.ts`) envían.
- **Fix**:
  - Mover `Article` a `src/types/article.ts` sin `richContent`. El diálogo y el lector lo importan.
  - `const [params, setParams] = useSearchParams()` de `react-router`. El artículo abierto se
    **deriva**: `articles.find(a => a.documentId === params.get(ARTICLE_PARAM))`. Sin `useState`
    duplicado. `ARTICLE_PARAM = "articulo"` en `src/constants.ts`.
  - `openArticle(id)` hace push; `closeArticle()` vuelve atrás si se abrió desde la página y quita
    el parámetro con `replace` si se entró directo por enlace (así el historial no crece).
  - Si el `documentId` de la URL no está en las páginas cargadas, limpiar el parámetro sin ruido.
    No hay endpoint por id (ver "Pendiente para después").

### 13.2 — `ArticleDialog` con `<dialog>` nativo (reemplaza `ModalContent`) — HECHO 2026-12-09
- **Archivos**: nuevo `organisms/article-dialog/ArticleDialog.tsx`; borrar `organisms/modal/modalContent.tsx`
  y su export en `organisms/index.ts` (verificado: sin otros usos).
- **Fix**:
  - `useEffect` sincroniza la prop `open` con `showModal()` / `close()`; el evento `close` llama a
    `closeArticle()` (cubre Esc y botón).
  - `aria-labelledby` apuntando al `<h2>` del título. Botón cerrar con `aria-label="Cerrar artículo"`,
    objetivo táctil ≥ 44 px, foco visible.
  - Clic en el backdrop cierra (`e.target === e.currentTarget`).
  - Contenido con scroll interno y `overscroll-behavior: contain`. El diálogo es **hermano** de la
    hélice, no hijo: la hélice captura `wheel` con `preventDefault` en su contenedor.
  - Sin animación de entrada, o un fade ≤ 150 ms con `motion-safe:` (cierra el espíritu de 9.4).
  - Con el diálogo abierto, `<SEOHead type="article" title={artículo.title} />`.
  - Al abrir con clic en 3D no hay botón de origen: devolver el foco al contenedor de la hélice
    (`tabIndex={-1}`).

### 13.3 — `ArticleReader`: markdown con el estilo del sitio — HECHO 2026-12-09
- **Archivos**: nuevo `organisms/article-dialog/ArticleReader.tsx` (cargado con `lazy()` desde el
  diálogo), `src/index.css`.
- **Fix**:
  - Agregar `@plugin "@tailwindcss/typography";` a `index.css` y fijar `font-sans` en el cuerpo y `font-mono` en títulos/código (decisión 5), y mapear `--tw-prose-body`,
    `--tw-prose-headings`, `--tw-prose-links`, `--tw-prose-code`, `--tw-prose-pre-bg`,
    `--tw-prose-hr` y `--tw-prose-th-borders` a tokens existentes (decisión 6). Borrar la mención
    del plugin en `tailwind.config.js` (archivo legado) para que haya una sola fuente.
  - `<ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>`. Pasar a
    `rehype-highlight` solo los lenguajes que usen los artículos (13.0) y un solo tema de
    highlight.js, claro, con contraste ≥ 4.5:1.
  - `components.a`: enlaces externos con `target="_blank" rel="noopener noreferrer"` y texto
    indicando que abre pestaña nueva (`<span className="sr-only">`).
  - `components.img`: `max-w-full h-auto` y `loading="lazy"`; si no hay `alt`, `alt=""`.
  - `components.table`: envuelta en `overflow-x-auto` con `tabIndex={0}` para poder desplazarla con teclado.
  - Fallback mientras baja el chunk: el título ya visible y un `role="status"` "Cargando artículo…"
    (mismo patrón que pide 6.4). Si falta `content`, mensaje "Este artículo no tiene contenido".
  - Fecha de publicación en `<time dateTime>` con `text-primary` (no `text-secondary`, ver contexto).

---

## 🟡 Altos (accesibilidad y el caso 3D)

### 13.4 — Vista de lista como alternativa accesible a la hélice — HECHO 2026-12-09
- **Archivo**: nuevo `organisms/blog/ArticleList.tsx`; `blog.tsx`.
- **Problema**: la hélice es un `<canvas>` de three.js: no tiene foco, ni nombre, ni teclado. Además
  usa `autoScroll`, es decir movimiento continuo de más de 5 s sin forma de pausarlo (WCAG 2.2.2).
- **Fix**:
  - Botón visible "Ver como lista" / "Ver en 3D" **antes** de la hélice en el orden del DOM.
  - Lista: `<ul>` de `<button>` con título y fecha; cada uno llama a `openArticle`. Con `data-testid`
    (cierra la parte "cards de blog" de 8.10) y con "Cargar más" si `hasMore` (reutiliza `loadMore`).
  - Vista inicial = lista si `prefers-reduced-motion: reduce`. Con el diálogo abierto, `autoScroll=false`.
  - Envolver la hélice con `role="group" aria-label="Vista 3D de artículos"`.
- **Resultado**: con 13.0–13.4 el blog ya se puede leer completo, sin tocar la librería.

### 13.5 — Librería: `onCardClick` en `helical-scroll-cards` — CÓDIGO HECHO 2026-12-09, SIN PUBLICAR
- **Repo**: `../fmarcosdev.helical-scroll-cards` (v1.0.3). **Archivo**: `src/HelicalScrollCards.tsx`.
- **Problema**: el componente no expone ningún evento de clic; las tarjetas son `THREE.Mesh`
  dentro de un canvas (`cardsRef`).
- **Fix**:
  - Prop opcional `onCardClick?: (item: T) => void` (cambio compatible: **minor**, 1.1.0).
  - `pointerdown`/`pointerup` sobre `mountRef`: es clic solo si se movió < 6 px y duró < 500 ms.
    Así el arrastre táctil y la rueda (que ya usa el componente) no abren nada.
  - `THREE.Raycaster` contra `cardsRef.current` (`recursive: true`); traducir mesh → `item` con el
    mismo mapeo slot → item que usa `updateCardTexture` (~L417). Ignorar tarjetas `visible=false`.
  - `pointermove` con raycast ligero (throttle) para `cursor: pointer` sobre una tarjeta.
  - Publicar con el flujo del repo, subir a `^1.1.0` en `package.json` de app.web y pasar
    `onCardClick={(a) => openArticle(a.documentId)}`.
- **Aislado a propósito**: si se atrasa, 13.0–13.4 igual se entregan.
- **Contrato (decidido 2026-12-09):** la librería solo notifica `onCardClick(item, index)`; no abre
  modal, ni suena, ni navega. Quien la usa decide qué hacer (alta cohesión, bajo acoplamiento).
- **Hecho:** implementado por un agente y revisado a mano. `npm run typecheck` y `npm run build` pasan en
  la librería. Probado en navegador con la librería local: cursor `pointer` solo sobre tarjetas,
  clic en el vacío y arrastre no abren nada, y el clic en las tarjetas #9 y #10 abrió los artículos 9 y 10
  (la de adelante gana si hay oclusión).
- **Orden de release (importa):** 1) commit + publicar la librería; 2) subir la dependencia en el
  `package.json` de app.web; 3) recién ahí commitear `blog.tsx`. Mientras la librería publicada sea
  1.0.3, `tsc -b` falla en `blog.tsx` (el prop `onCardClick` no existe en esos tipos) y el build de Vercel se rompe.
- **Versionado:** el `CLAUDE.md` de la librería dice `npm version`, pero el repo también tiene `semantic-release`
  y `.github/workflows/release.yml`. Confirmar cuál manda antes de publicar; no se tocó la versión.
- **Preview local:** `npx vite --config .vite.local-lib.config.ts` (archivo local excluido de git) usa el `dist` de la librería.
- **Caso borde conocido:** presionar, girar la rueda y soltar en menos de 500 ms sin mover el puntero cuenta como clic.
- **`dist/` de la librería está trackeado en git** aunque su `.gitignore` lo lista; el build lo dejó modificado.

---

## 🟢 Mejoras

### 13.6 — Cypress: abrir, leer, cerrar — escrito 2026-12-09, SIN EJECUTAR (falta `npx cypress install`)
- **Archivo**: `cypress/e2e/main-flow.cy.ts` (o `blog.cy.ts` nuevo).
- **Fix**: caso por la lista (el canvas no se puede apuntar bien en e2e): ir a `/blog` → "Ver como
  lista" → clic en el primer artículo → `dialog[open]` visible y URL con `?articulo=` → `Esc` →
  diálogo cerrado, URL sin parámetro, foco en el botón de origen. Segundo caso: cargar
  `/blog?articulo=id-inexistente` no rompe ni deja diálogo abierto.
- **Nota**: no cubrir el diálogo con Vitest; jsdom y happy-dom no implementan `showModal()` de forma fiable.
  Si FASE 9.5 (`cypress-axe`) ya está, sumar `cy.checkA11y('dialog')`.

---

## Checklist de verificación post-fix

```bash
npx tsc -b --noEmit         # 0 errores
npm run check-css-vars      # 0 warnings (no se agregaron variables)
npm run validate:sitemap    # sigue verde: no hay rutas nuevas
npm run build               # comparar tamaños, ver abajo
npm test                    # Vitest sigue en verde
npx cypress run --spec cypress/e2e/main-flow.cy.ts
```

- **Bundle**: el chunk principal no supera los ~381 kB de FASE 10; aparece un chunk
  `ArticleReader-*.js` aparte; `blog-*.js` no crece de forma notable.
- **A mano, solo teclado**: Tab hasta "Ver como lista" → Enter → Tab a un artículo → Enter abre →
  el foco entra al diálogo → Tab no sale de él → Esc cierra → el foco vuelve al botón de origen.
- **A mano, 200 % de zoom y 360 px de ancho**: sin scroll horizontal, salvo tablas con scroll propio.
- **Atrás del navegador** con el artículo abierto lo cierra; adelante lo reabre.
- **Contraste**: texto del cuerpo, enlaces y código ≥ 4.5:1 sobre el fondo del lector.

## Estado de implementación (2026-12-09)

Hecho 13.1–13.4. Verificado con tsc, eslint (archivos nuevos sin avisos), Vitest (42 verdes; los
6 de `useArticleParam` se probaron en rojo a propósito), `check-css-vars`, `validate:sitemap`, build
y navegador real (Playwright) contra un gateway simulado: abrir desde la lista, Esc, foco de
vuelta al botón, atrás/adelante, enlace directo en vista 3D, id desconocido, artículo sin
contenido, 375 px sin scroll horizontal.

- **Bundle:** chunk principal 382.6 kB (base 381); `ArticleReader-*.js` aparte, 321 kB (99 kB gz).
- **13.0 sin hacer:** los plugins quedaron en `remark-gfm` + `rehype-highlight` (sin detección automática
  de lenguaje: solo resalta bloques con lenguaje declarado). Revisar con artículos reales.
- **13.6:** el test está escrito y usa `cy.intercept`; el binario de Cypress no está instalado.
- **Sin verificar:** "Cargar más" dentro de la lista (en la práctica la hélice ya pide la página 2,
  así que casi no aparece); cubierto solo con Vitest (`ArticleList.test.tsx`).
- **Importaciones directas:** `blog.tsx` importa `ArticleDialog`/`ArticleList` por ruta, no por el barrel
  de `organisms`, para que no se arrastren al chunk principal.
- **Enlace directo:** solo abre artículos de las páginas ya cargadas (ver abajo).
- **Título duplicado:** el `<h2>` del diálogo repite el `# H1` si el markdown del artículo empieza con
  título (pasa en el mock). Decidir tras 13.0 si se quita el H1 al renderizar.

## Pendiente para después (no bloquea esta fase)

- `GET /api/articles/:documentId` en el gateway (Strapi ya lo soporta). Permite abrir enlaces
  compartidos a artículos fuera de las páginas ya cargadas. Cambio en otro repo, con su propio
  rate-limit y cache (FASES 2 y 3 del gateway).
- Ruta indexable `/blog/:slug`: exige campo `slug` en Strapi, `ACTIVE_ROUTES` + sitemap dinámico.
  El panel de 13.2 se reutiliza tal cual dentro de esa ruta.
- Tabla de contenido con `rehype-slug`, tiempo de lectura, "copiar enlace".
- `organisms/blog/HelicoidalCards.tsx` (versión local previa a FASE 5) parece huérfano; revisar
  si se puede borrar. No tocar en esta fase.

## Referencia

Origen: pregunta del 2026-12-09 "al hacer clic en una tarjeta de blog no se ve el contenido".
Revisados: `blog.tsx`, `HelicalScrollCards.tsx`, `cms.service.ts`, schema de `api.blog`, `index.css`,
`modalContent.tsx`, `SEOHead.tsx`, `package.json`. Contrastes calculados sobre #fcf6e5 (WCAG 2.x).
