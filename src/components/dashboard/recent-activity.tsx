import { CheckCircle2, XCircle } from "lucide-react";

import { SectionCard } from "@/components/layout/section-card";
import { PaymentAvatar } from "@/components/payments/payment-avatar";
import { CATEGORY_LABEL, formatCurrency, formatDate, type Activity } from "@/lib/payments";
import { cn } from "@/lib/utils";

export function RecentActivity({ activity }: { activity: Activity[] }) {
  return (
    <SectionCard title="Recent payment activity" description="Your latest payments and how they went">
      <ul className="divide-y divide-border">
        {activity.map((item) => {
          const paid = item.status === "paid";
          return (
            <li key={item.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
              <PaymentAvatar name={item.name} category={item.category} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{item.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {formatDate(item.paidOn)} · {CATEGORY_LABEL[item.category]} · {item.method}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className={cn("text-sm font-semibold", paid ? "text-foreground" : "text-muted-foreground line-through")}>
                  {formatCurrency(item.amount)}
                </p>
                <p className={cn("inline-flex items-center gap-1 text-xs font-medium", paid ? "text-success" : "text-destructive")}>
                  {paid ? <CheckCircle2 className="size-3.5" /> : <XCircle className="size-3.5" />}
                  {paid ? "Paid" : "Failed"}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
}
