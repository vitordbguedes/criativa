import { AXES, type Axis } from "@criativa/motor";
import { contours } from "d3-contour";
import type { Pull } from "./reading.ts";

/**
 * A folha da maquete: uma faixa por eixo, na ordem do motor, do lado "baixo"
 * (à esquerda) ao lado "alto" (à direita). Medidas em células.
 */
export const TRACK = 100;
export const ROW = 12;
export const ROWS = AXES.length * ROW;

/** Teto do peso de um eixo no leitor do motor. Peso cheio é altura 1. */
export const FULL_WEIGHT = 1.5;

/** Largura e altura de cada morro. Só o alvo e o peso vêm do motor; o formato entre os alvos é desenho. */
const SPREAD = { x: 12, y: 8 };
const EDGE = 4;

export const CONTOUR_INTERVAL = 1 / 12;
export const GROUND = 0.03;
export const levels = Array.from({ length: 16 }, (_, index) => GROUND + (index + 1) * CONTOUR_INTERVAL);

export const rowOf = (axis: Axis) => (AXES.indexOf(axis) + 0.5) * ROW;

const smooth = (share: number) => {
  const t = Math.min(1, Math.max(0, share));
  return t * t * (3 - 2 * t);
};

/** Relevo de uma etapa: um morro no alvo de cada eixo pedido, da altura do peso. */
export function terrain(pulls: readonly Pull[]): Float32Array {
  const heights = new Float32Array(TRACK * ROWS);
  for (const [axis, value, weight] of pulls) {
    const peak = weight / FULL_WEIGHT;
    const cx = value * TRACK;
    const cy = rowOf(axis);
    for (let row = 0; row < ROWS; row++) {
      const dy = (row + 0.5 - cy) / SPREAD.y;
      const across = Math.exp(-dy * dy);
      if (across < 1e-3) continue;
      for (let column = 0; column < TRACK; column++) {
        const dx = (column + 0.5 - cx) / SPREAD.x;
        const cell = row * TRACK + column;
        heights[cell] = (heights[cell] ?? 0) + peak * across * Math.exp(-dx * dx);
      }
    }
  }
  for (let row = 0; row < ROWS; row++) {
    const y = smooth(Math.min(row + 0.5, ROWS - row - 0.5) / EDGE);
    for (let column = 0; column < TRACK; column++) {
      const cell = row * TRACK + column;
      heights[cell] = (heights[cell] ?? 0) * y * smooth(Math.min(column + 0.5, TRACK - column - 0.5) / EDGE);
    }
  }
  return heights;
}

export function blend(from: Float32Array, to: Float32Array, share: number, into: Float32Array): Float32Array {
  for (let cell = 0; cell < into.length; cell++)
    into[cell] = (from[cell] ?? 0) + ((to[cell] ?? 0) - (from[cell] ?? 0)) * share;
  return into;
}

export type Ring = readonly (readonly number[])[];

/** Curvas de nível, em células da folha. */
export function contourLines(heights: Float32Array): readonly (readonly Ring[])[] {
  return contours()
    .size([TRACK, ROWS])
    .thresholds(levels)(heights as unknown as number[])
    .map((level) => level.coordinates.flat());
}

/** Altura num ponto da folha, entre as células vizinhas. */
export function heightAt(heights: Float32Array, x: number, y: number): number {
  const cx = Math.min(TRACK - 1.001, Math.max(0, x - 0.5));
  const cy = Math.min(ROWS - 1.001, Math.max(0, y - 0.5));
  const column = Math.floor(cx);
  const row = Math.floor(cy);
  const dx = cx - column;
  const dy = cy - row;
  const read = (c: number, r: number) => heights[r * TRACK + c] ?? 0;
  const top = read(column, row) * (1 - dx) + read(column + 1, row) * dx;
  const bottom = read(column, row + 1) * (1 - dx) + read(column + 1, row + 1) * dx;
  return top * (1 - dy) + bottom * dy;
}
