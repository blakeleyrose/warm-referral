import { describe, expect, it } from "vitest";
import { DIRECTORY } from "../data/directory.ts";
import { evaluate, monthlyLimit, serviceLines, splitResults, type Intake } from "./match.ts";

const blank: Intake = {
  issue: "",
  county: "",
  language: "",
  householdSize: 1,
  monthlyIncome: null,
  preference: [],
};

describe("grant matching", () => {
  it("does not match anyone until a rule is answered", () => {
    expect(splitResults(blank).matches).toHaveLength(0);
  });

  it("keeps groups that serve the issue and borough, and names one exclusion", () => {
    const { matches, excluded } = splitResults({
      ...blank,
      issue: "wage-theft",
      county: "kings",
    });
    expect(matches.map((result) => result.organization.name)).toEqual([
      "Brooklyn Wage Clinic",
      "Citywide Language Line Legal",
    ]);
    const queens = excluded.find((result) => result.organization.id === "queens-tenant");
    expect(queens?.failed?.reason).toBe("Does not take wage theft cases");
    expect(queens?.passed).toHaveLength(0);
  });

  it("raises the income ceiling by $400 for each extra person", () => {
    const clinic = DIRECTORY.find((organization) => organization.id === "brooklyn-wage");
    if (clinic === undefined) throw new Error("missing clinic");
    expect(monthlyLimit(clinic, 1)).toBe(3000);
    expect(monthlyLimit(clinic, 3)).toBe(3800);
    const over = evaluate({ ...blank, monthlyIncome: 3001, householdSize: 1 }, clinic);
    expect(over.failed?.reason).toBe("Grant stops at $3,000 a month for a household of 1");
    const under = evaluate({ ...blank, monthlyIncome: 3500, householdSize: 3 }, clinic);
    expect(under.failed).toBeNull();
  });

  it("ranks a lawyer first without dropping community groups", () => {
    const { matches } = splitResults({
      ...blank,
      issue: "eviction",
      county: "queens",
      preference: ["lawyer"],
    });
    expect(matches.map((result) => result.organization.name)).toEqual([
      "Citywide Language Line Legal",
      "Queens Tenant Fund",
    ]);
  });

  it("names the service they asked for, and notes when the group offers the other kind", () => {
    expect(serviceLines("lawyer", ["lawyer"])).toEqual(["Provides legal services."]);
    expect(serviceLines("community", ["lawyer"])).toEqual([
      "Note: Community services only, does not provide legal services.",
    ]);
    expect(serviceLines("lawyer", ["community"])).toEqual([
      "Note: Legal services only, does not provide community services.",
    ]);
    expect(serviceLines("lawyer", ["lawyer", "community"])).toEqual([
      "Provides legal services.",
      "Note: Legal services only, does not provide community services.",
    ]);
    expect(serviceLines("community", ["community", "lawyer"])).toEqual([
      "Provides community services.",
      "Note: Community services only, does not provide legal services.",
    ]);
  });
});
