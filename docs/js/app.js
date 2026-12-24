// SPDX-FileCopyrightText: 2026 Genaro Aurelio Antonio Pacheco (Gaap72)
// SPDX-License-Identifier: MIT
// https://github.com/Gaap72/pregunta-docs-web · gaap72-fp-7b53ed7855
/**
 * Interfaz web de pregunta-docs-web.
 * Gestiona documentos en memoria, índice BM25, resaltado de coincidencias,
 * consultas directas a Anthropic y modo demo sin clave API.
 */
import { IndiceBM25 } from "./bm25.js";
import { partirDocumentos } from "./chunking.js";
import { ErrorClaude, MODELO_POR_DEFECTO, preguntarAClaude, } from "./claude.js";
import { DOCUMENTOS_EJEMPLO, EJEMPLOS_DEMO } from "./ejemplos.js";
import { TEXTOS_UI } from "./i18n.js";
import { esPalabraVacia, normalizarTexto, recortarRaiz } from "./tokenize.js";
const MAX_RESULTADOS_BUSQUEDA = 6;
const MAX_FRAGMENTOS_CLAUDE = 5;
const estado = {
    idioma: "es",
    documentos: DOCUMENTOS_EJEMPLO.map((doc) => ({ ...doc })),
    fragmentos: [],
    indice: new IndiceBM25([]),
    claveApiEnMemoria: "",
    modelo: MODELO_POR_DEFECTO,
    ultimaConsultaBusqueda: "",
    resultadosBusqueda: [],
    ultimaRespuesta: null,
    ultimoErrorClaude: null,
    idDemoActivo: null,
    consultando: false,
};
function obtenerElemento(id) {
    const el = document.getElementById(id);
    if (!el) {
        throw new Error(`No se encontró el elemento #${id} en el DOM.`);
    }
    return el;
}
function leerArchivoComoTexto(archivo) {
    return new Promise((resolve, reject) => {
        const lector = new FileReader();
        lector.onload = () => {
            resolve(typeof lector.result === "string" ? lector.result : "");
        };
        lector.onerror = () => {
            reject(new Error(`Error leyendo ${archivo.name}`));
        };
        lector.readAsText(archivo, "UTF-8");
    });
}
function reconstruirIndice() {
    estado.fragmentos = partirDocumentos(estado.documentos);
    estado.indice = new IndiceBM25(estado.fragmentos);
    if (estado.ultimaConsultaBusqueda.trim().length > 0) {
        estado.resultadosBusqueda = estado.indice.buscar(estado.ultimaConsultaBusqueda, MAX_RESULTADOS_BUSQUEDA);
    }
    else {
        estado.resultadosBusqueda = [];
    }
}
/**
 * Construye un DocumentFragment resaltando con <mark> las palabras cuya raíz
 * coincide con los términos encontrados por BM25.
 */
