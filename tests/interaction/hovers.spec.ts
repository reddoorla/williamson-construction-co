import { expect, test, type Locator, type Page } from "@playwright/test";
import { hovered, PIXEL } from "./hover";

test.use({ viewport: { width: 1440, height: 900 } });

async function css(el: Locator, prop: string) {
  return el.evaluate(
    (e, [prop, pixel]) => {
      const value = getComputedStyle(e).getPropertyValue(prop).trim();
      if (!/color/.test(prop)) return value;
      return (0, eval)(pixel)(value);
    },
    [prop, PIXEL] as const,
  );
}

const paint = (page: Page, color: string) =>
  page.evaluate(([color, pixel]) => (0, eval)(pixel)(color), [color, PIXEL] as const);

async function expectColor(page: Page, el: Locator, prop: string, expected: string, what = "") {
  const got = (await css(el, prop)) as unknown as [
    number,
    number,
    number,
    number,
    number[],
    number[],
  ];
  const want = (await paint(page, expected)) as [
    number,
    number,
    number,
    number,
    number[],
    number[],
  ];
  const off = [0, 1, 2].flatMap((k) => [
    Math.abs(got[4][k] - want[4][k]),
    Math.abs(got[5][k] - want[5][k]),
  ]);
  expect(
    Math.max(...off),
    `${what} ${prop} ${JSON.stringify(got.slice(0, 4))} vs ${expected}`,
  ).toBeLessThanOrEqual(2);
}

type ButtonCase = [path: string, slice: string, label: string, bg: string, reference: string];

const BUTTONS: ButtonCase[] = [
  ["/", "cta_block", "Contact", "rgba(198, 166, 71, 0.55)", ".button-default:hover"],
  [
    "/join-the-team",
    "employee_application",
    "Employee Application",
    "rgba(198, 166, 71, 0.55)",
    ".button-default:hover",
  ],
  ["/join-the-team", "intake_form", "Submit", "rgba(198, 166, 71, 0.55)", ".button-default:hover"],
  ["/", "page_hero", "Contact", "#ffffff", ".button-default:hover (a11y substitute on blue)"],
  [
    "/",
    "page_hero",
    "Services",
    "rgba(255, 255, 255, 0.1)",
    ".button-default.white-outline.ml-8:hover",
  ],
  [
    "/",
    "our_plan",
    "Services",
    "rgba(255, 255, 255, 0.1)",
    ".button-default.bg-color-transparent.ml-8:hover",
  ],
  [
    "/",
    "sector_feature",
    "Contact",
    "rgba(0, 74, 128, 0.8)",
    ".button-default.bg-color-primary.mr-8:hover",
  ],
  [
    "/",
    "sector_feature",
    "Services",
    "rgba(0, 74, 128, 0.15)",
    ".button-default.bg-color-white.ml-8:hover",
  ],
  [
    "/",
    "cta_block",
    "About",
    "rgba(0, 74, 128, 0.1)",
    ".button-default.bg-color-transparent.text-color-primary:hover",
  ],
];

for (const [path, slice, label, bg, reference] of BUTTONS) {
  test(`${path} ${slice} "${label}" hovers as ${reference}`, async ({ page }) => {
    await page.goto(path);
    const button = page
      .locator(`[data-slice-type="${slice}"]`)
      .getByRole(label === "Submit" ? "button" : "link", { name: label, exact: true })
      .first();
    await hovered(page, button);
    await expectColor(page, button, "background-color", bg, label);
    expect(await css(button, "opacity")).toBe("1");
  });
}

test("slider arrows fade to 0.8 on hover with no fill (.icon-2:hover)", async ({ page }) => {
  await page.goto("/services");
  const next = page.locator('[data-slice-type="phase_slider"]').getByLabel("Next slide");
  await hovered(page, next);
  expect(await css(next, "opacity")).toBe("0.8");
  await expectColor(page, next, "background-color", "transparent", "next arrow");

  await next.click();
  const previous = page.locator('[data-slice-type="phase_slider"]').getByLabel("Previous slide");
  await expect(previous).not.toHaveAttribute("aria-disabled", "true");
  await hovered(page, previous);
  expect(await css(previous, "opacity"), "the left arrow is .icon, which has no hover").toBe("1");
});

test("a phase bubble does not fade on hover (.number-bubble:hover opacity 1)", async ({ page }) => {
  await page.goto("/services");
  const bubble = page.locator('[data-slice-type="phase_bubbles"] a').first();
  await hovered(page, bubble);
  expect(await css(bubble, "opacity")).toBe("1");
});

test.describe("with motion allowed", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test(
    "the plan's shapes and discs fade to 0.6 on hover (inline polygon, circle, rect:hover)",
    { tag: "@nightly" },
    async ({ page }) => {
      await page.goto("/");
      const plan = page.locator('[data-slice-type="our_plan"] svg');
      const transition = (l: Locator) =>
        l.evaluate((e) => {
          const c = getComputedStyle(e);
          return `${c.transitionProperty} ${c.transitionDuration} ${c.transitionTimingFunction}`;
        });
      expect(
        await transition(plan.locator("polygon").first()),
        "the reference's script sets fill 400ms inline",
      ).toBe("fill 0.4s ease");
      expect(await transition(plan.locator("circle").first())).toBe("opacity 0.4s ease");
      for (const shape of [plan.locator("polygon").first(), plan.locator("circle").first()]) {
        await hovered(page, shape);
        expect(await css(shape, "opacity")).toBe("0.6");
      }
    },
  );
});
