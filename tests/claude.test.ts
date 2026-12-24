// SPDX-FileCopyrightText: 2026 Genaro Aurelio Antonio Pacheco (Gaap72)
// SPDX-License-Identifier: MIT
// https://github.com/Gaap72/pregunta-docs-web · gaap72-fp-7b53ed7855

import { describe, expect, it, vi } from "vitest";
import type { Fragmento } from "../src/chunking.js";
import {
  ErrorClaude,
  INSTRUCCION_SISTEMA,
  MAX_TOKENS_POR_DEFECTO,
  MODELO_POR_DEFECTO,
  URL_API_ANTHROPIC,
  VERSION_API_ANTHROPIC,
  construirCabecerasClaude,
  construirCuerpoPeticion,
  interpretarRespuestaClaude,
  preguntarAClaude,
  type RespuestaClaudeAPI,
} from "../src/claude.js";
import { TEXTOS_UI } from "../src/i18n.js";

const FRAGMENTOS_PRUEBA: Fragmento[] = [
  {
    source: "manual-cafetera-brisa.md#garantia-y-soporte",
    titulo: "Manual Cafetera Brisa Pro 300 › Garantía y soporte",
    archivo: "manual-cafetera-brisa.md",
    seccion: "Garantía y soporte",
    bloques: [
      "La Cafetera Brisa Pro 300 cuenta con una garantía limitada de 2 años frente a defectos de fabricación.",
      "Las juntas de silicona tienen cobertura de 6 meses.",
    ],
    textoCompleto:
      "La Cafetera Brisa Pro 300 cuenta con una garantía limitada de 2 años frente a defectos de fabricación.\n\nLas juntas de silicona tienen cobertura de 6 meses.",
  },
];

describe("claude - construcción de petición y cabeceras", () => {
  it("construye las cabeceras exactas incluida anthropic-dangerous-direct-browser-access", () => {
    const cabeceras = construirCabecerasClaude("  sk-ant-clave-prueba  ");
    expect(cabeceras).toEqual({
      "x-api-key": "sk-ant-clave-prueba",
      "anthropic-version": VERSION_API_ANTHROPIC,
      "content-type": "application/json",
      "anthropic-dangerous-direct-browser-access": "true",
    });
    expect(cabeceras["anthropic-version"]).toBe("2026-10-21");
  });

  it("construye el cuerpo con bloques search_result, citas activadas y modelo elegido", () => {
    const cuerpoDefecto = construirCuerpoPeticion(
      "¿Cuánto dura la garantía?",
      FRAGMENTOS_PRUEBA
    );

    expect(cuerpoDefecto.model).toBe(MODELO_POR_DEFECTO);
    expect(cuerpoDefecto.model).toBe("claude-sonnet-5-6");
    expect(cuerpoDefecto.max_tokens).toBe(MAX_TOKENS_POR_DEFECTO);
    expect(cuerpoDefecto.max_tokens).toBe(2000);
    expect(cuerpoDefecto.system).toBe(INSTRUCCION_SISTEMA);

    expect(cuerpoDefecto.messages).toHaveLength(1);
    const contenido = cuerpoDefecto.messages[0]?.content;
    expect(contenido).toEqual([
      {
        type: "search_result",
        source: "manual-cafetera-brisa.md#garantia-y-soporte",
        title: "Manual Cafetera Brisa Pro 300 › Garantía y soporte",
        content: [
          {
            type: "text",
            text: "La Cafetera Brisa Pro 300 cuenta con una garantía limitada de 2 años frente a defectos de fabricación.",
          },
          {
            type: "text",
            text: "Las juntas de silicona tienen cobertura de 6 meses.",
          },
        ],
        citations: { enabled: true },
      },
      {
        type: "text",
        text: "¿Cuánto dura la garantía?",
      },
    ]);

    const cuerpoHaiku = construirCuerpoPeticion(
      "¿Cuánto dura la garantía?",
      FRAGMENTOS_PRUEBA,
      "claude-haiku-5-5"
    );
    expect(cuerpoHaiku.model).toBe("claude-haiku-5-5");
  });
});

