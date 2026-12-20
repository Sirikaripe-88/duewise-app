import { Plus } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/layout/section-card";
import { Button } from "@/components/ui/button";
import {
  dueLabel,
  formatCurrency,
  monthlyCommitment,
  sortByDueDate,
  type PaymentCategory,
} from "@/lib/payments";

import { AddPaymentDialog } from "./add-payment-dialog";
import { PaymentList } from "./payment-row";
import { usePayments } from "./payments-provider";

interface CategoryPageProps {
  category: PaymentCategory;
  title: string;
  description: string;
  countLabel: string;
}

/** Shared page for Subscriptions, Bills and Instalments. */
export function CategoryPage({ category, title, description, countLabel }: CategoryPageProps) {
  const { payments, completedPayments, today } = usePayments();
  const items = sortByDueDate(payments.filter((payment) => payment.category === category));
  const completed = sortByDueDate(completedPayments.filter((payment) => payment.category === category));
  const next = items[0];

  const summary = [
    { label: countLabel, value: String(items.length) },
    { label: "Monthly cost", value: formatCurrency(monthlyCommitment(items)) },
    { label: "Next due", value: next ? next.name : "Nothing due", hint: next ? dueLabel(next.dueDate, today) : undefined },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        <AddPaymentDialog>
          <Button><Plus />Add new</Button>
        </AddPaymentDialog>
      </PageHeader>

      <dl className="grid gap-4 sm:grid-cols-3">
        {summary.map((item) => (
          <div key={item.label} className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="mt-1 truncate text-2xl font-bold tracking-tight text-foreground">{item.value}</dd>
            {item.hint ? <p className="mt-0.5 text-xs text-muted-foreground">{item.hint}</p> : null}
          </div>
        ))}
      </dl>

      <SectionCard title={`All ${title.toLowerCase()}`} description="Sorted by the next date they are due">
        <PaymentList payments={items} emptyText={`No ${title.toLowerCase()} yet.`} />
      </SectionCard>

      {completed.length > 0 ? (
        <SectionCard title="Completed" description="Fully paid, by your own record. No longer counted as upcoming.">
          <PaymentList payments={completed} emptyText="" />
        </SectionCard>
      ) : null}
    </div>
  );
}
