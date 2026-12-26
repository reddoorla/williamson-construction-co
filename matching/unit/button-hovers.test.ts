import { describe, expect, it } from "vitest";

import { BUTTON_BASE, BUTTON_CLASS, buttonClass, type Ground } from "$lib/button-styles";

// The classes the reference's stylesheet prescribes. Whether each state passes
// AA is the gate's business: src/lib/button-styles.test.ts.
describe("hover states the reference's stylesheet prescribes", () => {
  const LIGHT: Ground[] = ["white", "light"];
  const DARK: Ground[] = ["primary", "band-over-white", "band-over-black"];

  it("never lets the reference's a:hover fade reach a button (.button-default:hover opacity 1)", () => {
    expect(BUTTON_BASE.split(" ")).toContain("hover:opacity-100");
  });

  it("gives gold the reference's hover, gold at 55%, on white and light grounds only", () => {
    for (const ground of LIGHT)
      expect(buttonClass("gold", "", [ground]).split(" ")).toContain("hover:bg-gold/55");
    for (const ground of DARK)
      expect(buttonClass("gold", "", [ground])).not.toContain("hover:bg-gold/55");
    expect(buttonClass("gold", "", ["white", "primary"])).not.toContain("hover:bg-gold/55");
    expect(buttonClass("gold")).not.toContain("hover:bg-gold/55");
  });

  it("has the transparent primary button of .bg-color-transparent.text-color-primary, hover primary at 10%", () => {
    expect(BUTTON_CLASS["ghost-primary"].split(" ")).toEqual(
      expect.arrayContaining(["bg-transparent", "text-primary", "hover:bg-primary/10"]),
    );
  });

  it.each([
    ["outline-light", "hover:bg-white/10"],
    ["primary", "hover:bg-primary/80"],
    ["outline-primary", "hover:bg-primary/15"],
  ] as const)("%s hovers as the reference's matching variant does (%s)", (variant, hover) => {
    expect(BUTTON_CLASS[variant].split(" ")).toContain(hover);
  });
});
