import { supabase } from "@/integrations/supabase/client";

import { activityFromRow, paymentFromRow, paymentToInsert, paymentToUpdate, type NewPayment, type PaymentRow } from "./payment-rows";
import type { Activity, Payment, PaymentMethod } from "./payments";

const PAGE_SIZE = 1000;
const RECENT_ACTIVITY_LIMIT = 50;

/** Every payment owned by `userId`, soonest due first. Row-level security also limits rows to the signed-in user. */
export async function fetchPayments(userId: string): Promise<Payment[]> {
  const rows: PaymentRow[] = [];
  for (;;) {
    const { data, error } = await supabase
      .from("payments")
      .select("*")
      .eq("user_id", userId)
      .order("due_date", { ascending: true })
      .order("id", { ascending: true })
      .range(rows.length, rows.length + PAGE_SIZE - 1);
    if (error) throw new Error(error.message);
    rows.push(...data);
    if (data.length === 0 || data.length < PAGE_SIZE) break;
  }
  return rows.map(paymentFromRow);
}

/** The most recent payment activity owned by `userId`, newest first. */
export async function fetchActivity(userId: string): Promise<Activity[]> {
  const { data, error } = await supabase
    .from("payment_activity")
    .select("*")
    .eq("user_id", userId)
    .order("paid_on", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(RECENT_ACTIVITY_LIMIT);
  if (error) throw new Error(error.message);
  return data.map(activityFromRow);
}

export async function insertPayment(payment: NewPayment, userId: string): Promise<Payment> {
  const { data, error } = await supabase
    .from("payments")
    .insert(paymentToInsert(payment, userId))
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return paymentFromRow(data);
}

/** Saves changes to one of `userId`'s payments. Fails when the payment is not theirs or no longer exists. */
export async function updatePayment(id: string, payment: NewPayment, userId: string): Promise<Payment> {
  const { data, error } = await supabase
    .from("payments")
    .update(paymentToUpdate(payment))
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("This payment no longer exists.");
  return paymentFromRow(data);
}

/** Deletes one of `userId`'s payments. Fails when nothing was removed. */
export async function deletePayment(id: string, userId: string): Promise<void> {
  const { data, error } = await supabase.from("payments").delete().eq("id", id).eq("user_id", userId).select("id");
  if (error) throw new Error(error.message);
  if (data.length === 0) throw new Error("This payment no longer exists.");
}

/** Shown when recording a payment fails for a reason the database did not explain. */
const MARK_PAID_FALLBACK = "We couldn't record this payment. Nothing was changed — please try again.";

/**
 * Records the signed-in user's own report that the occurrence due on `payment.dueDate` was paid.
 * The database adds the history entry and updates the payment together, for the owner only, and
 * refuses a repeat for the same due date. Rejects with a message that is safe to show.
 */
export async function markPaymentPaid(payment: Payment, paidOn: string, method: PaymentMethod): Promise<Payment> {
  const { data, error } = await supabase.rpc("mark_payment_paid", {
    p_payment_id: payment.id,
    p_expected_due_date: payment.dueDate,
    p_paid_on: paidOn,
    p_method: method,
  });
  if (error) {
    console.error("Could not record the payment", error);
    // P0001 is raised by the function itself, with a message written for the user.
    throw new Error(error.code === "P0001" ? error.message : MARK_PAID_FALLBACK);
  }
  return paymentFromRow(data);
}