describe("claude - interpretación de respuestas y citas", () => {
  it("numera cada fuente distinta por (source, cited_text), ignora bloques no textuales y coloca [n]", () => {
    const respuestaEjemplo: RespuestaClaudeAPI = {
      id: "msg_ejemplo",
      type: "message",
      role: "assistant",
      stop_reason: "end_turn",
      content: [
        { type: "thinking", thinking: "Razonamiento interno ignorado." },
        {
          type: "text",
          text: "La garantía general es de 2 años",
          citations: [
            {
              type: "search_result_location",
              cited_text:
                "La Cafetera Brisa Pro 300 cuenta con una garantía limitada de 2 años frente a defectos de fabricación.",
              source: "manual-cafetera-brisa.md#garantia-y-soporte",
              title: "Manual Cafetera Brisa Pro 300 › Garantía y soporte",
              search_result_index: 0,
              start_block_index: 0,
              end_block_index: 1,
            },
          ],
        },
        {
          type: "text",
          text: ", mientras que las juntas tienen 6 meses",
          citations: [
            {
              type: "search_result_location",
              cited_text: "Las juntas de silicona tienen cobertura de 6 meses.",
              source: "manual-cafetera-brisa.md#garantia-y-soporte",
              title: "Manual Cafetera Brisa Pro 300 › Garantía y soporte",
              search_result_index: 0,
              start_block_index: 1,
              end_block_index: 2,
            },
          ],
        },
        {
          type: "text",
          text: " y cubre defectos de fabricación",
          citations: [
            {
              type: "search_result_location",
              cited_text:
                "La Cafetera Brisa Pro 300 cuenta con una garantía limitada de 2 años frente a defectos de fabricación.",
              source: "manual-cafetera-brisa.md#garantia-y-soporte",
              title: "Manual Cafetera Brisa Pro 300 › Garantía y soporte",
              search_result_index: 0,
              start_block_index: 0,
              end_block_index: 1,
            },
          ],
        },
        { type: "text", text: "." },
      ],
    };

    const interpretada = interpretarRespuestaClaude(respuestaEjemplo);

    expect(interpretada.rechazada).toBe(false);
    expect(interpretada.avisoRechazo).toBeNull();
    expect(interpretada.fuentes).toHaveLength(2);
    expect(interpretada.fuentes[0]?.numero).toBe(1);
    expect(interpretada.fuentes[1]?.numero).toBe(2);
    expect(interpretada.textoConCitas).toBe(
      "La garantía general es de 2 años[1], mientras que las juntas tienen 6 meses[2] y cubre defectos de fabricación[1]."
    );
  });

  it("marca un aviso claro cuando stop_reason es refusal", () => {
    const respuesta: RespuestaClaudeAPI = {
      stop_reason: "refusal",
      content: [{ type: "text", text: "No puedo ayudar con esa solicitud." }],
    };

    const interpretada = interpretarRespuestaClaude(respuesta);
    expect(interpretada.rechazada).toBe(true);
    expect(interpretada.stopReason).toBe("refusal");
    expect(interpretada.avisoRechazo).toContain("refusal");
  });
});

