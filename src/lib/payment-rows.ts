import type { Database } from "@/integrations/supabase/types";

import { CATEGORIES, FREQUENCIES, PAYMENT_STATUSES, type Activity, type Frequency, type Payment, type PaymentCategory, type PaymentStatus } from "./payments";

type Tables = Database["public"]["Tables"];
export type PaymentRow = Tables["payments"]["Row"];
export type PaymentInsert = Tables["payments"]["Insert"];
export type PaymentUpdate = Tables["payments"]["Update"];
export type ActivityRow = Tables["payment_activity"]["Row"];

/** What the add-payment form collects; everything else is filled in when saving. */
export type NewPayment = Omit<Payment, "id" | "provider" | "autopay" | "status">;

/** Shown where a saved payment has no provider. */
export const NO_PROVIDER_LABEL = "Added manually";

function toCategory(value: string): PaymentCategory {
  const match = CATEGORIES.find((category) => category === value);
  if (!match) throw new Error(`Unknown payment category "${value}"`);
  return match;
}

function toFrequency(value: string): Frequency {
  const match = FREQUENCIES.find((frequency) => frequency === value);
  if (!match) throw new Error(`Unknown payment frequency "${value}"`);
  return match;
}

function toStatus(value: string): PaymentStatus {
  const match = PAYMENT_STATUSES.find((status) => status === value);
  if (!match) throw new Error(`Unknown payment status "${value}"`);
  return match;
}

export function paymentFromRow(row: PaymentRow): Payment {
  const payment: Payment = {
    id: row.id,
    name: row.name,
    provider: row.provider?.trim() || NO_PROVIDER_LABEL,
    category: toCategory(row.category),
    amount: Number(row.amount),
    dueDate: row.due_date,
    frequency: toFrequency(row.frequency),
    autopay: row.autopay,
    status: toStatus(row.status),
  };
  if (row.instalment_paid !== null && row.instalment_total !== null) {
    payment.instalment = { paid: row.instalment_paid, total: row.instalment_total };
  }
  return payment;
}

export function activityFromRow(row: ActivityRow): Activity {
  if (row.status !== "paid" && row.status !== "failed") {
    throw new Error(`Unknown payment status "${row.status}"`);
  }
  return {
    id: row.id,
    name: row.payment_name,
    category: toCategory(row.category),
    amount: Number(row.amount),
    paidOn: row.paid_on,
    method: row.method,
    status: row.status,
  };
}

/** The row to save for a new payment, owned by `userId`. Instalment progress is kept only for instalments. */
export function paymentToInsert(payment: NewPayment, userId: string): PaymentInsert {
  return { user_id: userId, ...formColumns(payment), autopay: false };
}

/**
 * The columns to change when a payment is edited. The owner, provider, autopay and status are left as saved,
 * and instalment progress is cleared when the payment is no longer an instalment.
 */
export function paymentToUpdate(payment: NewPayment): PaymentUpdate {
  return formColumns(payment);
}

function formColumns(payment: NewPayment) {
  const isInstalment = payment.category === "instalment";
  return {
    name: payment.name.trim(),
    category: payment.category,
    amount: payment.amount,
    due_date: payment.dueDate,
    frequency: payment.frequency,
    instalment_paid: isInstalment ? (payment.instalment?.paid ?? null) : null,
    instalment_total: isInstalment ? (payment.instalment?.total ?? null) : null,
  };
}
