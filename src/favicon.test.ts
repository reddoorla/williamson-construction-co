import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const STARTER_FAVICON_MD5 = "3a387408ecc6cc283f724b39ca5fffb4";

const html = readFileSync(join(ROOT, "src/app.html"), "utf8");
const md5 = (path: string) => createHash("md5").update(readFileSync(path)).digest("hex");

function linked(rel: string): string {
  const tag = [...html.matchAll(/<link\b[^>]*>/g)]
    .map((m) => m[0])
    .find((t) => new RegExp(`\\brel="${rel}"`).test(t));
  const href = tag?.match(/\bhref="%sveltekit\.assets%\/([^"]+)"/)?.[1];
  if (!href) throw new Error(`no <link rel="${rel}"> into static/ in src/app.html`);
  return join(ROOT, "static", href);
}

describe("the site's icons", () => {
  it.each(["icon", "apple-touch-icon"])("rel=%s is a file of ours, not the starter's", (rel) => {
    expect(md5(linked(rel))).not.toBe(STARTER_FAVICON_MD5);
  });
});

const NETLIFY_DEFAULT_ICO_MD5 = "e0dc6025f3ad91101529eaab3879cf79";

describe("/favicon.ico", () => {
  const ico = readFileSync(join(ROOT, "static/favicon.ico"));
  const entries = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => 6 + i * 16);
  const frames = entries.map((at) => ico[at] || 256);

  it("is an icon file of our own, so the host's default never answers", () => {
    expect(ico.readUInt16LE(2)).toBe(1);
    expect(createHash("md5").update(ico).digest("hex")).not.toBe(NETLIFY_DEFAULT_ICO_MD5);
  });

  it("carries 16, 32 and 48px frames", () => {
    expect([...frames].sort((a, b) => a - b)).toEqual([16, 32, 48]);
  });
});
