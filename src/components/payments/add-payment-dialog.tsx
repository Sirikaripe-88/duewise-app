import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  CATEGORIES,
  CATEGORY_LABEL,
  FREQUENCIES,
  FREQUENCY_LABEL,
  formatCurrency,
  type Frequency,
  type Payment,
  type PaymentCategory,
} from "@/lib/payments";

import { usePayments, type NewPayment } from "./payments-provider";

/** Wrap any button with this to open the "add a payment" form. */
export function AddPaymentDialog({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a payment</DialogTitle>
          <DialogDescription>Track a subscription, bill or instalment so it never catches you out.</DialogDescription>
        </DialogHeader>
        <PaymentForm onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

/** The same form, filled in with an existing payment. Opened from a payment row. */
export function EditPaymentDialog({ payment, open, onOpenChange }: { payment: Payment; open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit payment</DialogTitle>
          <DialogDescription>Update the details of {payment.name}.</DialogDescription>
        </DialogHeader>
        <PaymentForm payment={payment} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

/** Mounted only while its dialog is open, so it always starts from `payment` (or blank). */
function PaymentForm({ payment, onClose }: { payment?: Payment; onClose: () => void }) {
  const { addPayment, updatePayment, today, mode } = usePayments();
  const [name, setName] = useState(payment?.name ?? "");
  const [amount, setAmount] = useState(payment ? String(payment.amount) : "");
  const [dueDate, setDueDate] = useState(payment?.dueDate ?? "");
  const [category, setCategory] = useState<PaymentCategory>(payment?.category ?? "subscription");
  const [frequency, setFrequency] = useState<Frequency>(payment?.frequency ?? "monthly");
  const [paidCount, setPaidCount] = useState(String(payment?.instalment?.paid ?? 0));
  const [totalCount, setTotalCount] = useState(payment?.instalment ? String(payment.instalment.total) : "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    const value = Number(amount);
    if (!trimmed) return setError("Give the payment a name.");
    if (!Number.isFinite(value) || value <= 0) return setError("Enter an amount greater than zero.");
    if (!dueDate) return setError("Choose the date it is due.");

    const details: NewPayment = { name: trimmed, amount: value, dueDate, category, frequency };
    if (category === "instalment") {
      const paid = Number(paidCount);
      const total = Number(totalCount);
      if (!Number.isInteger(total) || total <= 0) return setError("Enter how many instalments there are in total.");
      if (!Number.isInteger(paid) || paid < 0 || paid > total) {
        return setError("Instalments paid must be between 0 and the total.");
      }
      details.instalment = { paid, total };
    }

    setError(null);
    setSaving(true);
    try {
      if (payment) await updatePayment(payment.id, details);
      else await addPayment(details);
    } catch (cause) {
      console.error("Could not save the payment", cause);
      setError(
        payment
          ? "We couldn't save your changes. Nothing was changed — please try again."
          : "We couldn't save this payment. Nothing was added — please try again.",
      );
      return;
    } finally {
      setSaving(false);
    }
    const summary = `${formatCurrency(value)} · ${FREQUENCY_LABEL[frequency]}`;
    toast.success(`${trimmed} ${payment ? "updated" : "added"}`, {
      description: mode === "demo" ? `${summary} · Demo only, not saved` : summary,
    });
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="payment-name">Name</Label>
        <Input id="payment-name" value={name} maxLength={60} placeholder="e.g. Netflix" onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-2">
          <Label htmlFor="payment-amount">Amount (₹)</Label>
          <Input id="payment-amount" type="number" inputMode="decimal" min="1" value={amount} placeholder="649" onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="payment-due">Due date</Label>
          {/* An existing payment may already be overdue, so only new ones are held to today or later. */}
          <Input id="payment-due" type="date" min={payment ? undefined : today} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-2">
          <Label htmlFor="payment-category">Type</Label>
          <Select value={category} onValueChange={(v) => setCategory(CATEGORIES.find((c) => c === v) ?? "subscription")}>
            <SelectTrigger id="payment-category"><SelectValue /></SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{CATEGORY_LABEL[c]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="payment-frequency">Repeats</Label>
          <Select value={frequency} onValueChange={(v) => setFrequency(FREQUENCIES.find((f) => f === v) ?? "monthly")}>
            <SelectTrigger id="payment-frequency"><SelectValue /></SelectTrigger>
            <SelectContent>
              {FREQUENCIES.map((f) => (
                <SelectItem key={f} value={f}>{FREQUENCY_LABEL[f]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {category === "instalment" ? (
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-2">
            <Label htmlFor="payment-instalments-paid">Instalments paid</Label>
            <Input id="payment-instalments-paid" type="number" inputMode="numeric" min="0" step="1" value={paidCount} onChange={(e) => setPaidCount(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="payment-instalments-total">Total instalments</Label>
            <Input id="payment-instalments-total" type="number" inputMode="numeric" min="1" step="1" value={totalCount} placeholder="12" onChange={(e) => setTotalCount(e.target.value)} />
          </div>
        </div>
      ) : null}
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : payment ? "Save changes" : "Save payment"}</Button>
      </DialogFooter>
    </form>
  );
}
