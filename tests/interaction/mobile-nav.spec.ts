import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

const box = (page: Page, selector: string) =>
  page.locator(selector).evaluate((e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return {
      top: Math.round(r.top),
      bottom: Math.round(r.bottom),
      height: Math.round(r.height),
      width: Math.round(r.width),
      visibility: s.visibility,
      background: s.backgroundColor,
      transform: s.transform,
    };
  });

async function open(page: Page) {
  const button = page.getByRole("button", { name: "Menu" });
  await expect(async () => {
    if ((await button.getAttribute("aria-expanded")) !== "true") await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
  }).toPass({ timeout: 20000 });
  return button;
}

test("closed, the panel sits 15rem up behind the bar and is hidden (.mobile-nav)", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const panel = await box(page, "#wc-menu");
  expect(panel.visibility).toBe("hidden");
  expect(panel.top).toBe(64 - 240);
  await expect(page.locator("#wc-menu a").filter({ visible: true })).toHaveCount(0);
});

test("open, it is the reference's 208px white panel of four 52px links under the 64px bar", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await open(page);
  await expect.poll(async () => (await box(page, "#wc-menu")).top, { timeout: 3000 }).toBe(64);
  const panel = await box(page, "#wc-menu");
  const header = await box(page, "header");
  expect(panel).toMatchObject({ top: 64, height: 208, width: header.width, visibility: "visible" });
  expect(panel.background).toBe("rgb(255, 255, 255)");

  const links = page.locator("#wc-menu a");
  await expect(links).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    const m = await links.nth(i).evaluate((e) => {
      const r = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      return {
        height: Math.round(r.height),
        centre: (() => {
          const p = e.parentElement!.getBoundingClientRect();
          return Math.abs(Math.round(r.left + r.width / 2 - (p.left + p.width / 2)));
        })(),
        size: s.fontSize,
        weight: s.fontWeight,
        color: s.color,
        padding: s.padding,
      };
    });
    expect(m).toEqual({
      height: 52,
      centre: 0,
      size: "19.2px",
      weight: "500",
      color: "rgb(0, 74, 128)",
      padding: "16px",
    });
  }
});

test("the icons cross-fade: menu out, close in (.open-nav, .close-nav)", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const [menu, close] = [
    page.locator('button[aria-controls="wc-menu"] img').nth(0),
    page.locator('button[aria-controls="wc-menu"] img').nth(1),
  ];
  await expect(menu).toHaveCSS("opacity", "1");
  await expect(close).toHaveCSS("opacity", "0");
  await open(page);
  await expect(menu).toHaveCSS("opacity", "0");
  await expect(close).toHaveCSS("opacity", "1");
});

test(
  "the Menu button is at least the 24px WCAG target and holds the close icon",
  { tag: "@smoke" },
  async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await open(page);
    const close = page.locator('button[aria-controls="wc-menu"] img').nth(1);
    // The Menu button is on every page at phone width. Its size is the design's
    // to change, so this is a floor, WCAG 2.5.8's 24px target size, not the 64px
    // comp value; and the close icon only has to land on the button, not on a
    // px spot. axe's target-size rule runs at desktop, where the button is hidden.
    const button = (await page.getByRole("button", { name: "Menu" }).boundingBox())!;
    expect(button.width, "Menu button width under the 24px target floor").toBeGreaterThanOrEqual(
      24,
    );
    expect(button.height, "Menu button height under the 24px target floor").toBeGreaterThanOrEqual(
      24,
    );
    const icon = (await close.boundingBox())!;
    expect(icon.x).toBeGreaterThanOrEqual(button.x - 0.5);
    expect(icon.y).toBeGreaterThanOrEqual(button.y - 0.5);
    expect(icon.x + icon.width).toBeLessThanOrEqual(button.x + button.width + 0.5);
    expect(icon.y + icon.height).toBeLessThanOrEqual(button.y + button.height + 0.5);
  },
);

test(
  "Tab past the last menu link closes the menu, so the next control is not under it",
  {
    tag: "@smoke",
  },
  async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const button = await open(page);
    await expect(page.locator("#wc-menu a").first()).toBeVisible();
    await button.focus();
    await expect(button).toBeFocused();
    // Every link the panel holds, read off the page: a link added to the menu is
    // not a defect, and the last one is what Tab has to get past.
    const links = page.locator("#wc-menu a");
    const count = await links.count();
    expect(count, "the open menu holds links").toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await page.keyboard.press("Tab");
      await expect(links.nth(i)).toBeFocused();
    }
    await page.keyboard.press("Tab");
    const where = await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 120));
    await expect(button, `focus went to ${where}`).toHaveAttribute("aria-expanded", "false");
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const nav = document.querySelector("#wc-menu") as HTMLElement;
            if (getComputedStyle(nav).visibility === "hidden") return false;
            const p = nav.getBoundingClientRect();
            const f = (document.activeElement as HTMLElement).getBoundingClientRect();
            return !(
              p.bottom <= f.top ||
              p.top >= f.bottom ||
              p.right <= f.left ||
              p.left >= f.right
            );
          }),
        { timeout: 1500, message: "the painted panel still overlaps the focused control" },
      )
      .toBe(false);
  },
);

