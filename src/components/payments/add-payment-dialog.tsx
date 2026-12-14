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
  DEMO_TODAY,
  FREQUENCIES,
  FREQUENCY_LABEL,
  formatCurrency,
  type Frequency,
  type PaymentCategory,
} from "@/lib/payments";

import { usePayments } from "./payments-provider";

/** Wrap any button with this to open the "add a payment" form. */
export function AddPaymentDialog({ children }: { children: ReactNode }) {
  const { addPayment } = usePayments();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState<PaymentCategory>("subscription");
  const [frequency, setFrequency] = useState<Frequency>("monthly");
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setName("");
    setAmount("");
    setDueDate("");
    setCategory("subscription");
    setFrequency("monthly");
    setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    const value = Number(amount);
    if (!trimmed) return setError("Give the payment a name.");
    if (!Number.isFinite(value) || value <= 0) return setError("Enter an amount greater than zero.");
    if (!dueDate) return setError("Choose the date it is due.");

    addPayment({ name: trimmed, amount: value, dueDate, category, frequency });
    toast.success(`${trimmed} added`, { description: `${formatCurrency(value)} · ${FREQUENCY_LABEL[frequency]}` });
    reset();
    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a payment</DialogTitle>
          <DialogDescription>Track a subscription, bill or instalment so it never catches you out.</DialogDescription>
        </DialogHeader>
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
              <Input id="payment-due" type="date" min={DEMO_TODAY} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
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
          {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save payment</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
