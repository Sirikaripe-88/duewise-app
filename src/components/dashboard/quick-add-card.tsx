import { Plus } from "lucide-react";

import { AddPaymentDialog } from "@/components/payments/add-payment-dialog";
import { Button } from "@/components/ui/button";

export function QuickAddCard() {
  return (
    <section className="rounded-2xl border border-primary/15 bg-accent p-5 sm:p-6">
      <h2 className="text-base font-semibold text-foreground">Quick action</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Got a new subscription, bill or instalment? Add it in seconds and DueWise will keep the date in view.
      </p>
      <AddPaymentDialog>
        <Button className="mt-4 w-full shadow-glow"><Plus />Add a payment</Button>
      </AddPaymentDialog>
    </section>
  );
}
