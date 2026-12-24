// SPDX-FileCopyrightText: 2026 Genaro Aurelio Antonio Pacheco (Gaap72)
// SPDX-License-Identifier: MIT
// https://github.com/Gaap72/pregunta-docs-web · gaap72-fp-7b53ed7855
/**
 * Partición de documentos Markdown y texto plano en fragmentos citables.
 * Respeta bloques de código cercados (``` o ~~~), conserva todo el texto de
 * párrafos largos y genera identificadores source únicos y estables.
 */
import { normalizarTexto } from "./tokenize.js";
export const MAX_CARACTERES_FRAGMENTO = 1500;
const REGEX_ENCABEZADO = /^#{1,6}\s+(.+?)(?:\s+#+)?\s*$/;
const REGEX_APERTURA_CERCA = /^\s{0,3}(`{3,}|~{3,})/;
/**
 * Convierte un nombre de sección en un ancla segura para URLs y citas.
 */
export function crearAncla(texto) {
    const limpio = normalizarTexto(texto)
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return limpio || "inicio";
}
function obtenerTituloDocumento(documento) {
    if (documento.titulo && documento.titulo.trim().length > 0) {
        return documento.titulo.trim();
    }
    const sinRuta = documento.nombre.split(/[\\/]/).pop() ?? documento.nombre;
    const sinExtension = sinRuta.replace(/\.(md|markdown|txt)$/i, "");
    return sinExtension.trim() || documento.nombre;
}
function detectarAperturaCerca(linea) {
    const coincidencia = linea.match(REGEX_APERTURA_CERCA);
    if (!coincidencia || !coincidencia[1]) {
        return null;
    }
    const marca = coincidencia[1];
    const caracter = marca[0];
    // En CommonMark, una cerca de backticks no puede tener otros backticks en la cadena de información.
    if (caracter === "`") {
        const resto = linea.slice(linea.indexOf(marca) + marca.length);
        if (resto.includes("`")) {
            return null;
        }
    }
    return { caracter, longitud: marca.length };
}
function esCierreCerca(linea, cerca) {
    const recortada = linea.trim();
    if (recortada.length < cerca.longitud) {
        return false;
    }
    for (let i = 0; i < recortada.length; i++) {
        if (recortada[i] !== cerca.caracter) {
            return false;
        }
    }
    return true;
}
/**
 * Divide un texto en secciones según encabezados Markdown fuera de bloques de código.
 */
function dividirEnSecciones(contenido) {
    const lineas = contenido.replace(/\r\n?/g, "\n").split("\n");
    const secciones = [];
    let actual = { titulo: "", lineas: [] };
    let cercaActiva = null;
    for (const linea of lineas) {
        if (cercaActiva) {
            actual.lineas.push(linea);
            if (esCierreCerca(linea, cercaActiva)) {
                cercaActiva = null;
            }
            continue;
        }
        const nuevaCerca = detectarAperturaCerca(linea);
        if (nuevaCerca) {
            cercaActiva = nuevaCerca;
            actual.lineas.push(linea);
            continue;
        }
        const encabezado = linea.match(REGEX_ENCABEZADO);
        const tituloEncabezado = encabezado?.[1]?.trim() ?? "";
        if (tituloEncabezado.length > 0) {
            if (actual.lineas.some((l) => l.trim().length > 0)) {
                secciones.push(actual);
            }
            actual = { titulo: tituloEncabezado, lineas: [] };
            continue;
        }
        actual.lineas.push(linea);
    }
    if (actual.lineas.some((l) => l.trim().length > 0)) {
        secciones.push(actual);
    }
    return secciones;
}
/**
 * Extrae párrafos y bloques de código cercados dentro de una sección.
 */
function extraerBloques(lineas) {
    const bloques = [];
    let acumulador = [];
    let cercaActiva = null;
    const volcarAcumulador = () => {
        const texto = acumulador.join("\n").trim();
        if (texto.length > 0) {
            bloques.push(texto);
        }
        acumulador = [];
    };
    for (const linea of lineas) {
        if (cercaActiva) {
            acumulador.push(linea);
            if (esCierreCerca(linea, cercaActiva)) {
                cercaActiva = null;
                volcarAcumulador();
            }
            continue;
        }
        const nuevaCerca = detectarAperturaCerca(linea);
        if (nuevaCerca) {
            volcarAcumulador();
            cercaActiva = nuevaCerca;
            acumulador.push(linea);
            continue;
        }
        if (linea.trim().length === 0) {
            volcarAcumulador();
            continue;
        }
        acumulador.push(linea);
    }
    volcarAcumulador();
    return bloques;
}
/**
 * Parte una línea larga por oraciones, palabras o trozos fijos sin perder texto.
 */
