import { describe, expect, it } from "vitest";

import { activityFromRow, paymentFromRow, paymentToInsert, paymentToUpdate, type ActivityRow, type PaymentRow } from "@/lib/payment-rows";

const row: PaymentRow = {
  id: "11111111-1111-1111-1111-111111111111",
  user_id: "22222222-2222-2222-2222-222222222222",
  name: "Car Loan",
  provider: "HDFC Bank",
  category: "instalment",
  amount: 14250,
  due_date: "2026-12-15",
  frequency: "monthly",
  autopay: true,
  instalment_paid: 18,
  instalment_total: 60,
  notes: null,
  status: "active",
  created_at: "2026-12-01T00:00:00Z",
  updated_at: "2026-12-01T00:00:00Z",
};

describe("database rows to app shapes", () => {
  it("maps a payment row's snake_case fields to a Payment", () => {
    expect(paymentFromRow(row)).toEqual({
      id: row.id,
      name: "Car Loan",
      provider: "HDFC Bank",
      category: "instalment",
      amount: 14250,
      dueDate: "2026-12-15",
      frequency: "monthly",
      autopay: true,
      status: "active",
      instalment: { paid: 18, total: 60 },
    });
  });

  it("leaves instalment progress off payments that have none", () => {
    const bill = paymentFromRow({ ...row, category: "bill", provider: null, instalment_paid: null, instalment_total: null });
    expect(bill).not.toHaveProperty("instalment");
    expect(bill.provider).toBe("Added manually");
  });

  it("maps an activity row to an Activity", () => {
    const activity: ActivityRow = {
      id: "a", user_id: row.user_id, payment_id: null, payment_name: "Piped Gas", category: "bill",
      amount: 742, paid_on: "2026-12-12", method: "UPI", status: "paid", created_at: "2026-12-12T00:00:00Z",
    };
    expect(activityFromRow(activity)).toEqual({
      id: "a", name: "Piped Gas", category: "bill", amount: 742, paidOn: "2026-12-12", method: "UPI", status: "paid",
    });
  });

  it("maps a completed payment and refuses an unknown status", () => {
    expect(paymentFromRow({ ...row, status: "completed" }).status).toBe("completed");
    expect(() => paymentFromRow({ ...row, status: "cancelled" })).toThrow();
  });

  it("refuses a row with a category the app does not know", () => {
    expect(() => paymentFromRow({ ...row, category: "loan" })).toThrow();
  });
});

describe("saving a new payment", () => {
  it("writes the signed-in user's id as the owner", () => {
    const insert = paymentToInsert(
      { name: " Netflix ", category: "subscription", amount: 649, dueDate: "2026-12-16", frequency: "monthly" },
      "user-1",
    );
    expect(insert).toMatchObject({
      user_id: "user-1", name: "Netflix", due_date: "2026-12-16", instalment_paid: null, instalment_total: null,
    });
  });

  it("keeps instalment progress only for instalments", () => {
    const base = { name: "Phone", amount: 5000, dueDate: "2026-12-20", frequency: "monthly", instalment: { paid: 2, total: 12 } } as const;
    expect(paymentToInsert({ ...base, category: "instalment" }, "u")).toMatchObject({ instalment_paid: 2, instalment_total: 12 });
    expect(paymentToInsert({ ...base, category: "bill" }, "u")).toMatchObject({ instalment_paid: null, instalment_total: null });
  });
});

describe("editing a payment", () => {
  const edited = { name: " Phone EMI ", amount: 5200, dueDate: "2027-01-20", frequency: "monthly", instalment: { paid: 3, total: 12 } } as const;

  it("changes only the form's fields, never the owner, provider or autopay", () => {
    const update = paymentToUpdate({ ...edited, category: "instalment" });
    expect(update).toEqual({
      name: "Phone EMI", category: "instalment", amount: 5200, due_date: "2027-01-20", frequency: "monthly",
      instalment_paid: 3, instalment_total: 12,
    });
  });

  it("clears instalment progress when an instalment becomes a bill", () => {
    expect(paymentToUpdate({ ...edited, category: "bill" })).toMatchObject({ instalment_paid: null, instalment_total: null });
  });
});
