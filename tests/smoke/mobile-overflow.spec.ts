import { test, expect, type Page } from "@playwright/test";
import { measure } from "@reddoorla/maintenance/smoke";
import { publishedRoutes } from "./published-routes";

// No page may be wider than a phone or a tablet, and no text a visitor can see
// may run past the right edge. Ported from medical-solutions-of-texas
// tests/smoke/mobile-overflow.spec.ts (reddoorla/medical-solutions-of-texas#100)
// by way of vineyard-custom-homes (reddoorla/vineyard-custom-homes#108), for
// P1-90 (reddoorla/reddoor-maintenance#1876). On 2026-11-01 the home page was
// 32-41px wider than the screen from 992px to about 1320px (1057px at 1024):
// OurPlan's absolute step panel copies the reference's `width: 100%` inside an
// 8% left padding, so its empty right padding ran past the edge. 1280 is in
// the widths because this one is a desktop defect.
//
// A plain desktop context at the device width, because Chromium's mobile
// emulation zooms the page out to fit and hides the overflow. Three changes
// from MSOT's check. Only text that straddles the edge counts: text wholly past
// it is a closed menu or a carousel slide parked off-screen, not a cut. Text the
// browser does not paint (hidden, or opacity 0) is skipped. And so is a line
// the ancestors that clip it leave nothing of: the sr-only pattern, and a
// slider's parked slides, run past the edge in layout but are never seen. (This
// generalises vineyard-custom-homes#108, which only skipped text inside an
// ancestor clipped to 1px or less; under it a slide parked outside its track's
// window fails, and on this site it fails /, /about-us and
// /services at every width on their testimonial sliders.) A box the visitor
// can scroll (overflow auto or scroll) hides nothing they can scroll to.
//
// measure() is the fleet's shared check (reddoorla/reddoor-maintenance#1934), which
// carries fixture tests for each of these rules.

// Every route the smoke suite already loads, so a page added there is covered
// here too (the placeholder repo's 404 entries are left out).
const ROUTES = publishedRoutes.filter((r) => (r.expectStatus ?? 200) === 200).map((r) => r.path);
const WIDTHS = [320, 390, 768, 820, 1024, 1280];

async function gotoLoaded(page: Page, path: string) {
  const res = await page.goto(path, { waitUntil: "load" });
  // An unpublished page would otherwise measure the error page and pass.
  expect(res?.ok(), `${path} answered ${res?.status()}`).toBe(true);
  // After hydration, which can change layout (the sliders), and which CI's `vite
  // dev` reaches about 2s after `load`.
  await page.locator("html[data-hydrated]").waitFor({ state: "attached", timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);
}

for (const width of WIDTHS) {
  test.describe(`at ${width}px`, () => {
    // Explicit, not inherited from playwright.config.ts: with motion allowed,
    // scroll reveals hold below-the-fold text at opacity 0 at load, and the
    // visibility check would skip it, so a cut there would pass.
    test.use({ viewport: { width, height: 800 }, reducedMotion: "reduce" });

    for (const path of ROUTES) {
      test(`${path} has no horizontal overflow`, { tag: "@smoke" }, async ({ page }) => {
        await gotoLoaded(page, path);
        const { scrollWidth, clientWidth, cut } = await measure(page);
        expect(scrollWidth, `page is wider than ${clientWidth}px`).toBeLessThanOrEqual(clientWidth);
        expect(cut, `text cut off at the ${clientWidth}px edge`).toEqual([]);
      });
    }
  });
}