describe("claude - fetch simulado y manejo de errores HTTP", () => {
  it("envía la petición a api.anthropic.com y devuelve la respuesta interpretada", async () => {
    const fetchSimulado = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          stop_reason: "end_turn",
          content: [
            {
              type: "text",
              text: "La garantía es de 2 años.",
              citations: [
                {
                  type: "search_result_location",
                  cited_text:
                    "La Cafetera Brisa Pro 300 cuenta con una garantía limitada de 2 años frente a defectos de fabricación.",
                  source: "manual-cafetera-brisa.md#garantia-y-soporte",
                  title: "Manual Cafetera Brisa Pro 300 › Garantía y soporte",
                  search_result_index: 0,
                  start_block_index: 0,
                  end_block_index: 1,
                },
              ],
            },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    );

    const resultado = await preguntarAClaude({
      pregunta: "¿Cuál es la garantía?",
      fragmentos: FRAGMENTOS_PRUEBA,
      claveApi: "sk-ant-demo",
      modelo: "claude-haiku-5-5",
      fetchFn: fetchSimulado,
    });

    expect(fetchSimulado).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSimulado.mock.calls[0] ?? [];
    expect(url).toBe(URL_API_ANTHROPIC);
    expect(init?.method).toBe("POST");
    expect((init?.headers as Record<string, string>)["anthropic-dangerous-direct-browser-access"]).toBe(
      "true"
    );
    expect(resultado.textoConCitas).toBe("La garantía es de 2 años.[1]");
    expect(resultado.fuentes).toHaveLength(1);
  });

  it("interpreta HTTP 401 como clave inválida e incluye el detalle del error", async () => {
    const fetch401 = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({ error: { type: "authentication_error", message: "invalid x-api-key" } }),
        { status: 401 }
      )
    );

    try {
      await preguntarAClaude({
        pregunta: "Hola",
        fragmentos: FRAGMENTOS_PRUEBA,
        claveApi: "sk-ant-invalida",
        fetchFn: fetch401,
      });
      expect.unreachable("Debió lanzar ErrorClaude");
    } catch (error) {
      expect(error).toBeInstanceOf(ErrorClaude);
      const err = error as ErrorClaude;
      expect(err.tipo).toBe("clave_invalida");
      expect(err.estadoHttp).toBe(401);
      expect(err.detalle).toBe("invalid x-api-key");
      expect(err.message).toContain("HTTP 401");
      expect(err.message).toContain("invalid x-api-key");
    }
  });

  it("interpreta HTTP 429 como límite alcanzado", async () => {
    const fetch429 = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({ error: { type: "rate_limit_error", message: "too many requests" } }),
        { status: 429 }
      )
    );

    await expect(
      preguntarAClaude({
        pregunta: "Hola",
        fragmentos: FRAGMENTOS_PRUEBA,
        claveApi: "sk-ant-demo",
        fetchFn: fetch429,
      })
    ).rejects.toMatchObject({
      name: "ErrorClaude",
      tipo: "limite_tasa",
      estadoHttp: 429,
    });
  });

  it("interpreta errores 5xx como error temporal del servidor", async () => {
    const fetch503 = vi.fn<typeof fetch>().mockResolvedValue(
      new Response("Service Unavailable", { status: 503 })
    );

    await expect(
      preguntarAClaude({
        pregunta: "Hola",
        fragmentos: FRAGMENTOS_PRUEBA,
        claveApi: "sk-ant-demo",
        fetchFn: fetch503,
      })
    ).rejects.toMatchObject({
      name: "ErrorClaude",
      tipo: "error_servidor",
      estadoHttp: 503,
    });
  });

  it("interpreta un error 4xx genérico (HTTP 400) e incluye el detalle devuelto por la API", async () => {
    const fetch400 = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          error: {
            type: "invalid_request_error",
            message: "messages: field required",
          },
        }),
        { status: 400 }
      )
    );

    try {
      await preguntarAClaude({
        pregunta: "Hola",
        fragmentos: FRAGMENTOS_PRUEBA,
        claveApi: "sk-ant-demo",
        fetchFn: fetch400,
      });
      expect.unreachable("Debió lanzar ErrorClaude");
    } catch (error) {
      expect(error).toBeInstanceOf(ErrorClaude);
      const err = error as ErrorClaude;
      expect(err.tipo).toBe("error_solicitud");
      expect(err.estadoHttp).toBe(400);
      expect(err.detalle).toBe("messages: field required");
      expect(err.message).toContain("HTTP 400");
      expect(err.message).toContain("messages: field required");
    }
  });

  it("traduce los errores de Claude y avisos en español e inglés", () => {
    expect(TEXTOS_UI.en.errorClaude("clave_invalida", 401, "invalid x-api-key")).toContain(
      "Invalid or unauthorized API key (HTTP 401)"
    );
    expect(TEXTOS_UI.en.errorClaude("clave_invalida", 401, "invalid x-api-key")).toContain(
      "Details: invalid x-api-key"
    );
    expect(TEXTOS_UI.en.errorClaude("limite_tasa", 429)).toContain("HTTP 429");
    expect(TEXTOS_UI.en.errorClaude("error_servidor", 503)).toContain("HTTP 503");
    expect(TEXTOS_UI.en.errorClaude("error_solicitud", 400, "bad input")).toContain("HTTP 400");
    expect(TEXTOS_UI.en.errorClaude("error_red")).toContain("api.anthropic.com");
    expect(TEXTOS_UI.en.avisoRechazo).toContain("refusal");
    expect(TEXTOS_UI.en.avisoRespuestaCortada).toContain("max_tokens");
    expect(TEXTOS_UI.es.metaDocumento(2, 1200)).toContain("caracteres");
    expect(TEXTOS_UI.en.metaDocumento(2, 1200)).toContain("characters");
  });

  it("interpreta fallos de red en fetch como error_red", async () => {
    const fetchCaido = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new TypeError("Failed to fetch"));

    try {
      await preguntarAClaude({
        pregunta: "Hola",
        fragmentos: FRAGMENTOS_PRUEBA,
        claveApi: "sk-ant-demo",
        fetchFn: fetchCaido,
      });
      expect.unreachable("Debió lanzar ErrorClaude");
    } catch (error) {
      expect(error).toBeInstanceOf(ErrorClaude);
      expect((error as ErrorClaude).tipo).toBe("error_red");
    }
  });
});
