import { describe, expect, it } from "vitest";

import { intakePayload } from "./intake";

const form = (entries: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
};

const complete = {
  company: "  Acme Mechanical ",
  trade: "HVAC",
  phone: "310.555.0100",
  email: "bids@acme.test",
  license_number: "C-20 123456",
  insurance: "Yes",
  project_size: "5K to 100K",
  prevailing_wage: "No",
  union: "Yes",
};

describe("intakePayload", () => {
  it("carries every field of the intake, the company as the lead's name", () => {
    expect(intakePayload(form(complete))).toEqual({
      name: "Acme Mechanical",
      email: "bids@acme.test",
      phone: "310.555.0100",
      trade: "HVAC",
      license_number: "C-20 123456",
      insurance: "Yes",
      project_size: "5K to 100K",
      prevailing_wage: "No",
      union: "Yes",
    });
  });

  it("keeps each yes/no answer apart from the others", () => {
    const payload = intakePayload(
      form({ ...complete, insurance: "No", prevailing_wage: "Yes", union: "No" }),
    );
    expect([payload.insurance, payload.prevailing_wage, payload.union]).toEqual([
      "No",
      "Yes",
      "No",
    ]);
  });

  it("drops a yes/no value the form never offers, and an unanswered question", () => {
    const payload = intakePayload(form({ company: "Acme", prevailing_wage: "Maybe" }));
    expect(payload.prevailing_wage).toBeUndefined();
    expect(payload.union).toBeUndefined();
  });

  it("caps a field at 500 characters", () => {
    expect(intakePayload(form({ trade: "x".repeat(900) })).trade).toHaveLength(500);
  });
});
