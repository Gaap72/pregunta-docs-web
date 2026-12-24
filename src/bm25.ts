// SPDX-FileCopyrightText: 2026 Genaro Aurelio Antonio Pacheco (Gaap72)
// SPDX-License-Identifier: MIT
// https://github.com/Gaap72/pregunta-docs-web · gaap72-fp-7b53ed7855
/**
 * Índice y búsqueda Okapi BM25 propio (k1 = 1.5, b = 0.75) sobre fragmentos.
 * Usa IDF no negativo ln(1 + (N - df + 0.5) / (df + 0.5)) para mantener
 * puntuaciones estables incluso en colecciones pequeñas de 2 o 3 documentos.
 */

import type { Fragmento } from "./chunking.js";
import { tokenizar } from "./tokenize.js";

export const BM25_K1_POR_DEFECTO = 1.5;
export const BM25_B_POR_DEFECTO = 0.75;

export interface OpcionesBM25 {
  k1?: number;
  b?: number;
}

export interface ResultadoBusqueda {
  fragmento: Fragmento;
  puntuacion: number;
  terminosCoincidentes: string[];
}

interface DocumentoIndexado {
  fragmento: Fragmento;
  frecuencias: Map<string, number>;
  longitud: number;
}

export class IndiceBM25 {
  readonly k1: number;
  readonly b: number;

  private readonly documentos: DocumentoIndexado[] = [];
  private readonly frecuenciaDocumentos = new Map<string, number>();
  private readonly longitudMedia: number;

  constructor(fragmentos: readonly Fragmento[], opciones: OpcionesBM25 = {}) {
    this.k1 = opciones.k1 ?? BM25_K1_POR_DEFECTO;
    this.b = opciones.b ?? BM25_B_POR_DEFECTO;

    let sumaLongitudes = 0;

    for (const fragmento of fragmentos) {
      const textoIndexable = `${fragmento.titulo}\n${fragmento.textoCompleto}`;
      const tokens = tokenizar(textoIndexable);
      const frecuencias = new Map<string, number>();

      for (const token of tokens) {
        frecuencias.set(token, (frecuencias.get(token) ?? 0) + 1);
      }

      for (const termino of frecuencias.keys()) {
        this.frecuenciaDocumentos.set(
          termino,
          (this.frecuenciaDocumentos.get(termino) ?? 0) + 1
        );
      }

      sumaLongitudes += tokens.length;
      this.documentos.push({
        fragmento,
        frecuencias,
        longitud: tokens.length,
      });
    }

    this.longitudMedia =
      this.documentos.length > 0 ? sumaLongitudes / this.documentos.length : 0;
  }

  get totalFragmentos(): number {
    return this.documentos.length;
  }

  /**
   * Calcula la frecuencia inversa de documento (IDF) de una raíz.
   */
  calcularIdf(termino: string): number {
    const n = this.documentos.length;
    const df = this.frecuenciaDocumentos.get(termino) ?? 0;
    if (n === 0 || df === 0) {
      return 0;
    }
    return Math.log((n - df + 0.5) / (df + 0.5) + 1);
  }

  /**
   * Busca los fragmentos más relevantes para la consulta ordenados por puntuación BM25.
   */
  buscar(consulta: string, limite: number = 5): ResultadoBusqueda[] {
    if (this.documentos.length === 0 || limite <= 0) {
      return [];
    }

    const tokensConsulta = tokenizar(consulta);
    if (tokensConsulta.length === 0) {
      return [];
    }

    const resultados: Array<{ resultado: ResultadoBusqueda; ordenOriginal: number }> = [];
    const avgdl = this.longitudMedia || 1;

    for (let idx = 0; idx < this.documentos.length; idx++) {
      const doc = this.documentos[idx];
      if (!doc || doc.longitud === 0) {
        continue;
      }

      let puntuacion = 0;
      const coincidentes = new Set<string>();

      for (const termino of tokensConsulta) {
        const tf = doc.frecuencias.get(termino) ?? 0;
        if (tf === 0) {
          continue;
        }
        const idf = this.calcularIdf(termino);
        const numerador = tf * (this.k1 + 1);
        const denominador =
          tf + this.k1 * (1 - this.b + (this.b * doc.longitud) / avgdl);
        puntuacion += idf * (numerador / denominador);
        coincidentes.add(termino);
      }

      if (puntuacion > 0) {
        resultados.push({
          resultado: {
            fragmento: doc.fragmento,
            puntuacion,
            terminosCoincidentes: Array.from(coincidentes),
          },
          ordenOriginal: idx,
        });
      }
    }

    resultados.sort((a, b) => {
      if (b.resultado.puntuacion !== a.resultado.puntuacion) {
        return b.resultado.puntuacion - a.resultado.puntuacion;
      }
      return a.ordenOriginal - b.ordenOriginal;
    });

    return resultados.slice(0, limite).map((item) => item.resultado);
  }
}
