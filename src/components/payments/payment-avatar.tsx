import { initials, type PaymentCategory } from "@/lib/payments";
import { cn } from "@/lib/utils";

const TONE: Record<PaymentCategory, string> = {
  subscription: "bg-accent text-accent-foreground",
  bill: "bg-warning-soft text-warning",
  instalment: "bg-info-soft text-info",
};

export function PaymentAvatar({ name, category }: { name: string; category: PaymentCategory }) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold tracking-wide",
        TONE[category],
      )}
    >
      {initials(name)}
    </div>
  );
}
