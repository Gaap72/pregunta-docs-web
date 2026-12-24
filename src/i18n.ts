// SPDX-FileCopyrightText: 2026 Genaro Aurelio Antonio Pacheco (Gaap72)
// SPDX-License-Identifier: MIT
// https://github.com/Gaap72/pregunta-docs-web · gaap72-fp-7b53ed7855
/**
 * Textos de interfaz en español (por defecto) e inglés.
 */

import type { TipoErrorClaude } from "./claude.js";

export type Idioma = "es" | "en";

export interface TextosUI {
  saltarContenido: string;
  subtitulo: string;
  botonIdioma: string;
  enlacePython: string;
  secDocumentos: string;
  secDocumentosAyuda: string;
  subirArchivosLabel: string;
  subirArchivosBoton: string;
  pegarDetalles: string;
  pegarNombreLabel: string;
  pegarNombrePlaceholder: string;
  pegarContenidoLabel: string;
  pegarContenidoPlaceholder: string;
  pegarBoton: string;
  restaurarEjemplos: string;
  eliminarDocumento: string;
  sinDocumentos: string;
  resumenCorpus: (docs: number, fragmentos: number) => string;
  metaDocumento: (fragmentos: number, caracteres: number) => string;
  secBusqueda: string;
  busquedaLabel: string;
  busquedaPlaceholder: string;
  busquedaBoton: string;
  busquedaLimpiar: string;
  busquedaVacia: string;
  busquedaSinResultados: string;
  busquedaResumen: (total: number) => string;
  puntuacionLabel: string;
  secClaude: string;
  claveLabel: string;
  clavePlaceholder: string;
  mostrarClave: string;
  ocultarClave: string;
  borrarClave: string;
  privacidadTitulo: string;
  privacidadTexto: string;
  modeloLabel: string;
  modeloSonnet: string;
  modeloHaiku: string;
  preguntaLabel: string;
  preguntaPlaceholder: string;
  preguntarBoton: string;
  consultandoBoton: string;
  demoTitulo: string;
  demoDescripcion: string;
  demoEtiqueta: string;
  sinClaveAviso: string;
  sinFragmentosAviso: string;
  fuentesTitulo: string;
  sinCitasTexto: string;
  avisoRechazo: string;
  avisoRespuestaCortada: string;
  errorInesperadoClaude: string;
  errorClaude: (
    tipo: TipoErrorClaude,
    estadoHttp?: number,
    detalle?: string,
    cancelada?: boolean
  ) => string;
  pieTexto: string;
  errorLeerArchivo: (nombre: string) => string;
  errorPegarVacio: string;
}

