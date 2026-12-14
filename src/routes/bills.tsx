import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/payments/category-page";

const description = "Rent, utilities and other household bills, with their next due dates.";

export const Route = createFileRoute("/bills")({
  head: () => ({
    meta: [
      { title: "Bills — DueWise" },
      { name: "description", content: description },
      { property: "og:title", content: "Bills — DueWise" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BillsPage,
});

function BillsPage() {
  return <CategoryPage category="bill" title="Bills" description={description} countLabel="Bills tracked" />;
}
