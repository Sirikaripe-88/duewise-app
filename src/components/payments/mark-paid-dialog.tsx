import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  CATEGORY_LABEL,
  PAYMENT_METHODS,
  afterMarkedPaid,
  formatCurrency,
  formatDate,
  type Payment,
  type PaymentMethod,
} from "@/lib/payments";

import { usePayments } from "./payments-provider";

/** Confirms that the user paid the current occurrence of `payment`. Opened from a payment row. */
export function MarkPaidDialog({ payment, open, onOpenChange }: { payment: Payment; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [saving, setSaving] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(next) => (saving ? undefined : onOpenChange(next))}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Mark {payment.name} as paid?</DialogTitle>
          <DialogDescription>
            {formatCurrency(payment.amount)} {CATEGORY_LABEL[payment.category].toLowerCase()}, due {formatDate(payment.dueDate, "d MMM yyyy")}.
          </DialogDescription>
        </DialogHeader>
        <MarkPaidForm payment={payment} saving={saving} onSavingChange={setSaving} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

/** What recording the payment will do, in the user's words. */
function outcomeText(payment: Payment): string {
  const after = afterMarkedPaid(payment);
  if (after.status === "completed") {
    return payment.instalment
      ? "This is the final instalment, so the plan will be marked completed."
      : "This is a one-time payment, so it will be marked completed.";
  }
  const nextDue = `The next due date moves to ${formatDate(after.dueDate, "d MMM yyyy")}.`;
  return after.instalment ? `Instalment ${after.instalment.paid} of ${after.instalment.total} will be counted as paid. ${nextDue}` : nextDue;
}

/** Mounted only while its dialog is open, so it always starts from today and the default method. */
function MarkPaidForm({ payment, saving, onSavingChange, onClose }: { payment: Payment; saving: boolean; onSavingChange: (saving: boolean) => void; onClose: () => void }) {
  const { markPaid, today, mode } = usePayments();
  const [paidOn, setPaidOn] = useState(today);
  const [method, setMethod] = useState<PaymentMethod>(payment.autopay ? "Auto-debit" : "UPI");
  const [error, setError] = useState<string | null>(null);
  // Set once the payment is recorded: the form stays locked while the dialog closes.
  const [recorded, setRecorded] = useState(false);
  const locked = saving || recorded;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(paidOn)) return setError("Choose the date you paid.");
    if (paidOn > today) return setError("The paid date can't be in the future.");

    setError(null);
    onSavingChange(true);
    let updated: Payment;
    try {
      updated = await markPaid(payment, paidOn, method);
      setRecorded(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn't record this payment. Nothing was changed — please try again.");
      return;
    } finally {
      onSavingChange(false);
    }
    onClose();
    const summary =
      updated.status === "completed"
        ? `${formatCurrency(payment.amount)} · Completed`
        : `${formatCurrency(payment.amount)} · Next due ${formatDate(updated.dueDate, "d MMM yyyy")}`;
    toast.success(`${payment.name} marked as paid`, {
      description: mode === "demo" ? `${summary} · Demo only, not saved` : summary,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-2">
          <Label htmlFor="paid-method">Paid with</Label>
          <Select value={method} onValueChange={(value) => setMethod(PAYMENT_METHODS.find((item) => item === value) ?? "Other")}>
            <SelectTrigger id="paid-method"><SelectValue /></SelectTrigger>
            <SelectContent>
              {PAYMENT_METHODS.map((item) => (
                <SelectItem key={item} value={item}>{item}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="paid-on">Paid on</Label>
          <Input id="paid-on" type="date" max={today} value={paidOn} onChange={(e) => setPaidOn(e.target.value)} />
        </div>
      </div>
      <p className="text-sm text-foreground">{outcomeText(payment)}</p>
      <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
        This records your own report that you paid. DueWise doesn't move money or verify it with your bank or the provider.
        {mode === "demo" ? " You're in demo mode, so nothing will be saved." : ""}
      </p>
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
      <DialogFooter>
        <Button type="button" variant="ghost" disabled={locked} onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={locked}>{saving ? "Recording…" : "Mark as paid"}</Button>
      </DialogFooter>
    </form>
  );
}
