import { Plus } from "lucide-react";

import { AddPaymentDialog } from "@/components/payments/add-payment-dialog";
import { usePayments } from "@/components/payments/payments-provider";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { formatDate } from "@/lib/payments";

import { AccountMenu } from "./account-menu";

export function AppHeader() {
  const { today, status } = usePayments();

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="shrink-0" />
        {status === "ready" ? (
          <p className="hidden truncate text-sm text-muted-foreground sm:block">{formatDate(today, "EEEE, d MMMM yyyy")}</p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {status === "ready" ? (
          <AddPaymentDialog>
            <Button size="sm" className="shrink-0"><Plus />Add payment</Button>
          </AddPaymentDialog>
        ) : null}
        <AccountMenu />
      </div>
    </header>
  );
}
