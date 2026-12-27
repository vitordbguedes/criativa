/**
 * O que aproveitar de cada foto e o que não levar, em frases reutilizáveis.
 * Cada foto aponta para códigos, e não para texto solto: a mesma observação
 * aparece igual nos cinco idiomas e dá para contar o que se repete na prancha.
 */
export interface Notes {
  use: Record<string, string>;
  care: Record<string, string>;
}
