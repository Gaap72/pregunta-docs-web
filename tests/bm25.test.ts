// SPDX-FileCopyrightText: 2026 Genaro Aurelio Antonio Pacheco (Gaap72)
// SPDX-License-Identifier: MIT
// https://github.com/Gaap72/pregunta-docs-web · gaap72-fp-7b53ed7855

import { describe, expect, it } from "vitest";
import { BM25_B_POR_DEFECTO, BM25_K1_POR_DEFECTO, IndiceBM25 } from "../src/bm25.js";
import { partirDocumentos } from "../src/chunking.js";
import { DOCUMENTOS_EJEMPLO } from "../src/ejemplos.js";

describe("IndiceBM25", () => {
  const fragmentos = partirDocumentos(DOCUMENTOS_EJEMPLO);
  const indice = new IndiceBM25(fragmentos);

  it("usa k1=1.5 y b=0.75 por defecto", () => {
    expect(indice.k1).toBe(BM25_K1_POR_DEFECTO);
    expect(indice.b).toBe(BM25_B_POR_DEFECTO);
    expect(indice.k1).toBe(1.5);
    expect(indice.b).toBe(0.75);
  });

  it("coloca primero el fragmento más relevante para cada consulta", () => {
    const resCafetera = indice.buscar("descalcificacion ciclo botones cafetera");
    expect(resCafetera.length).toBeGreaterThan(0);
    expect(resCafetera[0]?.fragmento.source).toBe(
      "manual-cafetera-brisa.md#mantenimiento-y-descalcificacion"
    );

    const resExportacion = indice.buscar("exportar notas archivo zip markdown");
    expect(resExportacion.length).toBeGreaterThan(0);
    expect(resExportacion[0]?.fragmento.source).toBe(
      "preguntas-frecuentes-nube.md#exportacion-y-portabilidad"
    );

    const resPrivacidad = indice.buscar("clave api localStorage memoria privacidad");
    expect(resPrivacidad.length).toBeGreaterThan(0);
    expect(resPrivacidad[0]?.fragmento.source).toBe(
      "guia-pregunta-docs.md#privacidad-de-la-clave-api"
    );
  });

  it("encuentra coincidencias ignorando acentos y por raíz de 6 caracteres", () => {
    const resultados = indice.buscar("descalcificar");
    expect(resultados[0]?.fragmento.source).toBe(
      "manual-cafetera-brisa.md#mantenimiento-y-descalcificacion"
    );
    expect(resultados[0]?.terminosCoincidentes).toContain("descal");
  });

  it("respeta el límite y devuelve vacío cuando no hay coincidencias", () => {
    const top2 = indice.buscar("plan gratuito almacenamiento", 2);
    expect(top2.length).toBeLessThanOrEqual(2);
    expect(top2[0]?.puntuacion).toBeGreaterThanOrEqual(top2[1]?.puntuacion ?? 0);

    expect(indice.buscar("")).toEqual([]);
    expect(indice.buscar("el la de y the")).toEqual([]);
    expect(indice.buscar("pterodactilo cuantico")).toEqual([]);
  });
});
