import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/payments/category-page";

const description = "Loans and EMIs you are paying off, and how far along each one is.";

export const Route = createFileRoute("/instalments")({
  head: () => ({
    meta: [
      { title: "Instalments — DueWise" },
      { name: "description", content: description },
      { property: "og:title", content: "Instalments — DueWise" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InstalmentsPage,
});

function InstalmentsPage() {
  return <CategoryPage category="instalment" title="Instalments" description={description} countLabel="Active plans" />;
}
