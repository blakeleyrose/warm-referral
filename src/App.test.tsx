/** @vitest-environment jsdom */
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App.tsx";

afterEach(() => {
  cleanup();
});

async function answerWageTheft(income: string) {
  const user = userEvent.setup();
  render(<App />);
  await user.selectOptions(screen.getByLabelText(/Issue/), "wage-theft");
  await user.selectOptions(screen.getByLabelText(/Borough/), "kings");
  await user.selectOptions(screen.getByLabelText(/Language/), "english");
  await user.type(screen.getByLabelText(/Monthly household income/), income);
  return user;
}

describe("referral desk", () => {
  it("lists every fitting group and records a referral without collecting a phone number", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { name: "Referral desk" })).toBeTruthy();
    expect(screen.getByText(/immigration status are not collected/i)).toBeTruthy();

    await user.selectOptions(screen.getByLabelText(/Issue/), "wage-theft");
    await user.selectOptions(screen.getByLabelText(/Borough/), "kings");
    expect(screen.queryByRole("heading", { name: "Brooklyn Wage Clinic" })).toBeNull();

    await user.selectOptions(screen.getByLabelText(/Language/), "english");
    await user.type(screen.getByLabelText(/Monthly household income/), "2000");

    expect(screen.getByRole("heading", { name: "Suggested referrals" })).toBeTruthy();
    expect(screen.getByText("Kind of help only ranks this list. It does not remove a group.")).toBeTruthy();
    await user.click(screen.getByLabelText("Legal services"));

    expect(screen.getByRole("heading", { name: "Brooklyn Wage Clinic" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Citywide Language Line Legal" })).toBeTruthy();
    expect(screen.getAllByText("Provides legal services.").length).toBeGreaterThan(0);
    expect(screen.queryByRole("heading", { name: "Other matches" })).toBeNull();
    expect(screen.getAllByText("Does not take wage theft cases").length).toBeGreaterThan(0);

    await user.click(screen.getAllByRole("button", { name: "Review this referral" })[0]!);
    expect(screen.getByRole("heading", { name: /read this aloud/i })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Record referral" }));
    expect(screen.getByText("Referral recorded. Nothing was emailed.")).toBeTruthy();
    expect(screen.queryByLabelText(/phone/i)).toBeNull();
  });

  it("notes when a suggested group does not offer the kind of help they want", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.selectOptions(screen.getByLabelText(/Issue/), "eviction");
    await user.selectOptions(screen.getByLabelText(/Borough/), "queens");
    await user.selectOptions(screen.getByLabelText(/Language/), "english");
    await user.type(screen.getByLabelText(/Monthly household income/), "2000");
    await user.click(screen.getByLabelText("Legal services"));

    expect(screen.getByText("Note: Community services only, does not provide legal services.")).toBeTruthy();
  });

  it("shows the grant limit when income is too high", async () => {
    await answerWageTheft("3001");

    expect(screen.getByRole("heading", { name: "Citywide Language Line Legal" })).toBeTruthy();
    expect(screen.getByText("Grant stops at $3,000 a month for a household of 1")).toBeTruthy();
  });

  it("returns to the list when the worker goes back", async () => {
    const user = await answerWageTheft("2000");

    await user.click(screen.getAllByRole("button", { name: "Review this referral" })[0]!);
    await user.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.queryByRole("heading", { name: /read this aloud/i })).toBeNull();
    expect(screen.getByRole("heading", { name: "Suggested referrals" })).toBeTruthy();
  });

  it("drops the review when an answer changes", async () => {
    const user = await answerWageTheft("2000");

    await user.click(screen.getAllByRole("button", { name: "Review this referral" })[0]!);
    await user.selectOptions(screen.getByLabelText(/Borough/), "queens");

    expect(screen.queryByRole("heading", { name: /read this aloud/i })).toBeNull();
    expect(screen.queryByRole("button", { name: "Record referral" })).toBeNull();
    expect(screen.getByText("Serves Brooklyn only")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Citywide Language Line Legal" })).toBeTruthy();
  });

  it("lets the worker override an excluded group and name the rule", async () => {
    const user = await answerWageTheft("2000");
    const queens = screen.getByRole("heading", { name: "Queens Tenant Fund" }).closest("article");
    if (queens === null) throw new Error("missing Queens Tenant Fund card");

    await user.click(within(queens).getByRole("button", { name: "Override and refer here" }));
    await user.click(screen.getByRole("button", { name: "Review override" }));

    expect(screen.getByText("You are overriding this rule: Does not take wage theft cases.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Record referral" }));
    expect(screen.getByText("Referral recorded. Nothing was emailed.")).toBeTruthy();
  });
});
