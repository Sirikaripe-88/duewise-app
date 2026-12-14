import { Plus } from "lucide-react";

import { AddPaymentDialog } from "@/components/payments/add-payment-dialog";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { DEMO_TODAY, formatDate } from "@/lib/payments";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="shrink-0" />
        <p className="truncate text-sm text-muted-foreground">{formatDate(DEMO_TODAY, "EEEE, d MMMM yyyy")}</p>
      </div>
      <AddPaymentDialog>
        <Button size="sm" className="shrink-0"><Plus />Add payment</Button>
      </AddPaymentDialog>
    </header>
  );
}
