import { addMonths, addWeeks, addYears, differenceInCalendarDays, format, parseISO } from "date-fns";

// Sample data is anchored to a fixed day so the server and the browser always
// render the same "due in N days" labels. Swap for the real date once data is live.
export const DEMO_TODAY = "2026-12-14";

export const CURRENCY = { locale: "en-IN", code: "INR" } as const;

export const CATEGORIES = ["subscription", "bill", "instalment"] as const;
export type PaymentCategory = (typeof CATEGORIES)[number];

export const FREQUENCIES = ["weekly", "monthly", "quarterly", "yearly", "one-time"] as const;
export type Frequency = (typeof FREQUENCIES)[number];

export const PAYMENT_STATUSES = ["active", "completed"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/** How a payment was made, as reported by the user. */
export const PAYMENT_METHODS = ["UPI", "Cash", "Credit card", "Debit card", "Bank transfer", "Auto-debit", "Other"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface Payment {
  id: string;
  name: string;
  provider: string;
  category: PaymentCategory;
  amount: number;
  /** yyyy-MM-dd */
  dueDate: string;
  frequency: Frequency;
  autopay: boolean;
  /** "completed" once a one-time payment or the last instalment is recorded as paid. */
  status: PaymentStatus;
  instalment?: { paid: number; total: number };
}

export interface Activity {
  id: string;
  name: string;
  category: PaymentCategory;
  amount: number;
  /** yyyy-MM-dd */
  paidOn: string;
  method: string;
  status: "paid" | "failed";
}

export const CATEGORY_LABEL: Record<PaymentCategory, string> = {
  subscription: "Subscription",
  bill: "Bill",
  instalment: "Instalment",
};

export const FREQUENCY_LABEL: Record<Frequency, string> = {
  weekly: "Weekly",
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
  "one-time": "One-time",
};

const currencyFormatter = new Intl.NumberFormat(CURRENCY.locale, {
  style: "currency",
  currency: CURRENCY.code,
  maximumFractionDigits: 0,
});

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(Math.round(amount));
}

export function formatDate(date: string, pattern = "d MMM"): string {
  return format(parseISO(date), pattern);
}

export function daysUntil(date: string, today: string = DEMO_TODAY): number {
  return differenceInCalendarDays(parseISO(date), parseISO(today));
}

export function dueLabel(date: string, today: string = DEMO_TODAY): string {
  const days = daysUntil(date, today);
  if (days < 0) return `Overdue by ${-days} ${days === -1 ? "day" : "days"}`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `In ${days} days`;
}

/** What one payment costs per month, whatever its billing cycle. One-time payments count as 0. */
export function monthlyEquivalent(payment: Pick<Payment, "amount" | "frequency">): number {
  switch (payment.frequency) {
    case "weekly":
      return (payment.amount * 52) / 12;
    case "monthly":
      return payment.amount;
    case "quarterly":
      return payment.amount / 3;
    case "yearly":
      return payment.amount / 12;
    case "one-time":
      return 0;
  }
}

export function monthlyCommitment(payments: Pick<Payment, "amount" | "frequency">[]): number {
  return payments.reduce((sum, payment) => sum + monthlyEquivalent(payment), 0);
}

/** Payments due from today up to and including `days` days ahead, soonest first. */
export function upcomingWithin(
  payments: Payment[],
  days: number,
  today: string = DEMO_TODAY,
): Payment[] {
  return payments
    .filter((payment) => {
      const left = daysUntil(payment.dueDate, today);
      return left >= 0 && left <= days;
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function sumAmounts(items: { amount: number }[]): number {
  return items.reduce((sum, item) => sum + item.amount, 0);
}

export function sortByDueDate(payments: Payment[]): Payment[] {
  return [...payments].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).slice(0, 2);
  return words.map((word) => word.charAt(0).toUpperCase()).join("");
}

/** The due date one billing cycle after `dueDate`, or null for a one-time payment. */
export function nextDueDate(dueDate: string, frequency: Frequency): string | null {
  const date = parseISO(dueDate);
  switch (frequency) {
    case "weekly":
      return format(addWeeks(date, 1), "yyyy-MM-dd");
    case "monthly":
      return format(addMonths(date, 1), "yyyy-MM-dd");
    case "quarterly":
      return format(addMonths(date, 3), "yyyy-MM-dd");
    case "yearly":
      return format(addYears(date, 1), "yyyy-MM-dd");
    case "one-time":
      return null;
  }
}

/** Whether the current occurrence can still be recorded as paid. */
export function canMarkPaid(payment: Payment): boolean {
  if (payment.status !== "active") return false;
  return !payment.instalment || payment.instalment.paid < payment.instalment.total;
}

/**
 * The payment after its current occurrence is recorded as paid: one more instalment counted (never past
 * the total), then either completed (one-time, or the last instalment) or moved to its next due date.
 * Mirrors the database's mark_payment_paid function.
 */
export function afterMarkedPaid(payment: Payment): Payment {
  if (!canMarkPaid(payment)) return payment;
  const next: Payment = { ...payment };
  let completed = payment.frequency === "one-time";
  if (payment.instalment) {
    const paid = Math.min(payment.instalment.paid + 1, payment.instalment.total);
    next.instalment = { paid, total: payment.instalment.total };
    if (paid >= payment.instalment.total) completed = true;
  }
  if (completed) next.status = "completed";
  else next.dueDate = nextDueDate(payment.dueDate, payment.frequency) ?? payment.dueDate;
  return next;
}
