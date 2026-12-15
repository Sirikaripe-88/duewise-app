import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/layout/section-card";
import { PaymentList } from "@/components/payments/payment-row";
import { usePayments } from "@/components/payments/payments-provider";
import { daysUntil, formatCurrency, sortByDueDate, sumAmounts } from "@/lib/payments";

const description = "Every payment that's coming up, grouped by how soon it is due.";

export const Route = createFileRoute("/upcoming")({
  head: () => ({
    meta: [
      { title: "Upcoming Payments — DueWise" },
      { name: "description", content: description },
      { property: "og:title", content: "Upcoming Payments — DueWise" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UpcomingPage,
});

const GROUPS = [
  { title: "Next 7 days", from: 0, to: 7 },
  { title: "Next 30 days", from: 8, to: 30 },
  { title: "Later", from: 31, to: Number.POSITIVE_INFINITY },
] as const;

function UpcomingPage() {
  const { payments, today } = usePayments();
  const sorted = sortByDueDate(payments);

  return (
    <div className="space-y-6">
      <PageHeader title="Upcoming Payments" description={description} />
      {GROUPS.map((group) => {
        const items = sorted.filter((payment) => {
          const days = daysUntil(payment.dueDate, today);
          return days >= group.from && days <= group.to;
        });
        return (
          <SectionCard
            key={group.title}
            title={group.title}
            description={`${items.length} ${items.length === 1 ? "payment" : "payments"}`}
            action={<p className="text-base font-bold text-foreground">{formatCurrency(sumAmounts(items))}</p>}
          >
            <PaymentList payments={items} showCategory emptyText="Nothing due in this period." />
          </SectionCard>
        );
      })}
    </div>
  );
}
