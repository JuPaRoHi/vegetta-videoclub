// Convierte las portadas PNG (1024x1536) a WebP ligeras para la web.
import sharp from "sharp";
import { readdir, mkdir } from "node:fs/promises";

const SRC = "assets/covers";
const OUT = "assets/covers/web";
await mkdir(OUT, { recursive: true });

const files = (await readdir(SRC)).filter((f) => /^0\d-[a-z-]+\.png$/.test(f) && !f.includes("prueba"));
for (const f of files) {
  const out = `${OUT}/${f.replace(".png", ".webp")}`;
  const info = await sharp(`${SRC}/${f}`).resize(640, 960).webp({ quality: 78 }).toFile(out);
  console.log(`${out}  ${(info.size / 1024).toFixed(0)} KB`);
}
