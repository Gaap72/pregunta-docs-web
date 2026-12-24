// SPDX-FileCopyrightText: 2026 Genaro Aurelio Antonio Pacheco (Gaap72)
// SPDX-License-Identifier: MIT
// https://github.com/Gaap72/pregunta-docs-web · gaap72-fp-7b53ed7855
/**
 * Cliente para la API de Messages de Anthropic desde el navegador.
 * Construye bloques search_result con citas activadas, envía la petición
 * con las cabeceras CORS requeridas e interpreta respuestas, citas y errores.
 */
export const URL_API_ANTHROPIC = "https://api.anthropic.com/v1/messages";
export const VERSION_API_ANTHROPIC = "2026-10-21";
export const MAX_TOKENS_POR_DEFECTO = 2000;
export const MODELOS_CLAUDE = ["claude-sonnet-5-6", "claude-haiku-5-5"];
export const MODELO_POR_DEFECTO = "claude-sonnet-5-6";
export const INSTRUCCION_SISTEMA = "Respondes preguntas usando solo los resultados de búsqueda que te da el usuario. " +
    "Si la respuesta no está en ellos, dilo claramente en lugar de suponer. " +
    "Responde en el idioma de la pregunta, de forma breve y directa.";
export class ErrorClaude extends Error {
    tipo;
    estadoHttp;
    detalle;
    cancelada;
    constructor(tipo, mensaje, estadoHttp, detalle, cancelada = false) {
        super(mensaje);
        this.name = "ErrorClaude";
        this.tipo = tipo;
        this.estadoHttp = estadoHttp;
        this.detalle = detalle;
        this.cancelada = cancelada;
    }
}
/**
 * Construye las cabeceras requeridas para llamar a la API de Anthropic desde el navegador.
 */
export function construirCabecerasClaude(claveApi) {
    return {
        "x-api-key": claveApi.trim(),
        "anthropic-version": VERSION_API_ANTHROPIC,
        "content-type": "application/json",
        "anthropic-dangerous-direct-browser-access": "true",
    };
}
/**
 * Convierte un fragmento en un bloque search_result con citas activadas.
 */
export function construirBloqueSearchResult(fragmento) {
    return {
        type: "search_result",
        source: fragmento.source,
        title: fragmento.titulo,
        content: fragmento.bloques.map((parrafo) => ({
            type: "text",
            text: parrafo,
        })),
        citations: { enabled: true },
    };
}
/**
 * Construye el cuerpo JSON de la petición POST /v1/messages.
 */
export function construirCuerpoPeticion(pregunta, fragmentos, modelo = MODELO_POR_DEFECTO) {
    const bloquesBusqueda = fragmentos.map(construirBloqueSearchResult);
    const bloquePregunta = {
        type: "text",
        text: pregunta.trim(),
    };
    return {
        model: modelo,
        max_tokens: MAX_TOKENS_POR_DEFECTO,
        system: INSTRUCCION_SISTEMA,
        messages: [
            {
                role: "user",
                content: [...bloquesBusqueda, bloquePregunta],
            },
        ],
    };
}
function esBloqueTexto(bloque) {
    return bloque.type === "text" && typeof bloque.text === "string";
}
function esCitaSearchResult(cita) {
    if (typeof cita !== "object" || cita === null) {
        return false;
    }
    const c = cita;
    return (c["type"] === "search_result_location" &&
        typeof c["cited_text"] === "string" &&
        typeof c["source"] === "string" &&
        typeof c["title"] === "string");
}
/**
 * Interpreta la respuesta de Claude: ignora bloques no textuales, detecta
 * stop_reason === "refusal", numera cada fuente distinta por (source, cited_text)
 * y coloca las marcas [n] después del texto citado.
 */
