# pregunta-docs-web

[![CI](https://github.com/Gaap72/pregunta-docs-web/actions/workflows/ci.yml/badge.svg)](https://github.com/Gaap72/pregunta-docs-web/actions/workflows/ci.yml)
[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-blue.svg)](LICENSE)

Versión web en TypeScript de [pregunta-docs](https://github.com/Gaap72/pregunta-docs): un buscador y sistema RAG con citas al párrafo exacto que corre por completo en el navegador, sin servidor propio ni paso de empaquetado para GitHub Pages.

- **Demo en vivo:** https://gaap72.github.io/pregunta-docs-web/
- **Versión original en Python:** https://github.com/Gaap72/pregunta-docs

![Demo de pregunta-docs-web: respuesta con citas al párrafo exacto y fuentes citadas](docs/captura.png)

## Qué hace

- **Partición inteligente de Markdown y texto plano:** divide documentos por encabezados (`#`, `##`, ...), mantiene un máximo de ~1500 caracteres por fragmento, ignora los `#` dentro de bloques de código cercados (` ``` ` o `~~~`) y parte párrafos largos sin perder texto. Cada fragmento obtiene un identificador `source` único y estable (`archivo#ancla`, con sufijos `-2`, `-3` si se repite) y un título `"Documento › Sección"`.
- **Búsqueda local con BM25:** índice propio (`k1 = 1.5`, `b = 0.75`) sobre tokens en minúsculas sin acentos, filtrando palabras vacías comunes en español e inglés y recortando cada término a sus primeros 6 caracteres como raíz sencilla.
- **Citas al párrafo exacto con Claude:** envía únicamente los fragmentos más relevantes como bloques `search_result` con citas activadas (`citations: { enabled: true }`) a la API de Anthropic, numera cada fuente distinta por `(source, cited_text)` con marcas `[1]`, `[2]` y muestra el listado de fuentes citadas.
- **Modo demo sin clave API:** incluye 3 documentos de ejemplo neutros y 3 preguntas con respuestas grabadas a mano en el mismo formato de citas para probar la interfaz sin cuenta ni llamadas de red.
- **Selector de modelo y bilingüe:** permite alternar entre `claude-sonnet-5-6` (por defecto) y `claude-haiku-5-5` (más barato), soporta modo claro/oscuro automático (`prefers-color-scheme`) e interruptor entre español e inglés.

## Cómo funciona

```text
  Documentos (.md / .txt / pegados)
                 │
                 ▼
      [ src/chunking.ts ]
   Fragmentos ≤ 1500 chars por
   encabezados (respeta ``` y ~~~) y
   source único (archivo#ancla)
                 │
                 ▼
   [ src/tokenize.ts + src/bm25.ts ]
   Minúsculas, sin acentos, sin
   palabras vacías, raíz de 6 chars,
   ranking BM25 (k1=1.5, b=0.75)
                 │
        ┌────────┴────────┐
        ▼                 ▼
  Resultados en       [ src/claude.ts ]
  pantalla con        POST api.anthropic.com/v1/messages
  términos            bloques search_result + pregunta
  resaltados                      │
                                  ▼
                      Respuesta con citas [1], [2]
                      y listado de Fuentes exactas
```

## Privacidad de la clave API

- Tu clave API de Anthropic se guarda **únicamente en la memoria de la pestaña** mientras la página permanece abierta.
- **Nunca** se escribe en `localStorage`, `sessionStorage` ni cookies, y **nunca** aparece en la URL.
- Las peticiones se envían directamente desde tu navegador a `https://api.anthropic.com/v1/messages` usando la cabecera oficial `anthropic-dangerous-direct-browser-access: true`. Ningún otro servidor interviene.
- **Recomendación:** crea una clave exclusiva con un límite de gasto mensual bajo en la consola de Anthropic y pulsa «Borrar de memoria» o cierra la pestaña al terminar.

## Desarrollo local

Requisitos: Node.js 22 o 24.

```bash
npm ci
npm run typecheck
npm test
npm run build
```

Para abrir la aplicación en tu navegador sin errores de módulos ES, sirve la carpeta `docs/` con cualquier servidor estático local, por ejemplo:

```bash
python -m http.server 8000 -d docs
```

y abre `http://localhost:8000`.

### Estructura del proyecto

- `src/tokenize.ts`: normalización, eliminación de palabras vacías (ES/EN) y raíz de 6 caracteres.
- `src/chunking.ts`: partición de documentos en fragmentos citables con `source` único.
- `src/bm25.ts`: índice y búsqueda BM25 (`k1 = 1.5`, `b = 0.75`).
- `src/claude.ts`: construcción de peticiones, llamadas con `fetch`, interpretación de citas y manejo de errores HTTP (`401`, `429`, `5xx`, red) y `stop_reason: "refusal"`.
- `src/ejemplos.ts` y `src/i18n.ts`: documentos de ejemplo, respuestas grabadas del modo demo y textos en español/inglés.
- `src/app.ts`: interfaz web (`FileReader`, resaltado de coincidencias y navegación de citas).
- `docs/`: archivos estáticos servidos por GitHub Pages (`index.html`, `estilos.css` y salida compilada en `docs/js/`).
- `tests/`: pruebas unitarias con Vitest (sin acceso a red).

## Licencia

Distribuido bajo licencia [MIT](LICENSE) © 2026 Genaro Aurelio Antonio Pacheco.

## Uso y atribución

Puedes usar este código bajo la licencia MIT, también en proyectos comerciales. La condición es conservar el aviso de copyright y el texto de la licencia. Si te sirve, se agradece una mención con enlace a [este repositorio](https://github.com/Gaap72/pregunta-docs-web).

Los archivos llevan un encabezado de autoría y un identificador de origen (`gaap72-fp-7b53ed7855`) que solo sirve para reconocer copias: es texto fijo y no recopila ni envía datos. Más en [NOTICE](NOTICE) y [CITATION.cff](CITATION.cff).

---

## English

**pregunta-docs-web** is the browser-based TypeScript version of [pregunta-docs](https://github.com/Gaap72/pregunta-docs): a local BM25 search engine and RAG assistant with paragraph-exact citations that runs entirely in the browser, without a custom backend or bundler step for GitHub Pages.

- **Live demo:** https://gaap72.github.io/pregunta-docs-web/
- **Original Python version:** https://github.com/Gaap72/pregunta-docs

### What it does

- **Markdown & plain-text chunking:** splits documents by headings (`#`, `##`, ...) into chunks of up to ~1500 characters, ignoring `#` characters inside fenced code blocks (` ``` ` or `~~~`) and splitting long paragraphs without losing text. Every chunk gets a unique, deterministic `source` (`file#anchor`, with `-2`, `-3` suffixes on duplicates) and a `"Document › Section"` title.
- **Client-side BM25 search:** custom BM25 index (`k1 = 1.5`, `b = 0.75`) over lowercased, accent-stripped tokens with common Spanish and English stop words removed and simple 6-character stemming.
- **Paragraph-exact citations with Claude:** sends top-ranked chunks as `search_result` blocks with `citations: { enabled: true }` directly to the Anthropic Messages API, numbers each distinct `(source, cited_text)` citation as `[1]`, `[2]`, and renders an interactive Sources list.
- **Keyless demo mode:** ships with 3 sample documents and 3 hand-written recorded answers using the exact same citation format so anyone can explore the interface without an API key or network requests.
- **Model selector and bilingual UI:** switch between `claude-sonnet-5-6` (default) and `claude-haiku-5-5` (cheaper), upload `.md`/`.txt` files via `FileReader` or paste text, with automatic light/dark mode (`prefers-color-scheme`) and a Spanish/English toggle.

### How it works

```text
  Documents (.md / .txt / pasted)
                 │
                 ▼
      [ src/chunking.ts ]
   Chunks ≤ 1500 chars split by
   headings (respects ``` and ~~~)
   and unique source (file#anchor)
                 │
                 ▼
   [ src/tokenize.ts + src/bm25.ts ]
   Lowercase, accent-stripped, stop
   words removed, 6-char stem,
   BM25 ranking (k1=1.5, b=0.75)
                 │
        ┌────────┴────────┐
        ▼                 ▼
  On-screen search    [ src/claude.ts ]
  results with        POST api.anthropic.com/v1/messages
  highlighted terms   search_result blocks + question
                                  │
                                  ▼
                      Answer with [1], [2] citations
                      and exact Sources list
```

### API key privacy

- Your Anthropic API key lives **only in tab memory** while the page stays open.
- It is **never** written to `localStorage`, `sessionStorage`, cookies, or the URL.
- Requests go directly from your browser to `https://api.anthropic.com/v1/messages` with the required `anthropic-dangerous-direct-browser-access: true` header—no proxy server is involved.
- **Tip:** use a dedicated API key with a low spending limit configured in the Anthropic Console, and clear it or close the tab when done.

### Local development

Requires Node.js 22 or 24:

```bash
npm ci
npm run typecheck
npm test
npm run build
```

Serve the `docs/` folder with any static HTTP server (for example `python -m http.server 8000 -d docs`) and visit `http://localhost:8000`. All unit tests run offline with Vitest and mocked `fetch`.

### Project structure

- `src/tokenize.ts`: text normalization, Spanish/English stop-word filtering, and 6-character stemming.
- `src/chunking.ts`: splits documents into citable chunks with unique `source` identifiers.
- `src/bm25.ts`: custom BM25 index and search (`k1 = 1.5`, `b = 0.75`).
- `src/claude.ts`: request builder, `fetch` calls, citation parser, HTTP error handling (`401`, `429`, `5xx`, 4xx, network), and `stop_reason: "refusal"`.
- `src/ejemplos.ts` and `src/i18n.ts`: sample documents, recorded demo answers, and Spanish/English UI copy.
- `src/app.ts`: web interface (`FileReader`, match highlighting, and citation navigation).
- `docs/`: static files served by GitHub Pages (`index.html`, `estilos.css`, and compiled output in `docs/js/`).
- `tests/`: offline unit tests with Vitest.

### License

[MIT](LICENSE) © 2026 Genaro Aurelio Antonio Pacheco.

### Use and attribution

You may use this code under the MIT License, including in commercial projects, as long as you keep the copyright notice and the license text. If you find it useful, a mention linking to [this repository](https://github.com/Gaap72/pregunta-docs-web) is appreciated.

Files carry an authorship header and an origin identifier (`gaap72-fp-7b53ed7855`) whose only purpose is to recognize copies: it is fixed text and neither collects nor sends data. See [NOTICE](NOTICE) and [CITATION.cff](CITATION.cff).
