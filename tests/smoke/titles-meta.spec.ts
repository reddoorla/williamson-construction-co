import { test, expect } from "@playwright/test";
import { publishedRoutes } from "./published-routes";

// Every page a visitor (or a search engine) can land on has its own <title> and
// meta description, and no two pages share either. This is the rule the
// cockpit's nightly browser audit holds the live site to ("page titles or meta
// descriptions missing or duplicated"): /privacy shipped with no description,
// or with the site default that the home page also carries, because it is a
// code route with no Prismic meta fields, and only the cockpit noticed
// (reddoor-workspace P1-160). It reads the server-rendered head, which is what
// a crawler sees, so it needs no hydration wait.

const pages = publishedRoutes.filter((r) => (r.expectStatus ?? 200) === 200);

function headOf(html: string) {
  const title = /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1]?.trim() ?? "";
  // Attribute values are matched whole: Svelte leaves a `>` inside one as it is.
  const metas = html.match(/<meta\s(?:[^>"]|"[^"]*")*>/gi) ?? [];
  const tag = metas.find((m) => /\sname="description"/i.test(m)) ?? "";
  const description = /content="([^"]*)"/i.exec(tag)?.[1]?.trim() ?? "";
  return { title, description };
}

/** Two values a reader would call the same: case and spacing do not tell pages apart. */
const same = (value: string) => value.toLowerCase().replace(/\s+/g, " ").trim();

test("the head reader takes a description with a > in it whole", { tag: "@smoke" }, () => {
  const html = `<title>T</title><meta name="viewport" content="x"><meta name="description" content="3 > 2, always">`;
  expect(headOf(html)).toEqual({ title: "T", description: "3 > 2, always" });
  expect(headOf(`<meta content="a > b" name="description"/>`).description).toBe("a > b");
  expect(headOf(`<title>T</title><meta name="robots" content="noindex">`).description).toBe("");
});

test("titles that differ only in case or spacing count as shared", { tag: "@smoke" }, () => {
  expect(same("Projects")).toBe(same(" projects\n"));
  expect(same("Projects")).not.toBe(same("Services"));
});

test(
  "every page has a title and a meta description, and no two pages share either",
  { tag: "@smoke" },
  async ({ request }) => {
    const titles = new Map<string, string>();
    const descriptions = new Map<string, string>();
    const problems: string[] = [];
    for (const route of pages) {
      const response = await request.get(route.path);
      expect(response.status(), `HTTP status for ${route.path}`).toBe(200);
      const { title, description } = headOf(await response.text());
      if (!title) problems.push(`${route.path}: empty title`);
      if (!description) problems.push(`${route.path}: missing meta description`);
      for (const [kind, value, seen] of [
        ["title", title, titles],
        ["description", description, descriptions],
      ] as const) {
        if (!value) continue;
        const other = seen.get(same(value));
        if (other) problems.push(`duplicate ${kind} "${value}": ${other} + ${route.path}`);
        else seen.set(same(value), route.path);
      }
    }
    expect(
      pages.map((r) => r.path),
      "pages checked",
    ).toContain("/privacy");
    expect(problems).toEqual([]);
  },
);
