import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  BUTTON_CLASS,
  BUTTON_CLASS_ON_LIGHT,
  BUTTON_GROUNDS,
  buttonClass,
  legibleVariant,
  variantClass,
  type ButtonVariant,
  type Ground,
} from "./button-styles";

type Rgb = [number, number, number];

const css = readFileSync(resolve(process.cwd(), "src/app.css"), "utf8");
const theme = css.match(/@theme\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
const tokens: Record<string, string> = { white: "#ffffff", black: "#000000", transparent: "" };
for (const m of theme.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6});/gi)) tokens[m[1]] = m[2];

const hex = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
const blend = (fg: Rgb, alpha: number, bg: Rgb): Rgb =>
  fg.map((c, i) => Math.round(c * alpha + bg[i] * (1 - alpha))) as Rgb;
const luminance = (rgb: Rgb) => {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const token = (name: string): Rgb => {
  const value = tokens[name];
  if (!value) throw new Error(`no --color-${name} in app.css`);
  return hex(value);
};

const grounds: Record<Ground, Rgb> = {
  white: token("white"),
  light: token("light"),
  primary: token("primary"),
  "band-over-white": blend(token("primary"), 0.9, token("white")),
  "band-over-black": blend(token("primary"), 0.9, token("black")),
};

type Paint = { name: string; alpha: number } | null;

function paint(classes: string, prefix: "" | "hover:", kind: "bg" | "text" | "border"): Paint {
  const re = new RegExp(
    `(?:^|\\s)${prefix.replace(":", "\\:")}${kind}-([a-z0-9-]+)(?:/(\\d+))?(?=\\s|$)`,
  );
  const m = re.exec(classes);
  if (!m) {
    const loose = new RegExp(`(?:^|\\s)${prefix.replace(":", "\\:")}${kind}-\\S+`).exec(classes);
    if (loose) throw new Error(`cannot read "${loose[0].trim()}" in "${classes}"`);
    return null;
  }
  if (m[1] === "transparent") return { name: "transparent", alpha: 0 };
  return { name: m[1], alpha: m[2] ? Number(m[2]) / 100 : 1 };
}

function surface(fill: Paint, ground: Rgb): Rgb {
  if (!fill || fill.alpha === 0) return ground;
  return blend(token(fill.name), fill.alpha, ground);
}

const EDGE_FLOOR = 2;

function edgeShows(classes: string, ground: Ground): boolean {
  const border = paint(classes, "", "border");
  if (!border) return true;
  return contrast(surface(border, grounds[ground]), grounds[ground]) >= EDGE_FLOOR;
}

function passes(classes: string, ground: Ground): boolean {
  if (!edgeShows(classes, ground)) return false;
  return (["rest", "hover"] as const).every((state) => {
    const restFill = paint(classes, "", "bg");
    const hoverFill = paint(classes, "hover:", "bg");
    const text =
      paint(classes, state === "hover" ? "hover:" : "", "text") ?? paint(classes, "", "text");
    const under = surface(restFill, grounds[ground]);
    const face = state === "hover" && hoverFill ? surface(hoverFill, grounds[ground]) : under;
    return contrast(token(text!.name), face) >= 4.5;
  });
}

/**
 * The opacity a hovered button is drawn at. app.css fades every hovered link,
 * text and fill together, unless a `hover:opacity-*` class outranks it.
 */
function hoverOpacity(classes: string, sheet = css): number {
  const own = classes.split(/\s+/).filter((c) => /hover:!?opacity-/.test(c));
  if (own.length) {
    const n = own.length === 1 && /^hover:opacity-(\d+)$/.exec(own[0]);
    if (!n) throw new Error(`cannot read the hover opacity of "${own.join(" ")}"`);
    return Number(n[1]) / 100;
  }
  const declared = /a:hover\s*\{[^}]*?\bopacity:\s*([^;]+);/.exec(sheet)?.[1];
  if (!declared) return 1; // no fade
  const fallback = /^var\(--wc-link-fade,\s*(.+)\)$/.exec(declared)?.[1];
  const token = classes
    .split(/\s+/)
    .map((c) => sheet.split(`\n  .${c} {`)[1]?.match(/^\s*--wc-link-fade:\s*([^;]+);/)?.[1])
    .find(Boolean);
  const value = (fallback && token) || fallback || declared;
  const m = /^([\d.]+)(%?)$/.exec(value);
  if (!m) throw new Error(`cannot read the link fade "${value}" in app.css`);
  return Number(m[1]) / (m[2] ? 100 : 1);
}

/** The contrast of `text` on `face` when both are drawn at `opacity` over `ground`. */
const fadedContrast = (text: Rgb, face: Rgb, opacity: number, ground: Rgb) =>
  contrast(blend(text, opacity, ground), blend(face, opacity, ground));

const cases = (Object.keys(BUTTON_CLASS) as ButtonVariant[]).flatMap((variant) =>
  BUTTON_GROUNDS[variant].flatMap((ground) =>
    (["rest", "hover"] as const).map((state) => ({
      variant,
      classes: variantClass(variant, [ground]),
      ground,
      state,
    })),
  ),
);

describe("button contrast, every state on every ground it is placed on", () => {
  it.each(cases)("$variant $state on $ground meets AA", ({ variant, classes, ground, state }) => {
    const restFill = paint(classes, "", "bg");
    const hoverFill = paint(classes, "hover:", "bg");
    const text =
      paint(classes, state === "hover" ? "hover:" : "", "text") ?? paint(classes, "", "text");
    expect(text, `no text colour in "${classes}"`).not.toBeNull();
    const under = surface(restFill, grounds[ground]);
    const face = state === "hover" && hoverFill ? surface(hoverFill, grounds[ground]) : under;
    const opacity = state === "hover" ? hoverOpacity(buttonClass(variant, "", [ground])) : 1;
    const ratio = fadedContrast(token(text!.name), face, opacity, grounds[ground]);
    expect(ratio, `${ratio.toFixed(2)}:1 in "${classes}"`).toBeGreaterThanOrEqual(4.5);
  });

  it("reads the hover fill the way the class writes it", () => {
    expect(paint("hover:bg-secondary/10", "hover:", "bg")).toEqual({
      name: "secondary",
      alpha: 0.1,
    });
    expect(paint("bg-gold hover:bg-white", "", "bg")).toEqual({ name: "gold", alpha: 1 });
    expect(paint("bg-transparent", "", "bg")).toEqual({ name: "transparent", alpha: 0 });
  });

  it("counts the link fade a button without its opt-out would hover at", () => {
    const sheet = (opacity: string) =>
      `a:hover {\n background: red;\n opacity: ${opacity};\n}\n  .text-white {\n --wc-link-fade: 65%;\n}`;
    expect(hoverOpacity("text-navy", sheet("var(--wc-link-fade, 0.5)"))).toBe(0.5);
    expect(hoverOpacity("text-white", sheet("var(--wc-link-fade, 0.5)"))).toBe(0.65);
    expect(hoverOpacity("text-white", sheet("0.7"))).toBe(0.7);
    expect(hoverOpacity("text-white", "a:hover { color: red; }")).toBe(1);
    expect(() => hoverOpacity("text-white", sheet("calc(1 - 0.3)"))).toThrow(/cannot read/);
    expect(() => hoverOpacity("hover:opacity-100 hover:opacity-[.5]")).toThrow(/cannot read/);
    expect(hoverOpacity("bg-gold hover:opacity-100")).toBe(1);
    expect(fadedContrast(token("navy"), token("gold"), 0.55, grounds.white)).toBeLessThan(4.5);
  });

  it("fails the Homes defect: a gold hover at 55% under white text", () => {
    const face = surface({ name: "gold", alpha: 0.55 }, grounds.white);
    expect(contrast(token("white"), face)).toBeLessThan(4.5);
  });
});

describe("where each variant may go", () => {
  const allGrounds = Object.keys(grounds) as Ground[];

  it.each(Object.keys(BUTTON_CLASS) as ButtonVariant[])(
    "%s is listed on exactly the grounds where it passes, so the list is measured, not declared",
    (variant) => {
      const measured = allGrounds.filter((g) => passes(BUTTON_CLASS[variant], g));
      expect([...BUTTON_GROUNDS[variant]].sort()).toEqual(measured.sort());
    },
  );

  it("keeps an editor's pick when it is legible on the slice's ground", () => {
    expect(legibleVariant("outline-light", ["primary"], "gold")).toBe("outline-light");
  });

  it("replaces a pick that is not legible there with the slice's fallback", () => {
    expect(legibleVariant("outline-light", ["white"], "primary")).toBe("primary");
    expect(legibleVariant("primary", ["primary"], "gold")).toBe("gold");
  });

  it("needs a pick to be legible on every ground a band can sit over", () => {
    expect(legibleVariant("white", ["band-over-white", "band-over-black"], "gold")).toBe("white");
    expect(legibleVariant("primary", ["band-over-white", "band-over-black"], "gold")).toBe("gold");
  });

  it("does not trust a fallback that is itself illegible", () => {
    expect(legibleVariant("outline-light", ["white"], "white")).not.toMatch(/white|outline-light/);
  });

  it("reads a hyphenated colour token as one token", () => {
    expect(paint("bg-gold-dark text-navy", "", "bg")).toEqual({ name: "gold-dark", alpha: 1 });
  });

  it("refuses a colour class it cannot read rather than measuring the ground instead", () => {
    expect(() => paint("bg-gold-dark/[.4] text-navy", "", "bg")).toThrow(/cannot read/);
  });
});

describe("focus on the dark grounds", () => {
  const dark: Ground[] = ["primary", "band-over-white", "band-over-black"];

  it.each(
    (Object.keys(BUTTON_CLASS) as ButtonVariant[]).filter((v) =>
      BUTTON_GROUNDS[v].some((g) => dark.includes(g)),
    ),
  )(
    "%s shows a focus outline, not only the white halo, on every dark ground it may sit on",
    (variant) => {
      const classes = BUTTON_CLASS[variant];
      const border = paint(classes, "", "border");
      const edge = border && border.name === "white";
      if (!edge) return;
      const m = /(?:^|\s)focus-visible:outline-([a-z0-9-]+)(?=\s|$)/.exec(classes);
      expect(
        m,
        `"${classes}" relies on the white halo, which merges with its white edge`,
      ).not.toBeNull();
      for (const ground of BUTTON_GROUNDS[variant].filter((g) => dark.includes(g))) {
        expect(contrast(token(m![1]!), grounds[ground])).toBeGreaterThanOrEqual(3);
      }
    },
  );
});

describe("the class a button ends up with", () => {
  const LIGHT: Ground[] = ["white", "light"];

  it("passes on every ground at once when a slice names several, or none", () => {
    // Gold's light-ground hover fails under navy text on the dark grounds, so a
    // button that may sit on both has to take the class that passes on all.
    expect(passes(variantClass("gold", ["white", "primary"]), "white")).toBe(true);
    expect(passes(variantClass("gold", ["white", "primary"]), "primary")).toBe(true);
    for (const ground of BUTTON_GROUNDS.gold)
      expect(passes(variantClass("gold"), ground), `gold on ${ground}`).toBe(true);
  });

  it("only offers a light-ground class where every state passes there", () => {
    for (const [variant, classes] of Object.entries(BUTTON_CLASS_ON_LIGHT)) {
      const placed = LIGHT.filter((g) => BUTTON_GROUNDS[variant as ButtonVariant].includes(g));
      expect(placed.length, `${variant} is placed on no light ground`).toBeGreaterThan(0);
      for (const ground of placed) {
        expect(passes(classes!, ground), `${variant} on ${ground}`).toBe(true);
      }
    }
  });
});