export const TEXTOS_UI: Record<Idioma, TextosUI> = {
  es: {
    saltarContenido: "Saltar al contenido principal",
    subtitulo:
      "Búsqueda local con BM25 y respuestas con citas al párrafo exacto, ejecutándose por completo en tu navegador.",
    botonIdioma: "English",
    enlacePython: "Versión en Python",
    secDocumentos: "1. Documentos",
    secDocumentosAyuda:
      "Incluye 3 documentos de ejemplo listos para probar. También puedes cargar tus propios archivos .md o .txt o pegar texto.",
    subirArchivosLabel: "Cargar archivos .md o .txt",
    subirArchivosBoton: "Elegir archivos (.md, .txt)",
    pegarDetalles: "O pegar texto manualmente",
    pegarNombreLabel: "Nombre del documento",
    pegarNombrePlaceholder: "por-ejemplo-notas.md",
    pegarContenidoLabel: "Contenido en Markdown o texto plano",
    pegarContenidoPlaceholder: "# Título\n\nEscribe o pega aquí tus párrafos...",
    pegarBoton: "Añadir documento",
    restaurarEjemplos: "Restaurar ejemplos",
    eliminarDocumento: "Quitar",
    sinDocumentos: "No hay documentos cargados. Sube un archivo, pega texto o restaura los ejemplos.",
    resumenCorpus: (docs, fragmentos) =>
      `${docs} ${docs === 1 ? "documento" : "documentos"} · ${fragmentos} ${fragmentos === 1 ? "fragmento indexado" : "fragmentos indexados"}`,
    metaDocumento: (fragmentos, caracteres) =>
      `${fragmentos} ${fragmentos === 1 ? "fragmento" : "fragmentos"} · ${caracteres.toLocaleString("es")} ${caracteres === 1 ? "carácter" : "caracteres"}`,
    secBusqueda: "2. Buscar en los fragmentos (BM25)",
    busquedaLabel: "Términos de búsqueda",
    busquedaPlaceholder: "Ej.: descalcificación, plan gratuito, clave API...",
    busquedaBoton: "Buscar",
    busquedaLimpiar: "Limpiar",
    busquedaVacia: "Escribe una consulta para ver los fragmentos más relevantes ordenados por BM25.",
    busquedaSinResultados:
      "No se encontraron fragmentos con esos términos. Prueba con otras palabras clave.",
    busquedaResumen: (total) =>
      `${total} ${total === 1 ? "fragmento relevante" : "fragmentos relevantes"} encontrados`,
    puntuacionLabel: "BM25",
    secClaude: "3. Preguntar a Claude con citas",
    claveLabel: "Clave API de Anthropic (opcional para modo demo)",
    clavePlaceholder: "sk-ant-...",
    mostrarClave: "Mostrar",
    ocultarClave: "Ocultar",
    borrarClave: "Borrar de memoria",
    privacidadTitulo: "Privacidad de tu clave",
    privacidadTexto:
      "Tu clave solo vive en la memoria de esta pestaña mientras permanece abierta: nunca se guarda en localStorage, nunca aparece en la URL y solo se envía directamente a api.anthropic.com. Te recomendamos usar una clave con límite de gasto configurado.",
    modeloLabel: "Modelo de Claude",
    modeloSonnet: "claude-sonnet-5-6 (por defecto)",
    modeloHaiku: "claude-haiku-5-5 (más barato)",
    preguntaLabel: "Tu pregunta sobre los documentos",
    preguntaPlaceholder: "¿Qué quieres saber de los documentos cargados?",
    preguntarBoton: "Preguntar a Claude",
    consultandoBoton: "Consultando a Claude...",
    demoTitulo: "Modo demo sin clave API",
    demoDescripcion:
      "Prueba cómo se ven las citas al párrafo exacto con estas 3 preguntas de ejemplo y respuestas grabadas a mano (no hacen peticiones de red):",
    demoEtiqueta: "Respuesta de ejemplo grabada (modo demo · sin llamada a la API)",
    sinClaveAviso:
      "No hay clave API introducida. Elige una pregunta del modo demo de arriba o pega tu clave API de Anthropic para consultar tus propios documentos.",
    sinFragmentosAviso:
      "BM25 no encontró fragmentos coincidentes para tu pregunta. Prueba reformulándola con palabras presentes en tus documentos.",
    fuentesTitulo: "Fuentes citadas",
    sinCitasTexto: "La respuesta no incluyó citas a fragmentos específicos.",
    avisoRechazo:
      "Claude rechazó responder esta consulta por políticas de seguridad (stop_reason: refusal).",
    avisoRespuestaCortada:
      "La respuesta alcanzó el límite de longitud (max_tokens) y puede estar incompleta.",
    errorInesperadoClaude: "Ocurrió un error inesperado al consultar a Claude.",
    errorClaude: (tipo, estadoHttp, detalle, cancelada) => {
      const sufijo = detalle ? ` Detalle: ${detalle}` : "";
      switch (tipo) {
        case "clave_invalida":
          return estadoHttp === 401
            ? `Clave API inválida o sin permisos (HTTP 401). Verifica tu clave en console.anthropic.com.${sufijo}`
            : "Introduce tu clave API de Anthropic antes de preguntar a Claude.";
        case "limite_tasa":
          return `Límite de peticiones o saldo alcanzado (HTTP ${estadoHttp ?? 429}). Espera unos segundos o revisa tu cuota.${sufijo}`;
        case "error_servidor":
          return `Error temporal en los servidores de Anthropic (HTTP ${estadoHttp ?? 500}). Inténtalo de nuevo en unos instantes.${sufijo}`;
        case "error_solicitud":
          return estadoHttp
            ? `La API de Anthropic rechazó la petición (HTTP ${estadoHttp}).${sufijo}`
            : "Escribe una pregunta antes de enviar.";
        case "error_red":
          return cancelada
            ? "La consulta fue cancelada."
            : "No se pudo conectar con api.anthropic.com. Revisa tu conexión de red o bloqueadores del navegador.";
        case "respuesta_invalida":
          return "La respuesta de Anthropic no tiene el formato JSON esperado.";
      }
    },
    pieTexto: "pregunta-docs-web · Código abierto bajo licencia MIT · Corre 100 % en el navegador",
    errorLeerArchivo: (nombre) => `No se pudo leer el archivo "${nombre}".`,
    errorPegarVacio: "Escribe o pega algún contenido antes de añadir el documento.",
  },
  en: {
    saltarContenido: "Skip to main content",
    subtitulo:
      "Local BM25 search and paragraph-exact RAG citations, running entirely in your browser.",
    botonIdioma: "Español",
    enlacePython: "Python version",
    secDocumentos: "1. Documents",
    secDocumentosAyuda:
      "Includes 3 sample documents ready to try. You can also upload your own .md or .txt files or paste text.",
    subirArchivosLabel: "Upload .md or .txt files",
    subirArchivosBoton: "Choose files (.md, .txt)",
    pegarDetalles: "Or paste text manually",
    pegarNombreLabel: "Document name",
    pegarNombrePlaceholder: "example-notes.md",
    pegarContenidoLabel: "Markdown or plain text content",
    pegarContenidoPlaceholder: "# Title\n\nType or paste your paragraphs here...",
    pegarBoton: "Add document",
    restaurarEjemplos: "Restore samples",
    eliminarDocumento: "Remove",
    sinDocumentos: "No documents loaded. Upload a file, paste text, or restore the sample docs.",
    resumenCorpus: (docs, fragmentos) =>
      `${docs} ${docs === 1 ? "document" : "documents"} · ${fragmentos} indexed ${fragmentos === 1 ? "chunk" : "chunks"}`,
    metaDocumento: (fragmentos, caracteres) =>
      `${fragmentos} ${fragmentos === 1 ? "chunk" : "chunks"} · ${caracteres.toLocaleString("en")} ${caracteres === 1 ? "character" : "characters"}`,
    secBusqueda: "2. Search chunks (BM25)",
    busquedaLabel: "Search query",
    busquedaPlaceholder: "E.g. descalcificacion, gratuito, API key...",
    busquedaBoton: "Search",
    busquedaLimpiar: "Clear",
    busquedaVacia: "Enter a query to see the top relevant chunks ranked by BM25.",
    busquedaSinResultados: "No chunks matched those terms. Try different keywords.",
    busquedaResumen: (total) =>
      `${total} relevant ${total === 1 ? "chunk" : "chunks"} found`,
    puntuacionLabel: "BM25",
    secClaude: "3. Ask Claude with citations",
    claveLabel: "Anthropic API key (optional for demo mode)",
    clavePlaceholder: "sk-ant-...",
    mostrarClave: "Show",
    ocultarClave: "Hide",
    borrarClave: "Clear from memory",
    privacidadTitulo: "API key privacy",
    privacidadTexto:
      "Your key stays in memory only while this tab is open: it is never stored in localStorage, never added to the URL, and only sent directly to api.anthropic.com. We recommend using a key with a spending limit.",
    modeloLabel: "Claude model",
    modeloSonnet: "claude-sonnet-5-6 (default)",
    modeloHaiku: "claude-haiku-5-5 (cheaper)",
    preguntaLabel: "Your question about the documents",
    preguntaPlaceholder: "What would you like to know from the loaded documents?",
    preguntarBoton: "Ask Claude",
    consultandoBoton: "Asking Claude...",
    demoTitulo: "Demo mode without an API key",
    demoDescripcion:
      "See how paragraph-exact citations look with these 3 sample questions and hand-written recorded answers (no network requests):",
    demoEtiqueta: "Recorded sample answer (demo mode · no API call)",
    sinClaveAviso:
      "No API key entered. Pick one of the demo questions above or enter your Anthropic API key to query your own documents.",
    sinFragmentosAviso:
      "BM25 did not find matching chunks for your question. Try rephrasing with words that appear in your documents.",
    fuentesTitulo: "Cited sources",
    sinCitasTexto: "The answer did not include citations to specific chunks.",
    avisoRechazo:
      "Claude declined to answer this request due to safety policies (stop_reason: refusal).",
    avisoRespuestaCortada:
      "The response reached the length limit (max_tokens) and may be incomplete.",
    errorInesperadoClaude: "An unexpected error occurred while querying Claude.",
    errorClaude: (tipo, estadoHttp, detalle, cancelada) => {
      const sufijo = detalle ? ` Details: ${detalle}` : "";
      switch (tipo) {
        case "clave_invalida":
          return estadoHttp === 401
            ? `Invalid or unauthorized API key (HTTP 401). Check your key at console.anthropic.com.${sufijo}`
            : "Enter your Anthropic API key before asking Claude.";
        case "limite_tasa":
          return `Rate limit or quota reached (HTTP ${estadoHttp ?? 429}). Wait a few seconds or check your usage limits.${sufijo}`;
        case "error_servidor":
          return `Temporary error on Anthropic servers (HTTP ${estadoHttp ?? 500}). Please try again shortly.${sufijo}`;
        case "error_solicitud":
          return estadoHttp
            ? `The Anthropic API rejected the request (HTTP ${estadoHttp}).${sufijo}`
            : "Write a question before submitting.";
        case "error_red":
          return cancelada
            ? "The request was cancelled."
            : "Could not reach api.anthropic.com. Check your network connection or browser blockers.";
        case "respuesta_invalida":
          return "The response from Anthropic did not match the expected JSON format.";
      }
    },
    pieTexto: "pregunta-docs-web · Open source under MIT License · Runs 100% in the browser",
    errorLeerArchivo: (nombre) => `Could not read file "${nombre}".`,
    errorPegarVacio: "Type or paste some content before adding the document.",
  },
};
