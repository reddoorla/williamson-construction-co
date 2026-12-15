// @vitest-environment node
//
// Node, not jsdom: this test imports the real sveltekit.config.js, which pulls in
// @sveltejs/adapter-netlify and therefore esbuild — and esbuild refuses to load
// under jsdom ("new TextEncoder().encode('') instanceof Uint8Array is
// incorrectly false", a cross-realm Uint8Array). Asserting against the actual
// exported config is the whole point; a hand-copied policy would prove nothing.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { SVELTE_EVENT_REPLAY_HASH } from "@reddoorla/maintenance/configs/svelte";

// The served policy is asserted where it is authored. Svelte 5 server-renders
// `onload="this.__e=event"` (and onerror) on every element that takes an
// attribute spread — i.e. every `<img {...getImageProps(field)} />` the Prismic
// helpers produce — as its replay stub for a load/error that fires before
// hydration. A nonce never covers an event-handler ATTRIBUTE, so without both
// 'unsafe-hashes' and the stub's own hash the browser refuses to run it: the
// pre-hydration load is dropped and one violation is POSTed to /api/csp-report
// per image, per page view (12 on `/` alone, measured on beachfront-dentistry
// 2026-08-13), burying real violations under the noise.
// Kit 3's options are top-level: no `kit` namespace.
type CspConfig = {
  csp?: { directives?: Record<string, string[]> };
};
const { default: config } = (await import("../sveltekit.config.js")) as unknown as {
  default: CspConfig;
};
const scriptSrc = config.csp?.directives?.["script-src"] ?? [];

describe("the template's Content-Security-Policy", () => {
  it("allows Svelte's SSR event-replay stub by its exact hash", () => {
    expect(scriptSrc).toContain("unsafe-hashes");
    expect(scriptSrc).toContain(SVELTE_EVENT_REPLAY_HASH);
  });

  // 'unsafe-hashes' widens hash matching to event handlers and nothing else, so
  // only that one-liner is allowed. Paired with 'unsafe-inline' the guarantee
  // is gone — every injected inline script would run too.
  it("never pairs that with 'unsafe-inline'", () => {
    expect(scriptSrc).not.toContain("unsafe-inline");
  });

  // The hash is imported, never transcribed: a copied string cannot be told
  // apart from a stale one, and the stub's text is upstream's to change.
  it("takes the hash from the shared config package, not a local copy", async () => {
    const source = await import("node:fs").then((fs) =>
      fs.readFileSync(new URL("../sveltekit.config.js", import.meta.url), "utf-8"),
    );
    expect(source).toContain("SVELTE_EVENT_REPLAY_HASH");
    expect(source).not.toContain(SVELTE_EVENT_REPLAY_HASH);
  });

  // The background videos are Prismic link-to-media files. Prismic hands them
  // back on <repo>.cdn.prismic.io or on its S3 host; the seeded documents carry
  // the S3 one. A host outside media-src blocks the video silently in
  // production only (/dev/match serves them same-origin).
  it("lets <video> load Prismic media from either host it is served on", () => {
    const mediaSrc = config.csp?.directives?.["media-src"] ?? [];
    const allows = (url: string) => {
      const host = new URL(url).host;
      return mediaSrc.some((source) => {
        if (!source.startsWith("https://")) return false;
        const pattern = source.slice("https://".length);
        return pattern.startsWith("*.") ? host.endsWith(pattern.slice(1)) : host === pattern;
      });
    };
    expect(
      allows("https://prismic-io.s3.amazonaws.com/williamson-construction/abc_school_vid.mp4"),
    ).toBe(true);
    expect(
      allows("https://williamson-construction.cdn.prismic.io/williamson-construction/abc.webm"),
    ).toBe(true);
    expect(allows("https://evil.example/williamson-construction/abc.mp4")).toBe(false);
  });

  // mediaUrl serves the background videos from their R2 copies (src/lib/r2-media.ts).
  it("lets <video> load the R2 copies from media.reddoorla.com", () => {
    const mediaSrc = config.csp?.directives?.["media-src"] ?? [];
    const host = new URL("https://media.reddoorla.com/williamson-construction-co/raw/a.webm").host;
    const allowed = mediaSrc.some((source) => {
      if (!source.startsWith("https://")) return false;
      const pattern = source.slice("https://".length);
      return pattern.startsWith("*.") ? host.endsWith(pattern.slice(1)) : host === pattern;
    });
    expect(allowed).toBe(true);
  });
});

describe("the Prismic toolbar under this site's policy", () => {
  const directives = config.csp?.directives ?? {};
  const prismicConfig = JSON.parse(
    readFileSync(new URL("../prismic.config.json", import.meta.url), "utf8"),
  ) as { repositoryName: string };

  it("lets the toolbar scripts load from prismic.io's toolbar path, and nothing else there", () => {
    expect(directives["script-src"]).toContain("https://prismic.io/prismic-toolbar/");
    expect(directives["script-src"]).not.toContain("https://prismic.io");
  });

  it("lets the toolbar's Share button load html2canvas, and only that file", () => {
    expect(directives["script-src"]).toContain(
      "https://html2canvas.hertzen.com/dist/html2canvas.min.js",
    );
  });

  it("frames only this site's own Prismic repository", () => {
    expect(directives["frame-src"]).toContain(`https://${prismicConfig.repositoryName}.prismic.io`);
    expect(directives["frame-src"]).not.toContain("https://*.prismic.io");
  });
});

describe("Adobe Fonts kit noj4tji under this site's policy", () => {
  const directives = config.csp?.directives ?? {};

  it("loads the kit's stylesheet and the font files it names", () => {
    expect(directives["style-src"]).toContain("https://use.typekit.net");
    expect(directives["font-src"]).toContain("https://use.typekit.net");
  });

  it("allows the kit's @import of p.typekit.net/p.css", () => {
    expect(directives["style-src"]).toContain("https://p.typekit.net");
  });

  it("does not widen past those two hosts", () => {
    const all = Object.values(directives).flat();
    expect(all.filter((s) => /typekit/.test(s)).sort()).toEqual([
      "https://p.typekit.net",
      "https://use.typekit.net",
      "https://use.typekit.net",
    ]);
  });
});
