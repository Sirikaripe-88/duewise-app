import { describe, expect, it } from "vitest";

import { afterMarkedPaid, canMarkPaid, monthlyCommitment, monthlyEquivalent, nextDueDate, upcomingWithin, type Payment } from "@/lib/payments";

function payment(id: string, dueDate: string): Payment {
  return { id, name: id, provider: "", category: "bill", amount: 100, dueDate, frequency: "monthly", autopay: false, status: "active" };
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

describe("marking a payment as paid", () => {
  it("moves the due date on by exactly one billing cycle", () => {
    expect(nextDueDate("2026-12-15", "weekly")).toBe("2026-12-22");
    expect(nextDueDate("2026-12-15", "monthly")).toBe("2027-01-15");
    expect(nextDueDate("2026-12-15", "quarterly")).toBe("2027-03-15");
    expect(nextDueDate("2026-12-15", "yearly")).toBe("2027-12-15");
    expect(nextDueDate("2026-12-15", "one-time")).toBeNull();
  });

  // The same values the database's mark_payment_paid function produces for these dates.
  it("keeps to the last day of a shorter month instead of rolling into the next one", () => {
    expect(nextDueDate("2027-01-31", "monthly")).toBe("2027-02-28");
    expect(nextDueDate("2028-01-31", "monthly")).toBe("2028-02-29");
    expect(nextDueDate("2027-03-31", "monthly")).toBe("2027-04-30");
    expect(nextDueDate("2027-12-31", "monthly")).toBe("2028-01-31");
    expect(nextDueDate("2027-11-30", "quarterly")).toBe("2028-02-29");
    expect(nextDueDate("2027-08-31", "quarterly")).toBe("2027-11-30");
    expect(nextDueDate("2028-02-29", "yearly")).toBe("2029-02-28");
  });

  it("keeps a recurring bill active and due next cycle", () => {
    expect(afterMarkedPaid(payment("rent", "2026-12-01"))).toMatchObject({ status: "active", dueDate: "2027-01-01" });
  });

  it("completes a one-time payment", () => {
    const paid = afterMarkedPaid({ ...payment("deposit", "2026-12-01"), frequency: "one-time" });
    expect(paid).toMatchObject({ status: "completed", dueDate: "2026-12-01" });
    expect(canMarkPaid(paid)).toBe(false);
  });

  it("counts one more instalment and moves to the next due date", () => {
    const paid = afterMarkedPaid({ ...payment("phone", "2026-12-20"), category: "instalment", instalment: { paid: 5, total: 12 } });
    expect(paid).toMatchObject({ status: "active", dueDate: "2027-01-20", instalment: { paid: 6, total: 12 } });
  });

  it("completes the plan on the final instalment and never counts past the total", () => {
    const last = afterMarkedPaid({ ...payment("phone", "2026-12-20"), category: "instalment", instalment: { paid: 11, total: 12 } });
    expect(last).toMatchObject({ status: "completed", instalment: { paid: 12, total: 12 } });
    expect(afterMarkedPaid(last)).toEqual(last);
    const full: Payment = { ...payment("laptop", "2026-12-20"), category: "instalment", instalment: { paid: 9, total: 9 } };
    expect(canMarkPaid(full)).toBe(false);
    expect(afterMarkedPaid(full).instalment).toEqual({ paid: 9, total: 9 });
  });
});
