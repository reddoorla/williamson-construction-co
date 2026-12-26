import { expect, type Locator, type Page } from "@playwright/test";

/** In-page source: a CSS colour as [r, g, b, alpha, over white, over black]. */
export const PIXEL = `(c) => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  const on = (ground) => {
    ctx.globalAlpha = 1;
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, 1, 1);
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  };
  const white = on("#ffffff");
  const black = on("#000000");
  const alpha = 1 - (white[0] - black[0]) / 255;
  const rgb = black.map((k) => (alpha > 0 ? k / alpha : 0));
  return [...rgb.map((k) => Math.round(k)), Math.round(alpha * 100) / 100, white, black];
}`;

/** Hover `el` where it is topmost, and wait until what that started has finished. */
export async function hovered(page: Page, el: Locator) {
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(0, 0);
  await el.scrollIntoViewIfNeeded();
  const point = await el.evaluate((e) => {
    const r = e.getBoundingClientRect();
    for (let y = r.top + 2; y < r.bottom - 1; y += 3) {
      for (let x = r.left + 2; x < r.right - 1; x += 3) {
        const hit = document.elementFromPoint(x, y);
        if (hit === e || e.contains(hit)) return { x, y };
      }
    }
    return null;
  });
  expect(point, "no point on the element is topmost").not.toBeNull();
  await page.mouse.move(point!.x, point!.y);
  await expect
    .poll(async () => el.evaluate((e) => e.matches(":hover")), { timeout: 3000 })
    .toBe(true);
  // A signal, not a sleep: every transition the hover started has finished.
  await el.evaluate(async (e) => {
    const all = [e, ...e.querySelectorAll("*")].flatMap((n) => n.getAnimations());
    await Promise.all(all.map((a) => a.finished.catch(() => {})));
  });
}
