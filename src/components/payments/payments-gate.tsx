import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { usePayments } from "./payments-provider";

/** Shows the page once the signed-in user's payments have loaded, and says so plainly when they could not. */
export function PaymentsGate({ children }: { children: ReactNode }) {
  const { mode, status, errorMessage, retry } = usePayments();

  if (status === "loading") {
    return (
      <div role="status" aria-label="Loading your payments" className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-28 rounded-2xl" />)}
        </div>
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div role="alert" className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-card">
        <h1 className="text-lg font-semibold text-foreground">We couldn't load your payments</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your saved payments are not shown right now. Nothing has been lost — please try again.
        </p>
        {errorMessage ? <p className="mt-2 text-xs text-muted-foreground">{errorMessage}</p> : null}
        <Button className="mt-4" onClick={retry}>Try again</Button>
      </div>
    );
  }

  return (
    <>
      {mode === "demo" ? (
        <p className="mb-6 rounded-xl bg-accent px-4 py-2.5 text-sm text-accent-foreground">
          <span className="font-semibold">Demo only.</span> These are sample payments and anything you add here is not
          saved. Sign in to keep your own.
        </p>
      ) : null}
      {children}
    </>
  );
}