function construirTextoResaltado(texto, raicesCoincidentes) {
    const frag = document.createDocumentFragment();
    if (raicesCoincidentes.length === 0) {
        frag.appendChild(document.createTextNode(texto));
        return frag;
    }
    const conjuntoRaices = new Set(raicesCoincidentes);
    const regexPalabras = /[\p{L}\p{N}]+/gu;
    let ultimoIndice = 0;
    let coincidencia;
    while ((coincidencia = regexPalabras.exec(texto)) !== null) {
        const palabra = coincidencia[0];
        const inicio = coincidencia.index;
        const normalizada = normalizarTexto(palabra);
        const raiz = recortarRaiz(normalizada);
        if (!esPalabraVacia(normalizada) && conjuntoRaices.has(raiz)) {
            if (inicio > ultimoIndice) {
                frag.appendChild(document.createTextNode(texto.slice(ultimoIndice, inicio)));
            }
            const marca = document.createElement("mark");
            marca.textContent = palabra;
            frag.appendChild(marca);
            ultimoIndice = inicio + palabra.length;
        }
    }
    if (ultimoIndice < texto.length) {
        frag.appendChild(document.createTextNode(texto.slice(ultimoIndice)));
    }
    return frag;
}
function mostrarAlerta(contenedor, mensaje, tipo) {
    contenedor.textContent = mensaje;
    contenedor.className = `alerta alerta-${tipo}`;
    contenedor.hidden = false;
}
function limpiarAlerta(contenedor) {
    contenedor.textContent = "";
    contenedor.hidden = true;
}
function renderizarTextosIdioma() {
    const t = TEXTOS_UI[estado.idioma];
    document.documentElement.lang = estado.idioma;
    obtenerElemento("saltar-contenido").textContent = t.saltarContenido;
    obtenerElemento("app-subtitulo").textContent = t.subtitulo;
    obtenerElemento("btn-idioma").textContent = t.botonIdioma;
    obtenerElemento("enlace-python").textContent = t.enlacePython;
    obtenerElemento("titulo-documentos").textContent = t.secDocumentos;
    obtenerElemento("ayuda-documentos").textContent = t.secDocumentosAyuda;
    obtenerElemento("label-subir-archivos").textContent = t.subirArchivosBoton;
    obtenerElemento("input-archivos").setAttribute("aria-label", t.subirArchivosLabel);
    obtenerElemento("summary-pegar").textContent = t.pegarDetalles;
    obtenerElemento("label-pegar-nombre").textContent = t.pegarNombreLabel;
    obtenerElemento("input-pegar-nombre").placeholder = t.pegarNombrePlaceholder;
    obtenerElemento("label-pegar-contenido").textContent = t.pegarContenidoLabel;
    obtenerElemento("input-pegar-contenido").placeholder =
        t.pegarContenidoPlaceholder;
    obtenerElemento("btn-anadir-texto").textContent = t.pegarBoton;
    obtenerElemento("btn-restaurar-ejemplos").textContent = t.restaurarEjemplos;
    obtenerElemento("titulo-busqueda").textContent = t.secBusqueda;
    obtenerElemento("label-busqueda").textContent = t.busquedaLabel;
    obtenerElemento("input-busqueda").placeholder = t.busquedaPlaceholder;
    obtenerElemento("btn-buscar").textContent = t.busquedaBoton;
    obtenerElemento("btn-limpiar-busqueda").textContent = t.busquedaLimpiar;
    obtenerElemento("titulo-claude").textContent = t.secClaude;
    obtenerElemento("label-clave-api").textContent = t.claveLabel;
    obtenerElemento("input-clave-api").placeholder = t.clavePlaceholder;
    const inputClave = obtenerElemento("input-clave-api");
    obtenerElemento("btn-toggle-clave").textContent =
        inputClave.type === "password" ? t.mostrarClave : t.ocultarClave;
    obtenerElemento("btn-borrar-clave").textContent = t.borrarClave;
    obtenerElemento("privacidad-titulo").textContent = t.privacidadTitulo;
    obtenerElemento("privacidad-texto").textContent = t.privacidadTexto;
    obtenerElemento("label-modelo").textContent = t.modeloLabel;
    obtenerElemento("opcion-sonnet").textContent = t.modeloSonnet;
    obtenerElemento("opcion-haiku").textContent = t.modeloHaiku;
    obtenerElemento("label-pregunta").textContent = t.preguntaLabel;
    obtenerElemento("input-pregunta").placeholder = t.preguntaPlaceholder;
    obtenerElemento("btn-preguntar").textContent = estado.consultando
        ? t.consultandoBoton
        : t.preguntarBoton;
    obtenerElemento("demo-titulo").textContent = t.demoTitulo;
    obtenerElemento("demo-descripcion").textContent = t.demoDescripcion;
    obtenerElemento("pie-texto").textContent = t.pieTexto;
}
function renderizarDocumentos() {
    const t = TEXTOS_UI[estado.idioma];
    const resumen = obtenerElemento("resumen-corpus");
    resumen.textContent = t.resumenCorpus(estado.documentos.length, estado.fragmentos.length);
    const lista = obtenerElemento("lista-documentos");
    lista.textContent = "";
    if (estado.documentos.length === 0) {
        const vacio = document.createElement("p");
        vacio.className = "texto-tenue";
        vacio.textContent = t.sinDocumentos;
        lista.appendChild(vacio);
        return;
    }
    for (let i = 0; i < estado.documentos.length; i++) {
        const doc = estado.documentos[i];
        if (!doc)
            continue;
        const fragmentosDelDoc = estado.fragmentos.filter((f) => f.indiceDocumento === i).length;
        const item = document.createElement("li");
        item.className = "item-documento";
        const info = document.createElement("div");
        info.className = "item-documento-info";
        const nombre = document.createElement("span");
        nombre.className = "item-documento-nombre";
        nombre.textContent = doc.titulo ? `${doc.titulo} (${doc.nombre})` : doc.nombre;
        const meta = document.createElement("span");
        meta.className = "item-documento-meta";
        meta.textContent = t.metaDocumento(fragmentosDelDoc, doc.contenido.length);
        info.appendChild(nombre);
        info.appendChild(meta);
        const btnQuitar = document.createElement("button");
        btnQuitar.type = "button";
        btnQuitar.className = "btn btn-secundario btn-pequeno";
        btnQuitar.textContent = t.eliminarDocumento;
        btnQuitar.setAttribute("aria-label", `${t.eliminarDocumento} ${doc.nombre}`);
        btnQuitar.addEventListener("click", () => {
            estado.documentos.splice(i, 1);
            reconstruirIndice();
            renderizarDocumentos();
            renderizarResultadosBusqueda();
        });
        item.appendChild(info);
        item.appendChild(btnQuitar);
        lista.appendChild(item);
    }
}
function renderizarResultadosBusqueda() {
    const t = TEXTOS_UI[estado.idioma];
    const resumen = obtenerElemento("resumen-busqueda");
    const contenedor = obtenerElemento("resultados-busqueda");
    contenedor.textContent = "";
    if (estado.ultimaConsultaBusqueda.trim().length === 0) {
        resumen.textContent = t.busquedaVacia;
        return;
    }
    if (estado.resultadosBusqueda.length === 0) {
        resumen.textContent = t.busquedaSinResultados;
        return;
    }
    resumen.textContent = t.busquedaResumen(estado.resultadosBusqueda.length);
    for (const resultado of estado.resultadosBusqueda) {
        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-fragmento";
        const cabecera = document.createElement("header");
        cabecera.className = "tarjeta-fragmento-cabecera";
        const titulo = document.createElement("h3");
        titulo.className = "tarjeta-fragmento-titulo";
        titulo.textContent = resultado.fragmento.titulo;
        const insignia = document.createElement("span");
        insignia.className = "insignia-puntuacion";
        insignia.textContent = `${t.puntuacionLabel} ${resultado.puntuacion.toFixed(2)}`;
        cabecera.appendChild(titulo);
        cabecera.appendChild(insignia);
        const fuente = document.createElement("p");
        fuente.className = "tarjeta-fragmento-source";
        fuente.textContent = resultado.fragmento.source;
        const cuerpo = document.createElement("div");
        cuerpo.className = "tarjeta-fragmento-bloques";
        for (const bloque of resultado.fragmento.bloques) {
            const parrafo = document.createElement("p");
            parrafo.appendChild(construirTextoResaltado(bloque, resultado.terminosCoincidentes));
            cuerpo.appendChild(parrafo);
        }
        tarjeta.appendChild(cabecera);
        tarjeta.appendChild(fuente);
        tarjeta.appendChild(cuerpo);
        contenedor.appendChild(tarjeta);
    }
}
function renderizarBotonesDemo() {
    const contenedor = obtenerElemento("lista-demo");
    contenedor.textContent = "";
    for (const ejemplo of EJEMPLOS_DEMO) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className =
            estado.idDemoActivo === ejemplo.id
                ? "btn-demo btn-demo-activo"
                : "btn-demo";
        btn.textContent = estado.idioma === "es" ? ejemplo.preguntaEs : ejemplo.preguntaEn;
        btn.addEventListener("click", () => activarEjemploDemo(ejemplo));
        contenedor.appendChild(btn);
    }
}
function resaltarFuente(numero) {
    const todas = document.querySelectorAll(".item-fuente");
    todas.forEach((el) => el.classList.remove("item-fuente-resaltada"));
    const objetivo = document.getElementById(`fuente-citada-${numero}`);
    if (objetivo) {
        objetivo.classList.add("item-fuente-resaltada");
        objetivo.scrollIntoView({ behavior: "smooth", block: "nearest" });
        objetivo.focus();
    }
}
function renderizarRespuesta() {
    const t = TEXTOS_UI[estado.idioma];
    const contenedor = obtenerElemento("panel-respuesta");
    contenedor.textContent = "";
    if (!estado.ultimaRespuesta) {
        contenedor.hidden = true;
        return;
    }
    const resp = estado.ultimaRespuesta;
    contenedor.hidden = false;
    if (resp.esDemo) {
        const etiquetaDemo = document.createElement("p");
        etiquetaDemo.className = "insignia-demo";
        etiquetaDemo.textContent = t.demoEtiqueta;
        contenedor.appendChild(etiquetaDemo);
    }
    if (resp.rechazada) {
        const aviso = document.createElement("div");
        aviso.className = "alerta alerta-aviso";
        aviso.setAttribute("role", "status");
        aviso.textContent = t.avisoRechazo;
        contenedor.appendChild(aviso);
    }
    if (resp.stopReason === "max_tokens") {
        const avisoCortada = document.createElement("div");
        avisoCortada.className = "alerta alerta-aviso";
        avisoCortada.setAttribute("role", "status");
        avisoCortada.textContent = t.avisoRespuestaCortada;
        contenedor.appendChild(avisoCortada);
    }
    const textoRespuesta = document.createElement("div");
    textoRespuesta.className = "respuesta-texto";
    for (const segmento of resp.segmentos) {
        if (segmento.texto.length > 0) {
            textoRespuesta.appendChild(document.createTextNode(segmento.texto));
        }
        for (const numCita of segmento.citas) {
            const botonCita = document.createElement("button");
            botonCita.type = "button";
            botonCita.className = "marca-cita";
            botonCita.textContent = `[${numCita}]`;
            botonCita.setAttribute("aria-label", `${t.fuentesTitulo} ${numCita}`);
            botonCita.addEventListener("click", () => resaltarFuente(numCita));
            textoRespuesta.appendChild(botonCita);
        }
    }
    contenedor.appendChild(textoRespuesta);
    const encabezadoFuentes = document.createElement("h3");
    encabezadoFuentes.className = "fuentes-titulo";
    encabezadoFuentes.textContent = t.fuentesTitulo;
    contenedor.appendChild(encabezadoFuentes);
    if (resp.fuentes.length === 0) {
        const sinCitas = document.createElement("p");
        sinCitas.className = "texto-tenue";
        sinCitas.textContent = t.sinCitasTexto;
        contenedor.appendChild(sinCitas);
        return;
    }
    const listaFuentes = document.createElement("ol");
    listaFuentes.className = "lista-fuentes";
    for (const fuente of resp.fuentes) {
        const li = document.createElement("li");
        li.id = `fuente-citada-${fuente.numero}`;
        li.className = "item-fuente";
        li.tabIndex = -1;
        const cabecera = document.createElement("div");
        cabecera.className = "item-fuente-cabecera";
        const num = document.createElement("span");
        num.className = "item-fuente-numero";
        num.textContent = `[${fuente.numero}]`;
        const titulo = document.createElement("strong");
        titulo.textContent = fuente.title;
        const source = document.createElement("code");
        source.className = "item-fuente-source";
        source.textContent = fuente.source;
        cabecera.appendChild(num);
        cabecera.appendChild(titulo);
        cabecera.appendChild(source);
        const cita = document.createElement("blockquote");
        cita.className = "item-fuente-cita";
        cita.textContent = fuente.citedText;
        li.appendChild(cabecera);
        li.appendChild(cita);
        listaFuentes.appendChild(li);
    }
    contenedor.appendChild(listaFuentes);
}
function activarEjemploDemo(ejemplo) {
    const alertaClaude = obtenerElemento("alerta-claude");
    estado.ultimoErrorClaude = null;
    limpiarAlerta(alertaClaude);
    const pregunta = estado.idioma === "es" ? ejemplo.preguntaEs : ejemplo.preguntaEn;
    obtenerElemento("input-pregunta").value = pregunta;
    // Ejecutamos también la búsqueda BM25 local para mostrar los fragmentos reales.
    obtenerElemento("input-busqueda").value = ejemplo.consultaBusqueda;
    estado.ultimaConsultaBusqueda = ejemplo.consultaBusqueda;
    estado.resultadosBusqueda = estado.indice.buscar(ejemplo.consultaBusqueda, MAX_RESULTADOS_BUSQUEDA);
    renderizarResultadosBusqueda();
    estado.idDemoActivo = ejemplo.id;
    estado.ultimaRespuesta =
        estado.idioma === "es" ? ejemplo.respuestaEs : ejemplo.respuestaEn;
    renderizarBotonesDemo();
    renderizarRespuesta();
}
function formatearErrorClaudeUI(error) {
    const t = TEXTOS_UI[estado.idioma];
    if (error === "inesperado") {
        return t.errorInesperadoClaude;
    }
    return t.errorClaude(error.tipo, error.estadoHttp, error.detalle, error.cancelada);
}
async function manejarConsultaClaude(evento) {
    evento.preventDefault();
    const t = TEXTOS_UI[estado.idioma];
    const alertaClaude = obtenerElemento("alerta-claude");
    estado.ultimoErrorClaude = null;
    limpiarAlerta(alertaClaude);
    const pregunta = obtenerElemento("input-pregunta").value.trim();
    if (!pregunta) {
        mostrarAlerta(alertaClaude, t.preguntaPlaceholder, "aviso");
        return;
    }
    if (!estado.claveApiEnMemoria.trim()) {
        mostrarAlerta(alertaClaude, t.sinClaveAviso, "aviso");
        return;
    }
    const resultados = estado.indice.buscar(pregunta, MAX_FRAGMENTOS_CLAUDE);
    estado.ultimaConsultaBusqueda = pregunta;
    estado.resultadosBusqueda = resultados;
    obtenerElemento("input-busqueda").value = pregunta;
    renderizarResultadosBusqueda();
    if (resultados.length === 0) {
        mostrarAlerta(alertaClaude, t.sinFragmentosAviso, "aviso");
        return;
    }
    const boton = obtenerElemento("btn-preguntar");
    estado.consultando = true;
    estado.idDemoActivo = null;
    boton.disabled = true;
    boton.textContent = t.consultandoBoton;
    renderizarBotonesDemo();
    try {
        const respuesta = await preguntarAClaude({
            pregunta,
            fragmentos: resultados.map((r) => r.fragmento),
            claveApi: estado.claveApiEnMemoria,
            modelo: estado.modelo,
        });
        estado.ultimaRespuesta = respuesta;
        renderizarRespuesta();
    }
    catch (error) {
        const errorRegistrado = error instanceof ErrorClaude ? error : "inesperado";
        estado.ultimoErrorClaude = errorRegistrado;
        mostrarAlerta(alertaClaude, formatearErrorClaudeUI(errorRegistrado), "error");
    }
    finally {
        estado.consultando = false;
        boton.disabled = false;
        boton.textContent = TEXTOS_UI[estado.idioma].preguntarBoton;
    }
}
function inicializar() {
    reconstruirIndice();
    renderizarTextosIdioma();
    renderizarDocumentos();
    renderizarResultadosBusqueda();
    renderizarBotonesDemo();
    // Interruptor de idioma ES / EN.
    obtenerElemento("btn-idioma").addEventListener("click", () => {
        estado.idioma = estado.idioma === "es" ? "en" : "es";
        if (estado.idDemoActivo) {
            const ejemplo = EJEMPLOS_DEMO.find((e) => e.id === estado.idDemoActivo);
            if (ejemplo) {
                estado.ultimaRespuesta =
                    estado.idioma === "es" ? ejemplo.respuestaEs : ejemplo.respuestaEn;
                obtenerElemento("input-pregunta").value =
                    estado.idioma === "es" ? ejemplo.preguntaEs : ejemplo.preguntaEn;
            }
        }
        renderizarTextosIdioma();
        renderizarDocumentos();
        renderizarResultadosBusqueda();
        renderizarBotonesDemo();
        renderizarRespuesta();
        if (estado.ultimoErrorClaude) {
            mostrarAlerta(obtenerElemento("alerta-claude"), formatearErrorClaudeUI(estado.ultimoErrorClaude), "error");
        }
    });
    // Carga de archivos .md / .txt mediante FileReader.
    const inputArchivos = obtenerElemento("input-archivos");
    const alertaDocs = obtenerElemento("alerta-documentos");
    inputArchivos.addEventListener("change", async () => {
        limpiarAlerta(alertaDocs);
        const archivos = inputArchivos.files;
        if (!archivos || archivos.length === 0) {
            return;
        }
        for (const archivo of Array.from(archivos)) {
            try {
                const contenido = await leerArchivoComoTexto(archivo);
                if (contenido.trim().length > 0) {
                    estado.documentos.push({
                        nombre: archivo.name,
                        contenido,
                    });
                }
            }
            catch {
                mostrarAlerta(alertaDocs, TEXTOS_UI[estado.idioma].errorLeerArchivo(archivo.name), "error");
            }
        }
        inputArchivos.value = "";
        reconstruirIndice();
        renderizarDocumentos();
        renderizarResultadosBusqueda();
    });
    // Pegar texto manualmente.
    obtenerElemento("form-pegar").addEventListener("submit", (evento) => {
        evento.preventDefault();
        limpiarAlerta(alertaDocs);
        const inputNombre = obtenerElemento("input-pegar-nombre");
        const inputContenido = obtenerElemento("input-pegar-contenido");
        const contenido = inputContenido.value.trim();
        if (!contenido) {
            mostrarAlerta(alertaDocs, TEXTOS_UI[estado.idioma].errorPegarVacio, "aviso");
            return;
        }
        const nombre = inputNombre.value.trim() || `nota-${estado.documentos.length + 1}.md`;
        estado.documentos.push({ nombre, contenido });
        inputNombre.value = "";
        inputContenido.value = "";
        reconstruirIndice();
        renderizarDocumentos();
        renderizarResultadosBusqueda();
    });
    // Restaurar documentos de ejemplo.
    obtenerElemento("btn-restaurar-ejemplos").addEventListener("click", () => {
        limpiarAlerta(alertaDocs);
        estado.documentos = DOCUMENTOS_EJEMPLO.map((doc) => ({ ...doc }));
        reconstruirIndice();
        renderizarDocumentos();
        renderizarResultadosBusqueda();
    });
    // Búsqueda BM25.
    obtenerElemento("form-busqueda").addEventListener("submit", (evento) => {
        evento.preventDefault();
        const consulta = obtenerElemento("input-busqueda").value;
        estado.ultimaConsultaBusqueda = consulta;
        estado.resultadosBusqueda = estado.indice.buscar(consulta, MAX_RESULTADOS_BUSQUEDA);
        renderizarResultadosBusqueda();
    });
    obtenerElemento("btn-limpiar-busqueda").addEventListener("click", () => {
        obtenerElemento("input-busqueda").value = "";
        estado.ultimaConsultaBusqueda = "";
        estado.resultadosBusqueda = [];
        renderizarResultadosBusqueda();
    });
    // Gestión de clave API solo en memoria.
    const inputClave = obtenerElemento("input-clave-api");
    inputClave.addEventListener("input", () => {
        estado.claveApiEnMemoria = inputClave.value;
        const panelDemo = obtenerElemento("caja-demo");
        panelDemo.classList.toggle("caja-demo-secundaria", estado.claveApiEnMemoria.trim().length > 0);
    });
    obtenerElemento("btn-toggle-clave").addEventListener("click", () => {
        const t = TEXTOS_UI[estado.idioma];
        const esPassword = inputClave.type === "password";
        inputClave.type = esPassword ? "text" : "password";
        obtenerElemento("btn-toggle-clave").textContent = esPassword
            ? t.ocultarClave
            : t.mostrarClave;
    });
    obtenerElemento("btn-borrar-clave").addEventListener("click", () => {
        estado.claveApiEnMemoria = "";
        inputClave.value = "";
        obtenerElemento("caja-demo").classList.remove("caja-demo-secundaria");
    });
    // Selector de modelo.
    const selectModelo = obtenerElemento("select-modelo");
    selectModelo.addEventListener("change", () => {
        const valor = selectModelo.value;
        if (valor === "claude-sonnet-5-6" || valor === "claude-haiku-5-5") {
            estado.modelo = valor;
        }
    });
    // Envío de pregunta a Claude.
    obtenerElemento("form-claude").addEventListener("submit", manejarConsultaClaude);
}
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", inicializar);
}
else {
    inicializar();
}
// Crédito de autoría en la consola.
console.info('pregunta-docs-web · © 2026 Gaap72 · https://github.com/Gaap72/pregunta-docs-web · gaap72-fp-7b53ed7855');