export function interpretarRespuestaClaude(respuesta) {
    const stopReason = respuesta.stop_reason ?? null;
    const rechazada = stopReason === "refusal";
    const avisoRechazo = rechazada
        ? "Claude rechazó responder esta consulta por políticas de seguridad (stop_reason: refusal)."
        : null;
    const mapaFuentes = new Map();
    const fuentes = [];
    const segmentos = [];
    let textoConCitas = "";
    const contenido = Array.isArray(respuesta.content) ? respuesta.content : [];
    for (const bloque of contenido) {
        if (!esBloqueTexto(bloque)) {
            continue;
        }
        const numerosBloque = [];
        const vistosEnBloque = new Set();
        if (Array.isArray(bloque.citations)) {
            for (const cita of bloque.citations) {
                if (!esCitaSearchResult(cita)) {
                    continue;
                }
                const clave = `${cita.source}\u0000${cita.cited_text}`;
                let fuente = mapaFuentes.get(clave);
                if (!fuente) {
                    fuente = {
                        numero: fuentes.length + 1,
                        source: cita.source,
                        title: cita.title,
                        citedText: cita.cited_text,
                        searchResultIndex: typeof cita.search_result_index === "number" ? cita.search_result_index : 0,
                        startBlockIndex: typeof cita.start_block_index === "number" ? cita.start_block_index : 0,
                        endBlockIndex: typeof cita.end_block_index === "number" ? cita.end_block_index : 0,
                    };
                    mapaFuentes.set(clave, fuente);
                    fuentes.push(fuente);
                }
                if (!vistosEnBloque.has(fuente.numero)) {
                    vistosEnBloque.add(fuente.numero);
                    numerosBloque.push(fuente.numero);
                }
            }
        }
        segmentos.push({
            texto: bloque.text,
            citas: numerosBloque,
        });
        const marcas = numerosBloque.map((n) => `[${n}]`).join("");
        textoConCitas += `${bloque.text}${marcas}`;
    }
    return {
        textoConCitas,
        segmentos,
        fuentes,
        rechazada,
        avisoRechazo,
        stopReason,
    };
}
async function extraerDetalleErrorHttp(response) {
    try {
        const datos = (await response.json());
        if (datos?.error?.message) {
            return datos.error.message;
        }
    }
    catch {
        // El cuerpo no es JSON válido; usamos solo el código HTTP.
    }
    return "";
}
/**
 * Envía los fragmentos y la pregunta a Anthropic y devuelve la respuesta interpretada.
 */
export async function preguntarAClaude(opciones) {
    const clave = opciones.claveApi.trim();
    const pregunta = opciones.pregunta.trim();
    if (!clave) {
        throw new ErrorClaude("clave_invalida", "Introduce tu clave API de Anthropic antes de preguntar a Claude.");
    }
    if (!pregunta) {
        throw new ErrorClaude("error_solicitud", "Escribe una pregunta antes de enviar.");
    }
    const modelo = opciones.modelo ?? MODELO_POR_DEFECTO;
    const cabeceras = construirCabecerasClaude(clave);
    const cuerpo = construirCuerpoPeticion(pregunta, opciones.fragmentos, modelo);
    const fetchFn = opciones.fetchFn ?? globalThis.fetch;
    let respuestaHttp;
    try {
        respuestaHttp = await fetchFn(URL_API_ANTHROPIC, {
            method: "POST",
            headers: cabeceras,
            body: JSON.stringify(cuerpo),
            signal: opciones.signal,
        });
    }
    catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
            throw new ErrorClaude("error_red", "La consulta fue cancelada.", undefined, undefined, true);
        }
        throw new ErrorClaude("error_red", "No se pudo conectar con api.anthropic.com. Revisa tu conexión de red o bloqueadores del navegador.");
    }
    if (!respuestaHttp.ok) {
        const estado = respuestaHttp.status;
        const detalle = await extraerDetalleErrorHttp(respuestaHttp);
        const detalleLimpio = detalle || undefined;
        const sufijo = detalleLimpio ? ` Detalle: ${detalleLimpio}` : "";
        if (estado === 401) {
            throw new ErrorClaude("clave_invalida", `Clave API inválida o sin permisos (HTTP 401). Verifica tu clave en console.anthropic.com.${sufijo}`, 401, detalleLimpio);
        }
        if (estado === 429) {
            throw new ErrorClaude("limite_tasa", `Límite de peticiones o saldo alcanzado (HTTP 429). Espera unos segundos o revisa tu cuota.${sufijo}`, 429, detalleLimpio);
        }
        if (estado >= 500) {
            throw new ErrorClaude("error_servidor", `Error temporal en los servidores de Anthropic (HTTP ${estado}). Inténtalo de nuevo en unos instantes.${sufijo}`, estado, detalleLimpio);
        }
        throw new ErrorClaude("error_solicitud", `La API de Anthropic rechazó la petición (HTTP ${estado}).${sufijo}`, estado, detalleLimpio);
    }
    let datos;
    try {
        datos = await respuestaHttp.json();
    }
    catch {
        throw new ErrorClaude("respuesta_invalida", "La respuesta de Anthropic no tiene formato JSON válido.");
    }
    if (typeof datos !== "object" ||
        datos === null ||
        !Array.isArray(datos.content)) {
        throw new ErrorClaude("respuesta_invalida", "La respuesta de Anthropic no contiene el campo content esperado.");
    }
    return interpretarRespuestaClaude(datos);
}
