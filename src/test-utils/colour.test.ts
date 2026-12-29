import { describe, expect, it } from "vitest";
import { borderColours, groundOf } from "./colour";

const el = (classes: string, parent?: Element) => {
  const node = document.createElement("div");
  node.className = classes;
  parent?.append(node);
  return node;
};

describe("a colour behind a variant", () => {
  it.each(["hover", "focus-visible", "disabled", "aria-invalid", "group-hover", "peer-focus/name"])(
    "%s: is an interaction, so the resting colour is the class without it",
    (variant) => {
      const [border, ...rest] = borderColours(el(`border-black ${variant}:border-white`));
      expect(border.name).toBe("border-black");
      expect(rest).toEqual([]);
    },
  );

  // These describe the element as it renders, so the colour behind one can be the
  // colour a visitor sees. Skipping it passed `last:border-dark` at 1:1 (#43).
  it.each([
    ..."first last only odd even empty enabled optional required read-only".split(" "),
    ..."placeholder-shown open target checked motion-safe".split(" "),
    ..."not-last data-open data-[state=open] group-last peer-optional".split(" "),
  ])("%s: can match at rest, so it is refused by name", (variant) => {
    const cls = `${variant}:border-black`;
    expect(() => borderColours(el(cls))).toThrow(cls);
  });
});

describe("a colour set by an arbitrary property", () => {
  it.each([
    "[border-color:red]",
    "[border:1px_solid_red]",
    "[border-top-color:red]",
    "[color:red]",
  ])("%s is refused by name", (cls) => {
    expect(() => borderColours(el(cls))).toThrow(cls);
  });
});

describe("a ground that is a picture", () => {
  // Skipped, the ground fell through to the ancestor's and was measured instead (#45).
  it.each([
    "bg-linear-to-b",
    "bg-linear-45",
    "bg-gradient-to-r",
    "bg-radial",
    "bg-radial-[at_50%_75%]",
    "bg-conic/decreasing",
    "bg-[url(/x.jpg)]",
    "bg-[image:var(--hero)]",
    "bg-(image:--hero)",
    "bg-(url:--hero)",
    "[background-image:url(/x.jpg)]",
    "[background:linear-gradient(red,blue)]",
    "[background-color:red]",
    "bg-[linear-gradient(red,blue)]",
    "from-black",
    "via-black",
    "to-black",
    "lg:bg-[url(/x.jpg)]",
  ])("%s is refused by name", (cls) => {
    expect(() => groundOf(el(cls, el("bg-black")))).toThrow(cls);
  });

  it("is refused over a colour of its own too, because the picture paints on top of it", () => {
    expect(() => groundOf(el("bg-black bg-linear-to-b from-white to-white"))).toThrow(/bg-linear/);
  });

  it("does not matter on hover, or behind an opaque element", () => {
    expect(groundOf(el("bg-black hover:bg-linear-to-b")).name).toBe("bg-black");
    expect(groundOf(el("bg-black", el("bg-[url(/x.jpg)]"))).name).toBe("bg-black");
  });

  it("leaves alone the bg- utilities that paint nothing", () => {
    expect(groundOf(el("bg-cover bg-center bg-no-repeat bg-none", el("bg-black"))).name).toBe(
      "bg-black",
    );
  });
});