function partirLineaLarga(linea, maxCaracteres) {
    if (linea.length <= maxCaracteres) {
        return [linea];
    }
    const partes = [];
    let inicio = 0;
    while (inicio < linea.length) {
        const restante = linea.length - inicio;
        if (restante <= maxCaracteres) {
            const trozoFinal = linea.slice(inicio).trim();
            if (trozoFinal.length > 0) {
                partes.push(trozoFinal);
            }
            break;
        }
        const limite = inicio + maxCaracteres;
        const ventana = linea.slice(inicio, limite);
        // Preferimos cortar al final de una oración si está en la segunda mitad de la ventana.
        let puntoCorte = -1;
        const umbralOracion = Math.floor(maxCaracteres * 0.5);
        for (let i = ventana.length - 1; i >= umbralOracion; i--) {
            const ch = ventana[i];
            const siguiente = linea[inicio + i + 1];
            if ((ch === "." || ch === "!" || ch === "?") && (siguiente === " " || siguiente === "\t")) {
                puntoCorte = inicio + i + 1;
                break;
            }
        }
        // Si no hay cierre de oración adecuado, buscamos el último espacio.
        if (puntoCorte === -1) {
            const ultimoEspacio = ventana.lastIndexOf(" ");
            if (ultimoEspacio > 0) {
                puntoCorte = inicio + ultimoEspacio;
            }
        }
        // Si es una cadena continua sin espacios (p. ej. URL o token largo), corte exacto.
        if (puntoCorte === -1 || puntoCorte <= inicio) {
            puntoCorte = limite;
        }
        const trozo = linea.slice(inicio, puntoCorte).trim();
        if (trozo.length > 0) {
            partes.push(trozo);
        }
        inicio = puntoCorte;
        while (inicio < linea.length && (linea[inicio] === " " || linea[inicio] === "\t")) {
            inicio++;
        }
    }
    return partes;
}
/**
 * Divide un bloque que supera maxCaracteres en sub-bloques sin perder contenido.
 */
export function partirBloqueLargo(bloque, maxCaracteres) {
    if (bloque.length <= maxCaracteres) {
        return [bloque];
    }
    const lineas = bloque.split("\n");
    const unidades = [];
    for (const linea of lineas) {
        if (linea.length <= maxCaracteres) {
            unidades.push(linea);
        }
        else {
            unidades.push(...partirLineaLarga(linea, maxCaracteres));
        }
    }
    const resultado = [];
    let actual = "";
    for (const unidad of unidades) {
        if (actual.length === 0) {
            actual = unidad;
        }
        else if (actual.length + 1 + unidad.length <= maxCaracteres) {
            actual = `${actual}\n${unidad}`;
        }
        else {
            resultado.push(actual);
            actual = unidad;
        }
    }
    if (actual.length > 0) {
        resultado.push(actual);
    }
    return resultado;
}
function asignarSourceUnico(baseSource, contadores, asignados) {
    let indice = contadores.get(baseSource) ?? 0;
    while (true) {
        indice += 1;
        const candidato = indice === 1 ? baseSource : `${baseSource}-${indice}`;
        if (!asignados.has(candidato)) {
            contadores.set(baseSource, indice);
            asignados.add(candidato);
            return candidato;
        }
    }
}
function partirDocumentoConRegistro(documento, indiceDocumento, maxCaracteres, contadores, asignados) {
    const archivo = documento.nombre.trim() || "documento.md";
    const tituloDoc = obtenerTituloDocumento(documento);
    const secciones = dividirEnSecciones(documento.contenido);
    const fragmentos = [];
    for (const seccion of secciones) {
        const bloquesBrutos = extraerBloques(seccion.lineas);
        if (bloquesBrutos.length === 0) {
            continue;
        }
        const bloquesAjustados = [];
        for (const bloque of bloquesBrutos) {
            bloquesAjustados.push(...partirBloqueLargo(bloque, maxCaracteres));
        }
        const baseSource = `${archivo}#${crearAncla(seccion.titulo)}`;
        const tituloFragmento = seccion.titulo
            ? `${tituloDoc} › ${seccion.titulo}`
            : tituloDoc;
        let grupo = [];
        let longitudActual = 0;
        const emitirGrupo = () => {
            if (grupo.length === 0) {
                return;
            }
            const source = asignarSourceUnico(baseSource, contadores, asignados);
            fragmentos.push({
                source,
                titulo: tituloFragmento,
                archivo,
                indiceDocumento,
                seccion: seccion.titulo,
                bloques: grupo,
                textoCompleto: grupo.join("\n\n"),
            });
            grupo = [];
            longitudActual = 0;
        };
        for (const bloque of bloquesAjustados) {
            const separador = grupo.length > 0 ? 2 : 0;
            if (grupo.length > 0 && longitudActual + separador + bloque.length > maxCaracteres) {
                emitirGrupo();
            }
            grupo.push(bloque);
            longitudActual += (grupo.length > 1 ? 2 : 0) + bloque.length;
        }
        emitirGrupo();
    }
    return fragmentos;
}
/**
 * Parte un único documento en fragmentos citables.
 */
export function partirDocumento(documento, opciones = {}) {
    const maxCaracteres = Math.max(100, opciones.maxCaracteres ?? MAX_CARACTERES_FRAGMENTO);
    return partirDocumentoConRegistro(documento, 0, maxCaracteres, new Map(), new Set());
}
/**
 * Parte una lista de documentos garantizando sources únicos en todo el conjunto.
 */
export function partirDocumentos(documentos, opciones = {}) {
    const maxCaracteres = Math.max(100, opciones.maxCaracteres ?? MAX_CARACTERES_FRAGMENTO);
    const contadores = new Map();
    const asignados = new Set();
    const todos = [];
    for (let i = 0; i < documentos.length; i++) {
        const documento = documentos[i];
        if (!documento)
            continue;
        todos.push(...partirDocumentoConRegistro(documento, i, maxCaracteres, contadores, asignados));
    }
    return todos;
}
