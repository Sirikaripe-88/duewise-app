import { describe, expect, it } from "vitest";

import { monthlyCommitment, monthlyEquivalent, upcomingWithin, type Payment } from "@/lib/payments";

function payment(id: string, dueDate: string): Payment {
  return { id, name: id, provider: "", category: "bill", amount: 100, dueDate, frequency: "monthly", autopay: false };
}

describe("monthly recurring commitments", () => {
  it("spreads each billing cycle over a month", () => {
    expect(monthlyEquivalent({ amount: 500, frequency: "monthly" })).toBe(500);
    expect(monthlyEquivalent({ amount: 3000, frequency: "quarterly" })).toBe(1000);
    expect(monthlyEquivalent({ amount: 1200, frequency: "yearly" })).toBe(100);
    expect(monthlyEquivalent({ amount: 120, frequency: "weekly" })).toBe(520);
  });

  it("leaves one-time payments out of the monthly total", () => {
    expect(
      monthlyCommitment([
        { amount: 500, frequency: "monthly" },
        { amount: 9000, frequency: "one-time" },
        { amount: 1200, frequency: "yearly" },
      ]),
    ).toBe(600);
  });
});

describe("upcoming payments", () => {
  it("includes today through the last day of the window, soonest first, and skips overdue", () => {
    const result = upcomingWithin(
      [
        payment("day30", "2026-01-31"),
        payment("day31", "2026-02-01"),
        payment("overdue", "2025-12-31"),
        payment("today", "2026-01-01"),
      ],
      30,
      "2026-01-01",
    );
    expect(result.map((item) => item.id)).toEqual(["today", "day30"]);
  });
});
