import type { Activity, Payment } from "./payments";

// Demonstration data only. Replace with stored data once a database is connected.
export const SAMPLE_PAYMENTS: Payment[] = [
  { id: "p1", name: "Netflix", provider: "Premium plan", category: "subscription", amount: 649, dueDate: "2026-12-16", frequency: "monthly", autopay: true, status: "active" },
  { id: "p2", name: "Spotify", provider: "Individual plan", category: "subscription", amount: 119, dueDate: "2026-12-21", frequency: "monthly", autopay: true, status: "active" },
  { id: "p3", name: "YouTube Premium", provider: "Google", category: "subscription", amount: 149, dueDate: "2026-12-28", frequency: "monthly", autopay: true, status: "active" },
  { id: "p4", name: "Amazon Prime", provider: "Annual membership", category: "subscription", amount: 1499, dueDate: "2027-01-09", frequency: "yearly", autopay: false, status: "active" },
  { id: "p5", name: "Adobe Creative Cloud", provider: "Photography plan", category: "subscription", amount: 797, dueDate: "2026-12-19", frequency: "monthly", autopay: true, status: "active" },
  { id: "p6", name: "iCloud+", provider: "200 GB storage", category: "subscription", amount: 219, dueDate: "2027-01-02", frequency: "monthly", autopay: true, status: "active" },
  { id: "p7", name: "Cult Fit", provider: "Gym membership", category: "subscription", amount: 4500, dueDate: "2027-01-15", frequency: "quarterly", autopay: false, status: "active" },
  { id: "p8", name: "House Rent", provider: "Indiranagar apartment", category: "bill", amount: 28000, dueDate: "2027-01-01", frequency: "monthly", autopay: false, status: "active" },
  { id: "p9", name: "Electricity", provider: "BESCOM", category: "bill", amount: 2340, dueDate: "2026-12-18", frequency: "monthly", autopay: false, status: "active" },
  { id: "p10", name: "Broadband", provider: "JioFiber 150 Mbps", category: "bill", amount: 999, dueDate: "2026-12-22", frequency: "monthly", autopay: true, status: "active" },
  { id: "p11", name: "Mobile Postpaid", provider: "Airtel", category: "bill", amount: 599, dueDate: "2026-12-26", frequency: "monthly", autopay: true, status: "active" },
  { id: "p12", name: "Piped Gas", provider: "GAIL Gas", category: "bill", amount: 780, dueDate: "2027-01-05", frequency: "monthly", autopay: false, status: "active" },
  { id: "p13", name: "Health Insurance", provider: "HDFC ERGO", category: "bill", amount: 18400, dueDate: "2027-02-10", frequency: "yearly", autopay: false, status: "active" },
  { id: "p14", name: "Car Loan", provider: "HDFC Bank", category: "instalment", amount: 14250, dueDate: "2026-12-15", frequency: "monthly", autopay: true, status: "active", instalment: { paid: 18, total: 60 } },
  { id: "p15", name: "iPhone 16", provider: "Bajaj Finserv EMI", category: "instalment", amount: 6658, dueDate: "2026-12-20", frequency: "monthly", autopay: true, status: "active", instalment: { paid: 5, total: 12 } },
  { id: "p16", name: "MacBook Air", provider: "ICICI credit card EMI", category: "instalment", amount: 4999, dueDate: "2027-01-03", frequency: "monthly", autopay: true, status: "active", instalment: { paid: 2, total: 9 } },
];

export const SAMPLE_ACTIVITY: Activity[] = [
  { id: "a1", name: "Piped Gas", category: "bill", amount: 742, paidOn: "2026-12-12", method: "UPI", status: "paid" },
  { id: "a2", name: "Amazon Prime Video add-on", category: "subscription", amount: 299, paidOn: "2026-12-10", method: "Credit card", status: "failed" },
  { id: "a3", name: "iCloud+", category: "subscription", amount: 219, paidOn: "2026-12-02", method: "Credit card", status: "paid" },
  { id: "a4", name: "MacBook Air", category: "instalment", amount: 4999, paidOn: "2026-12-03", method: "Credit card", status: "paid" },
  { id: "a5", name: "House Rent", category: "bill", amount: 28000, paidOn: "2026-12-01", method: "Bank transfer", status: "paid" },
  { id: "a6", name: "YouTube Premium", category: "subscription", amount: 149, paidOn: "2026-11-28", method: "UPI", status: "paid" },
  { id: "a7", name: "Mobile Postpaid", category: "bill", amount: 599, paidOn: "2026-11-26", method: "Auto-debit", status: "paid" },
];
