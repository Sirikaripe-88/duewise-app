import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Repeat, Sparkles, Wallet } from "lucide-react";

import { ActiveSubscriptions } from "@/components/dashboard/active-subscriptions";
import { CategoryBreakdown } from "@/components/dashboard/category-breakdown";
import { QuickAddCard } from "@/components/dashboard/quick-add-card";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { StatCard } from "@/components/dashboard/stat-card";
import { UpcomingPayments } from "@/components/dashboard/upcoming-payments";
import { PageHeader } from "@/components/layout/page-header";
import { usePayments } from "@/components/payments/payments-provider";
import { formatCurrency, monthlyCommitment, sortByDueDate, sumAmounts, upcomingWithin } from "@/lib/payments";

const description = "See every bill, subscription and instalment that's coming up, in one calm dashboard.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — DueWise" },
      { name: "description", content: description },
      { property: "og:title", content: "Dashboard — DueWise" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { payments, activity, today } = usePayments();
  const next30 = upcomingWithin(payments, 30, today);
  const next7 = upcomingWithin(payments, 7, today);
  const recurring = payments.filter((payment) => payment.frequency !== "one-time");
  const subscriptions = sortByDueDate(payments.filter((payment) => payment.category === "subscription"));

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Everything you owe over the next 30 days, at a glance." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          highlight
          label="Total upcoming payments"
          value={formatCurrency(sumAmounts(next30))}
          hint={`${next30.length} payments in the next 30 days`}
          icon={Wallet}
        />
        <StatCard
          label="Monthly recurring commitments"
          value={formatCurrency(monthlyCommitment(recurring))}
          hint={`Across ${recurring.length} recurring payments`}
          icon={Repeat}
        />
        <StatCard
          label="Due this week"
          value={formatCurrency(sumAmounts(next7))}
          hint={`${next7.length} payments in the next 7 days`}
          icon={CalendarDays}
        />
        <StatCard
          label="Active subscriptions"
          value={String(subscriptions.length)}
          hint={`${formatCurrency(monthlyCommitment(subscriptions))} a month`}
          icon={Sparkles}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <UpcomingPayments payments={next30.slice(0, 6)} />
          <RecentActivity activity={activity.slice(0, 6)} />
        </div>
        <div className="space-y-6">
          <QuickAddCard />
          <ActiveSubscriptions subscriptions={subscriptions} />
          <CategoryBreakdown payments={payments} />
        </div>
      </div>
    </div>
  );
}
