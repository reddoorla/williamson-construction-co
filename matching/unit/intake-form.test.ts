import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { INTAKE_FIELDS } from "$lib/intake";

describe("INTAKE_FIELDS against the reference form", () => {
  const html = readFileSync(
    join(process.cwd(), "matching/spec/pages/join-the-team/index.html"),
    "utf8",
  );
  const formHtml = html.split('id="email-form"')[1].split("</form>")[0];
  const labels = [...formHtml.matchAll(/class="form-label"[^>]*>([^<]+)</g)].map((m) =>
    m[1].trim(),
  );

  it("asks the same nine questions, in the same order", () => {
    expect(labels).toEqual([
      "Company Name",
      "Trade",
      "Phone",
      "Email",
      "License Number",
      "Insurance",
      "Project Size",
      "Prevailing Wage",
      "Union",
    ]);
    expect(INTAKE_FIELDS.map((f) => f.label)).toEqual(labels);
  });

  it("names the reference's unlabeled 'Name 6' field for its label", () => {
    expect(formHtml).toContain('data-name="Name 6"');
    expect(INTAKE_FIELDS.find((f) => f.label === "Project Size")?.name).toBe("project_size");
  });

  it("offers the same yes/no questions as radios", () => {
    const radios = [
      ...new Set([...formHtml.matchAll(/type="radio"[^>]*data-name="([^"]+)"/g)].map((m) => m[1])),
    ];
    expect(radios).toEqual(["Insurance", "Prevailing Wage", "Union"]);
    expect(INTAKE_FIELDS.filter((f) => f.kind === "yes-no").map((f) => f.label)).toEqual(radios);
  });
});
