import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  highlight?: boolean;
}

export function StatCard({ label, value, hint, icon: Icon, highlight = false }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-5",
        highlight
          ? "border-transparent bg-brand-gradient text-primary-foreground shadow-glow"
          : "border-border bg-card text-foreground shadow-card",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className={cn("text-sm font-medium", highlight ? "text-primary-foreground/85" : "text-muted-foreground")}>{label}</p>
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", highlight ? "bg-primary-foreground/15" : "bg-accent text-accent-foreground")}>
          <Icon className="size-[18px]" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight">{value}</p>
      <p className={cn("mt-1 text-xs", highlight ? "text-primary-foreground/80" : "text-muted-foreground")}>{hint}</p>
    </div>
  );
}
