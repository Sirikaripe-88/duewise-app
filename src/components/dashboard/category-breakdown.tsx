import { SectionCard } from "@/components/layout/section-card";
import { CATEGORIES, formatCurrency, monthlyCommitment, type Payment, type PaymentCategory } from "@/lib/payments";
import { cn } from "@/lib/utils";

const PLURAL: Record<PaymentCategory, string> = {
  subscription: "Subscriptions",
  bill: "Bills",
  instalment: "Instalments",
};

const BAR: Record<PaymentCategory, string> = {
  subscription: "bg-primary",
  bill: "bg-warning",
  instalment: "bg-info",
};

export function CategoryBreakdown({ payments }: { payments: Payment[] }) {
  const total = monthlyCommitment(payments);
  return (
    <SectionCard title="Where it goes" description="Your monthly commitments by type">
      <ul className="space-y-4 pt-1">
        {CATEGORIES.map((category) => {
          const amount = monthlyCommitment(payments.filter((payment) => payment.category === category));
          const share = total > 0 ? Math.round((amount / total) * 100) : 0;
          return (
            <li key={category}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium text-foreground">{PLURAL[category]}</span>
                <span className="text-muted-foreground">
                  {formatCurrency(amount)} · {share}%
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                <div className={cn("h-full rounded-full", BAR[category])} style={{ width: `${share}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
}
