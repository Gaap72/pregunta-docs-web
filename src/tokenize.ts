// SPDX-FileCopyrightText: 2026 Genaro Aurelio Antonio Pacheco (Gaap72)
// SPDX-License-Identifier: MIT
// https://github.com/Gaap72/pregunta-docs-web · gaap72-fp-7b53ed7855
/**
 * Normalización y tokenización en español e inglés para búsqueda BM25.
 * Convierte a minúsculas, elimina acentos, descarta palabras vacías y
 * recorta cada token a sus primeros 6 caracteres como raíz sencilla.
 */

export const LONGITUD_RAIZ = 6;

const PALABRAS_VACIAS_ES: readonly string[] = [
  "a", "acaso", "al", "algo", "algun", "alguna", "algunas", "alguno", "algunos",
  "ante", "antes", "aquel", "aquella", "aquellas", "aquello", "aquellos", "aqui",
  "asi", "aun", "aunque", "bajo", "bien", "cada", "casi", "como", "con", "contra",
  "cual", "cuales", "cuando", "cuanto", "de", "del", "desde", "donde", "dos",
  "e", "el", "ella", "ellas", "ello", "ellos", "en", "entre", "era", "eramos",
  "eran", "eras", "eres", "es", "esa", "esas", "ese", "eso", "esos", "esta",
  "estaba", "estaban", "estado", "estamos", "estan", "estar", "estas", "este",
  "esto", "estos", "estoy", "fue", "fueron", "fui", "ha", "haber", "habia",
  "habian", "hace", "hacen", "hacer", "hacia", "han", "has", "hasta", "hay",
  "he", "hemos", "la", "las", "le", "les", "lo", "los", "mas", "me", "mi", "mis",
  "mismo", "mucho", "muchos", "muy", "nada", "ni", "no", "nos", "nosotras",
  "nosotros", "nuestra", "nuestras", "nuestro", "nuestros", "o", "otra", "otras",
  "otro", "otros", "para", "pero", "poco", "por", "porque", "puede", "pueden",
  "pues", "que", "quien", "quienes", "se", "sea", "segun", "ser", "sera", "si",
  "sido", "siempre", "sin", "sino", "sobre", "solo", "somos", "son", "soy", "su",
  "sus", "tal", "tambien", "tampoco", "tan", "tanto", "te", "tendria", "tengo",
  "tiene", "tienen", "toda", "todas", "todo", "todos", "tu", "tus", "u", "un",
  "una", "unas", "uno", "unos", "usted", "ustedes", "va", "vamos", "van", "ya",
  "y", "yo"
];

const PALABRAS_VACIAS_EN: readonly string[] = [
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and",
  "any", "are", "as", "at", "be", "because", "been", "before", "being", "below",
  "between", "both", "but", "by", "can", "could", "did", "do", "does", "doing",
  "down", "during", "each", "few", "for", "from", "further", "had", "has", "have",
  "having", "he", "her", "here", "hers", "herself", "him", "himself", "his", "how",
  "i", "if", "in", "into", "is", "it", "its", "itself", "just", "me", "more",
  "most", "my", "myself", "no", "nor", "not", "now", "of", "off", "on", "once",
  "only", "or", "other", "our", "ours", "ourselves", "out", "over", "own", "same",
  "she", "should", "so", "some", "such", "than", "that", "the", "their", "theirs",
  "them", "themselves", "then", "there", "these", "they", "this", "those", "through",
  "to", "too", "under", "until", "up", "very", "was", "we", "were", "what", "when",
  "where", "which", "while", "who", "whom", "why", "will", "with", "would", "you",
  "your", "yours", "yourself", "yourselves"
];

export const PALABRAS_VACIAS: ReadonlySet<string> = new Set([
  ...PALABRAS_VACIAS_ES,
  ...PALABRAS_VACIAS_EN,
]);

/**
 * Convierte texto a minúsculas y quita marcas diacríticas (acentos, diéresis, tilde de ñ).
 */
export function normalizarTexto(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Indica si un token ya normalizado pertenece a la lista de palabras vacías.
 */
export function esPalabraVacia(tokenNormalizado: string): boolean {
  return PALABRAS_VACIAS.has(tokenNormalizado);
}

/**
 * Aplica una raíz sencilla recortando el token a sus primeros N caracteres.
 */
export function recortarRaiz(token: string, longitud: number = LONGITUD_RAIZ): string {
  return token.slice(0, longitud);
}

/**
 * Convierte un texto en una lista de raíces listas para indexar o consultar con BM25.
 */
export function tokenizar(texto: string): string[] {
  const normalizado = normalizarTexto(texto);
  const coincidencias = normalizado.match(/[a-z0-9]+/g);
  if (!coincidencias) {
    return [];
  }

  const tokens: string[] = [];
  for (const palabra of coincidencias) {
    if (esPalabraVacia(palabra)) {
      continue;
    }
    if (palabra.length < 2 && !/^[0-9]$/.test(palabra)) {
      continue;
    }
    tokens.push(recortarRaiz(palabra));
  }
  return tokens;
}