test(
  "a click on the page closes the open menu (ledgered deviation: the reference keeps it open)",
  {
    tag: "@smoke",
  },
  async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const button = await open(page);
    await expect(page.locator("#wc-menu a").first()).toBeVisible();
    // A spot of `main` with nothing interactive under it: a click on a link
    // would close the menu by moving focus to the link (and navigate away),
    // which is not the behaviour this names. Found, not hard-coded, so a content
    // edit cannot put a link at a fixed point.
    const spot = await page.evaluate(() => {
      for (let y = 400; y < 840; y += 10)
        for (let x = 20; x < 370; x += 10) {
          const e = document.elementFromPoint(x, y);
          if (
            e &&
            e.closest("main") &&
            !e.closest(
              "a, button, input, select, textarea, label, video, iframe, [tabindex]:not(main)",
            )
          )
            return { x, y };
        }
      return null;
    });
    expect(spot, "a plain spot of main to click").not.toBeNull();
    const url = page.url();
    await page.mouse.click(spot!.x, spot!.y);
    expect(page.url(), "the click navigated instead of landing on plain content").toBe(url);
    await expect(button).toHaveAttribute("aria-expanded", "false");
  },
);

test("the toggle fades to 0.6 on hover (.open-nav:hover, .close-nav:hover)", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const button = page.getByRole("button", { name: "Menu" });
  const icons = button.locator("span").first();
  await button.hover();
  await expect(icons).toHaveCSS("opacity", "0.6");
});

test.describe("with motion allowed", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test(
    "the panel slides for 500ms (TRANSFORM_MOVE, ease) and the icons fade on the IX2 timings",
    { tag: "@nightly" },
    async ({ page }) => {
      await page.goto("/", { waitUntil: "networkidle" });
      const panel = page.locator("#wc-menu");
      const [menu, close] = [
        page.locator('button[aria-controls="wc-menu"] img').nth(0),
        page.locator('button[aria-controls="wc-menu"] img').nth(1),
      ];
      const button = page.getByRole("button", { name: "Menu" });
      await expect(async () => {
        await button.click();
        await expect(button).toHaveAttribute("aria-expanded", "true", { timeout: 300 });
      }).toPass({ timeout: 20000 });
      const tops: number[] = [];
      for (let i = 0; i < 6; i++) {
        tops.push((await box(page, "#wc-menu")).top);
        await page.waitForTimeout(80);
      }
      expect(
        tops.some((t) => t > -176 && t < 64),
        `mid-slide positions ${tops}`,
      ).toBe(true);
      await expect.poll(async () => (await box(page, "#wc-menu")).top).toBe(64);

      const timing = async (l: typeof panel, prop: string) =>
        l.evaluate((e, prop) => {
          const s = getComputedStyle(e);
          const props = s.transitionProperty.split(",").map((p) => p.trim());
          const i = props.indexOf(prop);
          const at = (list: string) => list.split(",").map((p) => p.trim())[i];
          return i < 0
            ? null
            : `${at(s.transitionDuration)} ${at(s.transitionTimingFunction)} ${at(s.transitionDelay)}`;
        }, prop);
      expect(await timing(panel, "translate")).toBe("0.5s ease 0s");
      expect(await timing(menu, "opacity")).toBe("0.5s ease 0s");
      expect(await timing(close, "opacity")).toBe("0.7s ease 0.2s");
      await expect(close).toHaveCSS("opacity", "1");

      await button.click();
      await expect(button).toHaveAttribute("aria-expanded", "false");
      expect(await timing(close, "opacity")).toBe("0.7s ease 0s");
      expect(await timing(menu, "opacity")).toBe("0.5s ease 0.9s");
      await page.waitForTimeout(600);
      expect(Number(await menu.evaluate((e) => getComputedStyle(e).opacity))).toBe(0);
      await expect(menu).toHaveCSS("opacity", "1", { timeout: 3000 });
      await expect.poll(async () => (await box(page, "#wc-menu")).top).toBe(64 - 240);
    },
  );

  test(
    "Tab straight after closing goes on into the page, never into the sliding panel",
    {
      tag: "@smoke",
    },
    async ({ page }) => {
      await page.goto("/", { waitUntil: "networkidle" });
      const button = await open(page);
      await button.focus();
      await page.keyboard.press("Escape");
      await expect(button).toHaveAttribute("aria-expanded", "false");
      await page.keyboard.press("Tab");
      const inPanel = await page.evaluate(() => !!document.activeElement?.closest("#wc-menu"));
      expect(inPanel).toBe(false);
    },
  );
});
