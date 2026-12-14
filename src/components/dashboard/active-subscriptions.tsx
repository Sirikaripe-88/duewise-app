import { Link } from "@tanstack/react-router";

import { SectionCard } from "@/components/layout/section-card";
import { PaymentAvatar } from "@/components/payments/payment-avatar";
import { FREQUENCY_LABEL, formatCurrency, formatDate, type Payment } from "@/lib/payments";

export function ActiveSubscriptions({ subscriptions }: { subscriptions: Payment[] }) {
  return (
    <SectionCard
      title="Active subscriptions"
      description={`${subscriptions.length} running right now`}
      action={
        <Link to="/subscriptions" className="text-sm font-semibold text-primary hover:underline">
          Manage
        </Link>
      }
    >
      <ul className="divide-y divide-border">
        {subscriptions.map((subscription) => (
          <li key={subscription.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
            <PaymentAvatar name={subscription.name} category="subscription" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{subscription.name}</p>
              <p className="truncate text-xs text-muted-foreground">Renews {formatDate(subscription.dueDate)}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold text-foreground">{formatCurrency(subscription.amount)}</p>
              <p className="text-xs text-muted-foreground">{FREQUENCY_LABEL[subscription.frequency]}</p>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
