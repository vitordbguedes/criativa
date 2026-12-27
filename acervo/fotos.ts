import { type Pixels } from "@criativa/motor";
import sharp from "sharp";

/** Abre a foto no tamanho em que as medidas são feitas, sempre em sRGB. */
export async function pixelsOf(path: string, size: number): Promise<Pixels> {
  const { data, info } = await sharp(path)
    .rotate()
    .resize(size, size, { fit: "inside" })
    .flatten({ background: "#ffffff" })
    .toColourspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, channels: info.channels === 4 ? 4 : 3 };
}
