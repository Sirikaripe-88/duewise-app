import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { SectionCard } from "@/components/layout/section-card";
import { PaymentList } from "@/components/payments/payment-row";
import type { Payment } from "@/lib/payments";

export function UpcomingPayments({ payments }: { payments: Payment[] }) {
  return (
    <SectionCard
      title="Upcoming payment dates"
      description="What's due next, soonest first"
      action={
        <Link to="/upcoming" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
          View all <ArrowRight className="size-4" />
        </Link>
      }
    >
      <PaymentList payments={payments} showCategory emptyText="Nothing due in the next 30 days." />
    </SectionCard>
  );
}
