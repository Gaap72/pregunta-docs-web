// SPDX-FileCopyrightText: 2026 Genaro Aurelio Antonio Pacheco (Gaap72)
// SPDX-License-Identifier: MIT
// https://github.com/Gaap72/pregunta-docs-web · gaap72-fp-7b53ed7855

import { describe, expect, it } from "vitest";
import { partirDocumento, partirDocumentos } from "../src/chunking.js";
import { DOCUMENTOS_EJEMPLO, EJEMPLOS_DEMO } from "../src/ejemplos.js";

describe("chunking", () => {
  it("parte documentos por encabezados con título Documento › Sección y bloques", () => {
    const md = `# Guía de inicio

## Instalación

Descarga el paquete y descomprime los archivos.

Ejecuta el comando de verificación.

### Requisitos

Necesitas un navegador moderno.
`;

    const fragmentos = partirDocumento({
      nombre: "guia.md",
      titulo: "Guía",
      contenido: md,
    });

    expect(fragmentos).toHaveLength(2);
    expect(fragmentos[0]?.source).toBe("guia.md#instalacion");
    expect(fragmentos[0]?.titulo).toBe("Guía › Instalación");
    expect(fragmentos[0]?.bloques).toEqual([
      "Descarga el paquete y descomprime los archivos.",
      "Ejecuta el comando de verificación.",
    ]);
    expect(fragmentos[1]?.source).toBe("guia.md#requisitos");
    expect(fragmentos[1]?.titulo).toBe("Guía › Requisitos");
    expect(fragmentos[1]?.bloques).toEqual(["Necesitas un navegador moderno."]);
  });

  it("no toma como encabezado un # dentro de un bloque de código cercado", () => {
    const md = `## Configuración

Usa este ejemplo de archivo:

\`\`\`bash
# Comentario que NO debe abrir una sección
## Otro comentario con doble numeral
export PUERTO=8080
\`\`\`

Guarda los cambios y reinicia el servicio.
`;

    const fragmentos = partirDocumento({
      nombre: "config.md",
      contenido: md,
    });

    expect(fragmentos).toHaveLength(1);
    expect(fragmentos[0]?.source).toBe("config.md#configuracion");
    expect(fragmentos[0]?.bloques).toHaveLength(3);
    expect(fragmentos[0]?.bloques[1]).toContain("# Comentario que NO debe abrir una sección");
    expect(fragmentos[0]?.bloques[1]).toContain("## Otro comentario con doble numeral");
  });

  it("no toma como encabezado un # dentro de un bloque cercado con ~~~", () => {
    const md = `## Despliegue

Ejemplo con virgulillas:

~~~yaml
# Comentario dentro de cerca con virgulillas
## Tampoco debe iniciar sección
puerto: 3000
~~~

Listo para arrancar.
`;

    const fragmentos = partirDocumento({
      nombre: "despliegue.md",
      contenido: md,
    });

    expect(fragmentos).toHaveLength(1);
    expect(fragmentos[0]?.source).toBe("despliegue.md#despliegue");
    expect(fragmentos[0]?.bloques).toHaveLength(3);
    expect(fragmentos[0]?.bloques[1]).toContain("# Comentario dentro de cerca con virgulillas");
    expect(fragmentos[0]?.bloques[1]).toContain("## Tampoco debe iniciar sección");
  });

  it("conserva el # final en encabezados como C# y solo elimina # de cierre tras espacio", () => {
    const md = `## Novedades en C#

Mejoras en el compilador y patrones de coincidencia.

## Notas finales ##

Resumen breve del lanzamiento.
`;

    const fragmentos = partirDocumento({
      nombre: "lenguajes.md",
      titulo: "Lenguajes",
      contenido: md,
    });

    expect(fragmentos).toHaveLength(2);
    expect(fragmentos[0]?.seccion).toBe("Novedades en C#");
    expect(fragmentos[0]?.titulo).toBe("Lenguajes › Novedades en C#");
    expect(fragmentos[1]?.seccion).toBe("Notas finales");
    expect(fragmentos[1]?.titulo).toBe("Lenguajes › Notas finales");
  });

  it("parte párrafos largos sin superar el máximo y sin perder ninguna palabra", () => {
    const oraciones = Array.from(
      { length: 45 },
      (_, i) => `Oración número ${i + 1} con texto de prueba verificable.`
    );
    const parrafoLargo = oraciones.join(" ");

    const fragmentos = partirDocumento(
      {
        nombre: "largo.md",
        contenido: `## Sección extensa\n\n${parrafoLargo}`,
      },
      { maxCaracteres: 350 }
    );

    expect(fragmentos.length).toBeGreaterThan(3);
    for (const frag of fragmentos) {
      expect(frag.textoCompleto.length).toBeLessThanOrEqual(350);
    }

    const reconstruido = fragmentos.flatMap((f) => f.bloques).join(" ");
    expect(reconstruido).toBe(parrafoLargo);
  });

  it("parte palabras continuas más largas que el límite sin perder caracteres", () => {
    const tokenGigante = "A".repeat(250) + "B".repeat(250);
    const fragmentos = partirDocumento(
      {
        nombre: "token.txt",
        contenido: tokenGigante,
      },
      { maxCaracteres: 150 }
    );

    expect(fragmentos.length).toBeGreaterThanOrEqual(4);
    const unido = fragmentos.flatMap((f) => f.bloques).join("");
    expect(unido).toBe(tokenGigante);
  });

  it("genera sources únicos y estables con sufijos -2, -3 si se repiten", () => {
    const md = `## Notas

Primer bloque de notas.

## Notas

Segundo bloque de notas.

## Notas

Tercer bloque de notas.
`;

    const primeraVez = partirDocumento({ nombre: "manual.md", contenido: md });
    const segundaVez = partirDocumento({ nombre: "manual.md", contenido: md });

    expect(primeraVez.map((f) => f.source)).toEqual([
      "manual.md#notas",
      "manual.md#notas-2",
      "manual.md#notas-3",
    ]);
    expect(segundaVez.map((f) => f.source)).toEqual(primeraVez.map((f) => f.source));
  });

  it("asigna indiceDocumento por posición incluso si se repite el nombre o lleva espacios", () => {
    const fragmentos = partirDocumentos([
      {
        nombre: " notas.md ",
        contenido: "## A\n\nPrimer documento.\n\n## B\n\nSegunda sección.",
      },
      {
        nombre: "notas.md",
        contenido: "## C\n\nSegundo documento con el mismo nombre.",
      },
    ]);

    expect(fragmentos.filter((f) => f.indiceDocumento === 0)).toHaveLength(2);
    expect(fragmentos.filter((f) => f.indiceDocumento === 1)).toHaveLength(1);
  });

  it("los documentos de ejemplo se parten con sources válidos que coinciden con el modo demo", () => {
    const fragmentos = partirDocumentos(DOCUMENTOS_EJEMPLO);
    const sources = new Set(fragmentos.map((f) => f.source));

    expect(sources.size).toBe(fragmentos.length);
    for (const ejemplo of EJEMPLOS_DEMO) {
      for (const fuente of ejemplo.respuestaEs.fuentes) {
        expect(sources.has(fuente.source)).toBe(true);
      }
    }
  });
});
