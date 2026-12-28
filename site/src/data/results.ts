import { existsSync, readFileSync } from "node:fs";

/**
 * Números do artigo, gravados pela avaliação em `avaliacao/resultados.json`.
 * Sem o arquivo, o artigo não mostra número nenhum: nada aqui tem valor padrão.
 */
export interface Results {
  /** Testes automáticos do repositório. */
  tests: number;
  reading: {
    total: number;
    test: number;
    /** Precisão e cobertura, de 0 a 1, na prova final. */
    rows: Record<"axes" | "avoid" | "subjects", { precision: number; recall: number }>;
  };
  order: {
    briefs: number;
    judged: number;
    /** Média de fotos adequadas entre as seis primeiras, de 0 a 6. */
    rows: Record<"full" | "noVeto" | "subject" | "mood" | "words" | "random", number>;
  };
  learning: {
    people: number;
    /** Média de fotos certas na folha, de 24, depois de 0, 1, 2... marcas. */
    curve: number[];
  };
}

const FILE = "../avaliacao/resultados.json";

export const RESULTS: Results | null = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : null;
