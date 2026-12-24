// SPDX-FileCopyrightText: 2026 Genaro Aurelio Antonio Pacheco (Gaap72)
// SPDX-License-Identifier: MIT
// https://github.com/Gaap72/pregunta-docs-web · gaap72-fp-7b53ed7855

import { describe, expect, it } from "vitest";
import {
  LONGITUD_RAIZ,
  esPalabraVacia,
  normalizarTexto,
  recortarRaiz,
  tokenizar,
} from "../src/tokenize.js";

describe("tokenize", () => {
  it("normaliza a minúsculas y elimina acentos y diacríticos", () => {
    expect(normalizarTexto("Configuración Ágil: Pingüino y Mañana")).toBe(
      "configuracion agil: pinguino y manana"
    );
  });

  it("elimina palabras vacías comunes en español e inglés", () => {
    expect(esPalabraVacia("para")).toBe(true);
    expect(esPalabraVacia("the")).toBe(true);
    expect(esPalabraVacia("descalcificacion")).toBe(false);

    const tokens = tokenizar("El manual para la cafetera and the guide with coffee");
    expect(tokens).toEqual(["manual", "cafete", "guide", "coffee"]);
  });

  it("recorta cada token a sus primeros 6 caracteres como raíz sencilla", () => {
    expect(LONGITUD_RAIZ).toBe(6);
    expect(recortarRaiz("descalcificacion")).toBe("descal");
    expect(tokenizar("Descalcificación descalcificar descalcificador")).toEqual([
      "descal",
      "descal",
      "descal",
    ]);
  });

  it("conserva números y devuelve lista vacía ante puntuación o solo palabras vacías", () => {
    expect(tokenizar("HTTP 401 y 429 en 2026")).toEqual(["http", "401", "429", "2026"]);
    expect(tokenizar("el, la, los, de, and, the, ???")).toEqual([]);
    expect(tokenizar("")).toEqual([]);
  });
});
