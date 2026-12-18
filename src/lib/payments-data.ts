import { supabase } from "@/integrations/supabase/client";

import { activityFromRow, paymentFromRow, paymentToInsert, paymentToUpdate, type NewPayment, type PaymentRow } from "./payment-rows";
import type { Activity, Payment } from "./payments";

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
