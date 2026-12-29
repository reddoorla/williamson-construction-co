import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { describe, expect, it } from "vitest";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const MANIFEST = JSON.parse(readFileSync(join(ROOT, "matching/spec/manifest.json"), "utf8")) as {
  files: { file: string }[];
};
const captured = (name: string) => {
  const hit = MANIFEST.files.find((f) => f.file.endsWith(`/${name}`));
  if (!hit) throw new Error(`${name} is not in the capture`);
  return join(ROOT, "matching/spec", hit.file);
};
const html = readFileSync(join(ROOT, "src/app.html"), "utf8");

describe("the site's icons are the reference's own files", () => {
  it.each([
    ["icon", "64f907571881c5058670cce8_favicon-32x32.png"],
    ["apple-touch-icon", "66d1fc8eddaa9eee71e2820f_williamsonConstruction.png"],
  ])("rel=%s serves %s byte for byte", (rel, file) => {
    const tag = [...html.matchAll(/<link\b[^>]*>/g)]
      .map((m) => m[0])
      .find((t) => t.includes(`rel="${rel}"`));
    const href = tag?.match(/\bhref="%sveltekit\.assets%\/([^"]+)"/)?.[1];
    expect(href, `a <link rel="${rel}"> into static/`).toBeDefined();
    expect(readFileSync(join(ROOT, "static", href!)).equals(readFileSync(captured(file)))).toBe(
      true,
    );
  });
});

describe("/favicon.ico", () => {
  const ico = readFileSync(join(ROOT, "static/favicon.ico"));
  const entries = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => 6 + i * 16);

  it("its 32px frame is the reference's favicon, pixel for pixel", async () => {
    const at = entries.find((e) => ico[e] === 32);
    if (at === undefined) throw new Error("no 32px frame");
    const dib = ico.readUInt32LE(at + 12);
    expect(ico.readUInt16LE(dib + 14)).toBe(32);
    const bgra = ico.subarray(
      dib + ico.readUInt32LE(dib),
      dib + ico.readUInt32LE(dib) + 32 * 32 * 4,
    );
    const rgba = Buffer.alloc(32 * 32 * 4);
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const from = ((31 - y) * 32 + x) * 4;
        const to = (y * 32 + x) * 4;
        rgba[to] = bgra[from + 2];
        rgba[to + 1] = bgra[from + 1];
        rgba[to + 2] = bgra[from];
        rgba[to + 3] = bgra[from + 3];
      }
    const png = await sharp(join(ROOT, "static/favicon.png")).ensureAlpha().raw().toBuffer();
    expect(rgba.equals(png)).toBe(true);
  });
});
