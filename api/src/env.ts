export interface Env {
  /** Chaves entram por `wrangler secret put`. Sem elas, a rota correspondente se declara desligada. */
  ANTHROPIC_API_KEY?: string;
  UNSPLASH_ACCESS_KEY?: string;
  PEXELS_API_KEY?: string;
  MODEL: string;
  ORIGINS: string;
  DAILY_READINGS: string;
  DAILY_SEARCHES: string;
  USO: { get(key: string): Promise<string | null>; put(key: string, value: string, options?: object): Promise<void> };
  RITMO: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

/** Erro que pode ser contado para quem chamou. Qualquer outro vira um 500 sem detalhe. */
export class Refusal extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string) {
    super(code);
    this.status = status;
    this.code = code;
  }
}
