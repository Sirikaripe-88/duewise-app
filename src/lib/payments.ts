import { differenceInCalendarDays, format, parseISO } from "date-fns";

// Sample data is anchored to a fixed day so the server and the browser always
// render the same "due in N days" labels. Swap for the real date once data is live.
export const DEMO_TODAY = "2026-12-14";

export const CURRENCY = { locale: "en-IN", code: "INR" } as const;

export const CATEGORIES = ["subscription", "bill", "instalment"] as const;
export type PaymentCategory = (typeof CATEGORIES)[number];

export const FREQUENCIES = ["weekly", "monthly", "quarterly", "yearly", "one-time"] as const;
export type Frequency = (typeof FREQUENCIES)[number];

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
