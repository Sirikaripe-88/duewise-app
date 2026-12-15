import { Progress } from "@/components/ui/progress";
import {
  CATEGORY_LABEL,
  FREQUENCY_LABEL,
  daysUntil,
  dueLabel,
  formatCurrency,
  formatDate,
  type Payment,
} from "@/lib/payments";
import { cn } from "@/lib/utils";

import { PaymentAvatar } from "./payment-avatar";
import { usePayments } from "./payments-provider";

export function PaymentRow({ payment, showCategory = false }: { payment: Payment; showCategory?: boolean }) {
  const { today } = usePayments();
  const days = daysUntil(payment.dueDate, today);
  const urgent = days <= 3;
  const details = [
    showCategory ? CATEGORY_LABEL[payment.category] : payment.provider,
    FREQUENCY_LABEL[payment.frequency],
    payment.autopay ? "Autopay" : null,
  ].filter(Boolean);

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3.5">
      <PaymentAvatar name={payment.name} category={payment.category} />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">{payment.name}</p>
        <p className="truncate text-xs text-muted-foreground">{details.join(" · ")}</p>
        {payment.instalment ? (
          <div className="mt-2 flex items-center gap-2">
            <Progress
              value={(payment.instalment.paid / payment.instalment.total) * 100}
              aria-label={`${payment.name} instalments paid`}
              className="h-1.5 max-w-40"
            />
            <span className="shrink-0 text-xs text-muted-foreground">
              {payment.instalment.paid} of {payment.instalment.total} paid
            </span>
          </div>
        ) : null}
      </div>
      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold text-foreground">{formatCurrency(payment.amount)}</p>
        <p className="text-xs text-muted-foreground">
          {formatDate(payment.dueDate)}
          <span
            className={cn(
              "ml-1.5 inline-block rounded-full px-1.5 py-0.5 text-[11px] font-medium",
              urgent ? "bg-warning-soft text-warning" : "bg-muted text-muted-foreground",
            )}
          >
            {dueLabel(payment.dueDate, today)}
          </span>
        </p>
      </div>
    </li>
  );
}

export function PaymentList({ payments, showCategory = false, emptyText }: { payments: Payment[]; showCategory?: boolean; emptyText: string }) {
  if (payments.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{emptyText}</p>;
  }
  return (
    <ul className="divide-y divide-border">
      {payments.map((payment) => (
        <PaymentRow key={payment.id} payment={payment} showCategory={showCategory} />
      ))}
    </ul>
  );
}
