// SPDX-FileCopyrightText: 2026 Genaro Aurelio Antonio Pacheco (Gaap72)
// SPDX-License-Identifier: MIT
// https://github.com/Gaap72/pregunta-docs-web · gaap72-fp-7b53ed7855
/**
 * Documentos de ejemplo neutros y respuestas grabadas para el modo demo
 * (sin clave API ni llamadas de red).
 */
export const DOCUMENTOS_EJEMPLO = [
    {
        nombre: "guia-pregunta-docs.md",
        titulo: "Guía de pregunta-docs-web",
        contenido: `# Guía de pregunta-docs-web

## Cómo se dividen los documentos

La herramienta parte cada documento Markdown o de texto plano en fragmentos siguiendo sus encabezados (#, ##, ###). Cada fragmento tiene un límite aproximado de 1500 caracteres para mantener el contexto enfocado y facilitar citas precisas.

Si un párrafo supera el límite de caracteres, se divide en varios bloques sin perder texto. Además, los símbolos # que aparecen dentro de bloques de código cercados con tres comillas invertidas no se interpretan como encabezados.

Cada fragmento recibe un identificador único y estable con el formato archivo#ancla. Cuando una sección se repite o necesita más de un fragmento, se añade automáticamente el sufijo -2, -3 y así sucesivamente.

## Búsqueda local con BM25

Antes de consultar al modelo, el buscador ejecuta un índice BM25 propio (con k1=1.5 y b=0.75) completamente en el navegador. El texto se pasa a minúsculas sin acentos, se eliminan palabras vacías frecuentes en español e inglés y cada término se recorta a sus primeros 6 caracteres como raíz sencilla.

Este enfoque permite encontrar coincidencias aunque cambien tildes o terminaciones gramaticales, sin enviar toda tu biblioteca de documentos a ningún servidor externo.

## Privacidad de la clave API

Tu clave de Anthropic se guarda únicamente en la memoria de la pestaña mientras la página permanece abierta. Nunca se escribe en localStorage, nunca se añade a la URL y solo se envía directamente a api.anthropic.com cuando pulsas "Preguntar a Claude".

Para mayor tranquilidad, conviene crear una clave exclusiva con límite mensual de gasto desde la consola de Anthropic y borrarla de la página al terminar la sesión.
`,
    },
    {
        nombre: "manual-cafetera-brisa.md",
        titulo: "Manual Cafetera Brisa Pro 300",
        contenido: `# Manual de usuario: Cafetera Espresso Brisa Pro 300

## Puesta en marcha y temperatura

Llena el depósito extraíble con agua fría filtrada hasta la marca MAX (1.8 litros). Enciende el interruptor lateral y espera 45 segundos hasta que el indicador térmico quede fijo en color verde.

La caldera PID mantiene la extracción de espresso a 93 °C de fábrica. Puedes ajustarla entre 88 °C y 96 °C manteniendo pulsado el botón de vapor durante 3 segundos al encender el equipo.

\`\`\`ini
# Perfil térmico recomendado para tueste medio
# Este comentario con # permanece dentro del bloque de código
temperatura_c = 93
preinfusion_seg = 6
presion_bar = 9
\`\`\`

## Mantenimiento y descalcificación

Realiza un ciclo de descalcificación cada 200 tazas o cada 2 meses, lo que ocurra primero. El indicador naranja parpadeará tres veces al encender la cafetera cuando sea momento de ejecutarlo.

Disuelve 50 ml de descalcificador líquido apto para cafeteras en 1 litro de agua dentro del depósito. Coloca un recipiente de al menos 1.2 litros bajo el grupo y mantén pulsados los botones de 1 taza y 2 tazas al mismo tiempo durante 5 segundos para iniciar el ciclo automático de 12 minutos.

Al finalizar, enjuaga el depósito y ejecuta dos ciclos completos solo con agua limpia antes de volver a preparar café.

## Garantía y soporte

La Cafetera Brisa Pro 300 cuenta con una garantía limitada de 2 años frente a defectos de fabricación en caldera, bomba y electrónica. Las juntas de silicona y filtros metálicos se consideran piezas de desgaste habitual con cobertura de 6 meses.
`,
    },
    {
        nombre: "preguntas-frecuentes-nube.md",
        titulo: "Preguntas frecuentes de NubeDocs",
        contenido: `# Preguntas frecuentes de NubeDocs

## Planes y límites de almacenamiento

El plan Gratuito incluye hasta 500 MB de almacenamiento, 3 espacios de trabajo y un historial de versiones de 14 días. Es suficiente para documentación personal o equipos pequeños que están evaluando la plataforma.

El plan Equipo ofrece 50 GB por miembro, espacios ilimitados, historial de versiones de 1 año y permisos por carpeta. Los archivos individuales pueden pesar hasta 100 MB en el plan Gratuito y hasta 1 GB en el plan Equipo.

## Exportación y portabilidad

Puedes exportar todo tu espacio de trabajo en cualquier momento desde Configuración > Exportar datos. El sistema genera un archivo ZIP con tus notas en Markdown estándar y los adjuntos originales, sin formatos propietarios.

Las exportaciones completas están disponibles en todos los planes, incluido el plan Gratuito, con un límite de una descarga completa cada 24 horas para evitar sobrecarga del servicio.

## Facturación y cancelación

La suscripción se puede cancelar en cualquier momento sin penalizaciones desde el panel de facturación. Al cancelar, mantienes el acceso completo hasta el final del periodo ya pagado y luego tu cuenta pasa automáticamente al plan Gratuito sin borrar tus archivos existentes.
`,
    },
];
export const EJEMPLOS_DEMO = [
    {
        id: "descalcificacion",
        preguntaEs: "¿Cada cuánto debo descalcificar la Cafetera Brisa Pro 300 y cómo inicio el ciclo?",
        preguntaEn: "How often should I descale the Brisa Pro 300 coffee maker and how do I start the cycle?",
        consultaBusqueda: "descalcificacion cafetera ciclo botones",
        respuestaEs: {
            textoConCitas: "Debes descalcificar la Cafetera Brisa Pro 300 cada 200 tazas o cada 2 meses, lo que ocurra primero[1]. Para iniciar el ciclo automático de 12 minutos, disuelve 50 ml de descalcificador en 1 litro de agua, coloca un recipiente de al menos 1.2 litros bajo el grupo y mantén pulsados los botones de 1 taza y 2 tazas a la vez durante 5 segundos[2]. Al terminar, enjuaga el depósito y haz dos ciclos completos solo con agua limpia[3].",
            segmentos: [
                {
                    texto: "Debes descalcificar la Cafetera Brisa Pro 300 cada 200 tazas o cada 2 meses, lo que ocurra primero",
                    citas: [1],
                },
                {
                    texto: ". Para iniciar el ciclo automático de 12 minutos, disuelve 50 ml de descalcificador en 1 litro de agua, coloca un recipiente de al menos 1.2 litros bajo el grupo y mantén pulsados los botones de 1 taza y 2 tazas a la vez durante 5 segundos",
                    citas: [2],
                },
                {
                    texto: ". Al terminar, enjuaga el depósito y haz dos ciclos completos solo con agua limpia",
                    citas: [3],
                },
                {
                    texto: ".",
                    citas: [],
                },
            ],
            fuentes: [
                {
                    numero: 1,
                    source: "manual-cafetera-brisa.md#mantenimiento-y-descalcificacion",
                    title: "Manual Cafetera Brisa Pro 300 › Mantenimiento y descalcificación",
                    citedText: "Realiza un ciclo de descalcificación cada 200 tazas o cada 2 meses, lo que ocurra primero. El indicador naranja parpadeará tres veces al encender la cafetera cuando sea momento de ejecutarlo.",
                    searchResultIndex: 0,
                    startBlockIndex: 0,
                    endBlockIndex: 1,
                },
                {
                    numero: 2,
                    source: "manual-cafetera-brisa.md#mantenimiento-y-descalcificacion",
                    title: "Manual Cafetera Brisa Pro 300 › Mantenimiento y descalcificación",
                    citedText: "Disuelve 50 ml de descalcificador líquido apto para cafeteras en 1 litro de agua dentro del depósito. Coloca un recipiente de al menos 1.2 litros bajo el grupo y mantén pulsados los botones de 1 taza y 2 tazas al mismo tiempo durante 5 segundos para iniciar el ciclo automático de 12 minutos.",
                    searchResultIndex: 0,
                    startBlockIndex: 1,
                    endBlockIndex: 2,
                },
                {
                    numero: 3,
                    source: "manual-cafetera-brisa.md#mantenimiento-y-descalcificacion",
                    title: "Manual Cafetera Brisa Pro 300 › Mantenimiento y descalcificación",
                    citedText: "Al finalizar, enjuaga el depósito y ejecuta dos ciclos completos solo con agua limpia antes de volver a preparar café.",
                    searchResultIndex: 0,
                    startBlockIndex: 2,
                    endBlockIndex: 3,
                },
            ],
            rechazada: false,
            avisoRechazo: null,
            stopReason: "end_turn",
            esDemo: true,
        },
        respuestaEn: {
            textoConCitas: "You should descale the Brisa Pro 300 every 200 cups or every 2 months, whichever comes first[1]. To start the 12-minute automatic cycle, dissolve 50 ml of liquid descaler in 1 liter of water, place a container of at least 1.2 liters under the group head, and hold the 1-cup and 2-cup buttons together for 5 seconds[2]. Afterwards, rinse the tank and run two full cycles with clean water only[3].",
            segmentos: [
                {
                    texto: "You should descale the Brisa Pro 300 every 200 cups or every 2 months, whichever comes first",
                    citas: [1],
                },
                {
                    texto: ". To start the 12-minute automatic cycle, dissolve 50 ml of liquid descaler in 1 liter of water, place a container of at least 1.2 liters under the group head, and hold the 1-cup and 2-cup buttons together for 5 seconds",
                    citas: [2],
                },
                {
                    texto: ". Afterwards, rinse the tank and run two full cycles with clean water only",
                    citas: [3],
                },
                {
                    texto: ".",
                    citas: [],
                },
            ],
            fuentes: [
                {
                    numero: 1,
                    source: "manual-cafetera-brisa.md#mantenimiento-y-descalcificacion",
                    title: "Manual Cafetera Brisa Pro 300 › Mantenimiento y descalcificación",
                    citedText: "Realiza un ciclo de descalcificación cada 200 tazas o cada 2 meses, lo que ocurra primero. El indicador naranja parpadeará tres veces al encender la cafetera cuando sea momento de ejecutarlo.",
                    searchResultIndex: 0,
                    startBlockIndex: 0,
                    endBlockIndex: 1,
                },
                {
                    numero: 2,
                    source: "manual-cafetera-brisa.md#mantenimiento-y-descalcificacion",
                    title: "Manual Cafetera Brisa Pro 300 › Mantenimiento y descalcificación",
                    citedText: "Disuelve 50 ml de descalcificador líquido apto para cafeteras en 1 litro de agua dentro del depósito. Coloca un recipiente de al menos 1.2 litros bajo el grupo y mantén pulsados los botones de 1 taza y 2 tazas al mismo tiempo durante 5 segundos para iniciar el ciclo automático de 12 minutos.",
                    searchResultIndex: 0,
                    startBlockIndex: 1,
                    endBlockIndex: 2,
                },
                {
                    numero: 3,
                    source: "manual-cafetera-brisa.md#mantenimiento-y-descalcificacion",
                    title: "Manual Cafetera Brisa Pro 300 › Mantenimiento y descalcificación",
                    citedText: "Al finalizar, enjuaga el depósito y ejecuta dos ciclos completos solo con agua limpia antes de volver a preparar café.",
                    searchResultIndex: 0,
                    startBlockIndex: 2,
                    endBlockIndex: 3,
                },
            ],
            rechazada: false,
            avisoRechazo: null,
            stopReason: "end_turn",
            esDemo: true,
        },
    },
    {
        id: "exportacion-nube",
        preguntaEs: "¿Se pueden exportar las notas de NubeDocs en el plan Gratuito y qué pasa al cancelar?",
        preguntaEn: "Can I export NubeDocs notes on the Free plan and what happens if I cancel?",
        consultaBusqueda: "exportar notas plan gratuito cancelar",
        respuestaEs: {
            textoConCitas: "Sí: las exportaciones completas en formato ZIP con Markdown estándar y adjuntos están disponibles en todos los planes, incluido el plan Gratuito, con un límite de una descarga completa cada 24 horas[1][2]. Si cancelas una suscripción de pago, no hay penalizaciones: conservas el acceso hasta el fin del periodo pagado y después tu cuenta pasa al plan Gratuito sin borrar tus archivos[3].",
            segmentos: [
                {
                    texto: "Sí: las exportaciones completas en formato ZIP con Markdown estándar y adjuntos están disponibles en todos los planes, incluido el plan Gratuito, con un límite de una descarga completa cada 24 horas",
                    citas: [1, 2],
                },
                {
                    texto: ". Si cancelas una suscripción de pago, no hay penalizaciones: conservas el acceso hasta el fin del periodo pagado y después tu cuenta pasa al plan Gratuito sin borrar tus archivos",
                    citas: [3],
                },
                {
                    texto: ".",
                    citas: [],
                },
            ],
            fuentes: [
                {
                    numero: 1,
                    source: "preguntas-frecuentes-nube.md#exportacion-y-portabilidad",
                    title: "Preguntas frecuentes de NubeDocs › Exportación y portabilidad",
                    citedText: "Puedes exportar todo tu espacio de trabajo en cualquier momento desde Configuración > Exportar datos. El sistema genera un archivo ZIP con tus notas en Markdown estándar y los adjuntos originales, sin formatos propietarios.",
                    searchResultIndex: 0,
                    startBlockIndex: 0,
                    endBlockIndex: 1,
                },
                {
                    numero: 2,
                    source: "preguntas-frecuentes-nube.md#exportacion-y-portabilidad",
                    title: "Preguntas frecuentes de NubeDocs › Exportación y portabilidad",
                    citedText: "Las exportaciones completas están disponibles en todos los planes, incluido el plan Gratuito, con un límite de una descarga completa cada 24 horas para evitar sobrecarga del servicio.",
                    searchResultIndex: 0,
                    startBlockIndex: 1,
                    endBlockIndex: 2,
                },
                {
                    numero: 3,
                    source: "preguntas-frecuentes-nube.md#facturacion-y-cancelacion",
                    title: "Preguntas frecuentes de NubeDocs › Facturación y cancelación",
                    citedText: "La suscripción se puede cancelar en cualquier momento sin penalizaciones desde el panel de facturación. Al cancelar, mantienes el acceso completo hasta el final del periodo ya pagado y luego tu cuenta pasa automáticamente al plan Gratuito sin borrar tus archivos existentes.",
                    searchResultIndex: 1,
                    startBlockIndex: 0,
                    endBlockIndex: 1,
                },
            ],
            rechazada: false,
            avisoRechazo: null,
            stopReason: "end_turn",
            esDemo: true,
        },
        respuestaEn: {
            textoConCitas: "Yes: full ZIP exports containing standard Markdown notes and original attachments are available on all plans, including the Free plan, limited to one full download every 24 hours[1][2]. If you cancel a paid subscription, there are no penalties: you keep full access until the end of the paid period and your account then moves to the Free plan without deleting existing files[3].",
            segmentos: [
                {
                    texto: "Yes: full ZIP exports containing standard Markdown notes and original attachments are available on all plans, including the Free plan, limited to one full download every 24 hours",
                    citas: [1, 2],
                },
                {
                    texto: ". If you cancel a paid subscription, there are no penalties: you keep full access until the end of the paid period and your account then moves to the Free plan without deleting existing files",
                    citas: [3],
                },
                {
                    texto: ".",
                    citas: [],
                },
            ],
            fuentes: [
                {
                    numero: 1,
                    source: "preguntas-frecuentes-nube.md#exportacion-y-portabilidad",
                    title: "Preguntas frecuentes de NubeDocs › Exportación y portabilidad",
                    citedText: "Puedes exportar todo tu espacio de trabajo en cualquier momento desde Configuración > Exportar datos. El sistema genera un archivo ZIP con tus notas en Markdown estándar y los adjuntos originales, sin formatos propietarios.",
                    searchResultIndex: 0,
                    startBlockIndex: 0,
                    endBlockIndex: 1,
                },
                {
                    numero: 2,
                    source: "preguntas-frecuentes-nube.md#exportacion-y-portabilidad",
                    title: "Preguntas frecuentes de NubeDocs › Exportación y portabilidad",
                    citedText: "Las exportaciones completas están disponibles en todos los planes, incluido el plan Gratuito, con un límite de una descarga completa cada 24 horas para evitar sobrecarga del servicio.",
                    searchResultIndex: 0,
                    startBlockIndex: 1,
                    endBlockIndex: 2,
                },
                {
                    numero: 3,
                    source: "preguntas-frecuentes-nube.md#facturacion-y-cancelacion",
                    title: "Preguntas frecuentes de NubeDocs › Facturación y cancelación",
                    citedText: "La suscripción se puede cancelar en cualquier momento sin penalizaciones desde el panel de facturación. Al cancelar, mantienes el acceso completo hasta el final del periodo ya pagado y luego tu cuenta pasa automáticamente al plan Gratuito sin borrar tus archivos existentes.",
                    searchResultIndex: 1,
                    startBlockIndex: 0,
                    endBlockIndex: 1,
                },
            ],
            rechazada: false,
            avisoRechazo: null,
            stopReason: "end_turn",
            esDemo: true,
        },
    },
    {
        id: "privacidad-bm25",
        preguntaEs: "¿Dónde se guarda mi clave API y cómo busca pregunta-docs-web en los documentos?",
        preguntaEn: "Where is my API key stored and how does pregunta-docs-web search documents?",
        consultaBusqueda: "clave api privacidad bm25 memoria",
        respuestaEs: {
            textoConCitas: "Tu clave de Anthropic se mantiene únicamente en la memoria de la pestaña mientras la página está abierta: no se guarda en localStorage ni en la URL y solo se envía directamente a api.anthropic.com[1]. Para buscar en los documentos, la herramienta ejecuta un índice BM25 propio (k1=1.5, b=0.75) en el navegador usando tokens en minúsculas sin acentos, sin palabras vacías y recortados a 6 caracteres[2].",
            segmentos: [
                {
                    texto: "Tu clave de Anthropic se mantiene únicamente en la memoria de la pestaña mientras la página está abierta: no se guarda en localStorage ni en la URL y solo se envía directamente a api.anthropic.com",
                    citas: [1],
                },
                {
                    texto: ". Para buscar en los documentos, la herramienta ejecuta un índice BM25 propio (k1=1.5, b=0.75) en el navegador usando tokens en minúsculas sin acentos, sin palabras vacías y recortados a 6 caracteres",
                    citas: [2],
                },
                {
                    texto: ".",
                    citas: [],
                },
            ],
            fuentes: [
                {
                    numero: 1,
                    source: "guia-pregunta-docs.md#privacidad-de-la-clave-api",
                    title: "Guía de pregunta-docs-web › Privacidad de la clave API",
                    citedText: "Tu clave de Anthropic se guarda únicamente en la memoria de la pestaña mientras la página permanece abierta. Nunca se escribe en localStorage, nunca se añade a la URL y solo se envía directamente a api.anthropic.com cuando pulsas \"Preguntar a Claude\".",
                    searchResultIndex: 0,
                    startBlockIndex: 0,
                    endBlockIndex: 1,
                },
                {
                    numero: 2,
                    source: "guia-pregunta-docs.md#busqueda-local-con-bm25",
                    title: "Guía de pregunta-docs-web › Búsqueda local con BM25",
                    citedText: "Antes de consultar al modelo, el buscador ejecuta un índice BM25 propio (con k1=1.5 y b=0.75) completamente en el navegador. El texto se pasa a minúsculas sin acentos, se eliminan palabras vacías frecuentes en español e inglés y cada término se recorta a sus primeros 6 caracteres como raíz sencilla.",
                    searchResultIndex: 1,
                    startBlockIndex: 0,
                    endBlockIndex: 1,
                },
            ],
            rechazada: false,
            avisoRechazo: null,
            stopReason: "end_turn",
            esDemo: true,
        },
        respuestaEn: {
            textoConCitas: "Your Anthropic API key stays solely in tab memory while the page is open: it is never written to localStorage or the URL and is only sent directly to api.anthropic.com[1]. To search your documents, the app runs a custom BM25 index (k1=1.5, b=0.75) in the browser over lowercased, accent-stripped tokens with stop words removed and 6-character stemming[2].",
            segmentos: [
                {
                    texto: "Your Anthropic API key stays solely in tab memory while the page is open: it is never written to localStorage or the URL and is only sent directly to api.anthropic.com",
                    citas: [1],
                },
                {
                    texto: ". To search your documents, the app runs a custom BM25 index (k1=1.5, b=0.75) in the browser over lowercased, accent-stripped tokens with stop words removed and 6-character stemming",
                    citas: [2],
                },
                {
                    texto: ".",
                    citas: [],
                },
            ],
            fuentes: [
                {
                    numero: 1,
                    source: "guia-pregunta-docs.md#privacidad-de-la-clave-api",
                    title: "Guía de pregunta-docs-web › Privacidad de la clave API",
                    citedText: "Tu clave de Anthropic se guarda únicamente en la memoria de la pestaña mientras la página permanece abierta. Nunca se escribe en localStorage, nunca se añade a la URL y solo se envía directamente a api.anthropic.com cuando pulsas \"Preguntar a Claude\".",
                    searchResultIndex: 0,
                    startBlockIndex: 0,
                    endBlockIndex: 1,
                },
                {
                    numero: 2,
                    source: "guia-pregunta-docs.md#busqueda-local-con-bm25",
                    title: "Guía de pregunta-docs-web › Búsqueda local con BM25",
                    citedText: "Antes de consultar al modelo, el buscador ejecuta un índice BM25 propio (con k1=1.5 y b=0.75) completamente en el navegador. El texto se pasa a minúsculas sin acentos, se eliminan palabras vacías frecuentes en español e inglés y cada término se recorta a sus primeros 6 caracteres como raíz sencilla.",
                    searchResultIndex: 1,
                    startBlockIndex: 0,
                    endBlockIndex: 1,
                },
            ],
            rechazada: false,
            avisoRechazo: null,
            stopReason: "end_turn",
            esDemo: true,
        },
    },
];
