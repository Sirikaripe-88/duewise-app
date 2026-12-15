import { createFileRoute, Link, useRouter } from "@tanstack/react-router";

import { startSignIn } from "@/components/layout/auth-actions";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/sign-in-error")({
  validateSearch: (search: Record<string, unknown>): { error?: string; error_description?: string } => {
    const error = search["error"];
    const description = search["error_description"];
    return {
      ...(typeof error === "string" ? { error } : {}),
      ...(typeof description === "string" ? { error_description: description } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Sign-in problem — DueWise" },
      { name: "description", content: "Sign-in to DueWise did not complete. Try again." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Sign-in problem — DueWise" },
      { property: "og:description", content: "Sign-in to DueWise did not complete. Try again." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignInErrorPage,
});

function SignInErrorPage() {
  const router = useRouter();
  const search = Route.useSearch();
  const message =
    search.error === "access_denied"
      ? "This account isn't allowed to use DueWise."
      : search.error === "account_unavailable"
        ? "The account page isn't available right now."
        : "Something interrupted sign-in before it finished.";

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-card">
      <h1 className="text-lg font-semibold text-foreground">Sign-in did not complete</h1>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
      {search.error_description ? <p className="mt-2 text-sm text-muted-foreground">{search.error_description}</p> : null}
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button onClick={() => startSignIn(() => router.navigate({ to: "/" }))}>Try signing in again</Button>
        <Button variant="ghost" asChild><Link to="/">Back to dashboard</Link></Button>
      </div>
    </div>
  );
}
