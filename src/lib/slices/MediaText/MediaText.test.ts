import { render } from "@testing-library/svelte";
import { describe, it, expect } from "vitest";
import type { Content } from "@prismicio/client";
import MediaText from "./index.svelte";

function makeSlice(variation: "imageRight" | "imageLeft") {
  return {
    slice_type: "media_text",
    variation,
    primary: {
      heading: [{ type: "heading2", text: "Amenities", spans: [] }],
      body: [{ type: "paragraph", text: "A resort-style pool.", spans: [] }],
      media: {
        url: "https://img.example/pool.jpg",
        alt: "Pool",
        dimensions: { width: 800, height: 600 },
      },
    },
    items: [],
  } as unknown as Content.MediaTextSlice;
}

/** The CSS `order` an element has at `lg`: its `lg:order-*`, else its bare `order-*`, else 0. */
function lgOrder(el: Element | null): number {
  const words: Record<string, number> = { first: -9999, last: 9999, none: 0 };
  let bare = 0;
  for (const cls of el?.classList ?? []) {
    if (/^(max-(sm|md|lg)|xl|2xl):/.test(cls)) continue; // not at `lg`
    const m = /^(lg:)?(-?)order-(?:(first|last|none)|(\d+)|\[(-?\d+)\])$/.exec(cls);
    if (m) {
      const order = m[3] ? words[m[3]] : Number(m[4] ?? m[5]) * (m[2] ? -1 : 1);
      if (m[1]) return order;
      bare = order;
    } else if (/(^|:)!?-?order-/.test(cls)) throw new Error(`cannot read the order "${cls}" sets`);
  }
  return bare;
}

describe("lgOrder", () => {
  it.each([
    ["lg:order-first", -9999],
    ["lg:order-last", 9999],
    ["lg:order-none", 0],
    ["lg:order-2", 2],
    ["lg:-order-2", -2],
    ["lg:order-[3]", 3],
    ["lg:order-[-3]", -3],
    ["order-5 p-4", 5],
    ["order-last lg:order-1", 1],
    ["p-4", 0],
    ["max-lg:order-first xl:order-last lg:order-1", 1],
  ])("reads %s as %i", (classes, order) => {
    const el = document.createElement("div");
    el.className = classes;
    expect(lgOrder(el)).toBe(order);
  });

  it.each(["lg:order-(--mine)", "md:order-2", "!order-last"])(
    "refuses %s, rather than calling it 0",
    (cls) => {
      const el = document.createElement("div");
      el.className = cls;
      expect(() => lgOrder(el)).toThrow(/cannot read/);
    },
  );
});

describe("MediaText slice", () => {
  it("renders heading, body, and image with alt", () => {
    const { getByRole } = render(MediaText, {
      props: { slice: makeSlice("imageRight") },
    });
    expect(getByRole("heading", { level: 2 }).textContent).toContain("Amenities");
    expect(getByRole("img").getAttribute("alt")).toBe("Pool");
  });

  it("puts the media ahead of the copy on large screens for imageLeft", () => {
    // The editor's imageLeft choice must change the desktop order: the media
    // column's lg:order sorts before the copy column's. A relation between the
    // two columns, not a pinned value.
    const { container } = render(MediaText, {
      props: { slice: makeSlice("imageLeft") },
    });
    const media = container.querySelector(".mt-media");
    const copy = container.querySelector(".mt-copy");
    expect(media).not.toBeNull();
    expect(copy).not.toBeNull();
    expect(lgOrder(media)).toBeLessThan(lgOrder(copy));
  });
});
