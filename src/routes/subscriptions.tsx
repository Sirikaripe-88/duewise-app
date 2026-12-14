import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/payments/category-page";

const description = "The services you pay for on repeat, and when each one renews.";

export const Route = createFileRoute("/subscriptions")({
  head: () => ({
    meta: [
      { title: "Subscriptions — DueWise" },
      { name: "description", content: description },
      { property: "og:title", content: "Subscriptions — DueWise" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SubscriptionsPage,
});

function SubscriptionsPage() {
  return <CategoryPage category="subscription" title="Subscriptions" description={description} countLabel="Active subscriptions" />;
}
