import { CircleCheck, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import {
  CATEGORY_LABEL,
  FREQUENCY_LABEL,
  canMarkPaid,
  daysUntil,
  dueLabel,
  formatCurrency,
  formatDate,
  type Payment,
} from "@/lib/payments";
import { cn } from "@/lib/utils";

import { EditPaymentDialog } from "./add-payment-dialog";
import { MarkPaidDialog } from "./mark-paid-dialog";
import { PaymentAvatar } from "./payment-avatar";
import { usePayments } from "./payments-provider";

export function PaymentRow({ payment, showCategory = false }: { payment: Payment; showCategory?: boolean }) {
  const { today } = usePayments();
  const days = daysUntil(payment.dueDate, today);
  const completed = payment.status === "completed";
  const urgent = !completed && days <= 3;
  const details = [
    showCategory ? CATEGORY_LABEL[payment.category] : payment.provider,
    FREQUENCY_LABEL[payment.frequency],
    payment.autopay ? "Autopay" : null,
  ].filter(Boolean);

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 py-3.5">
      <PaymentAvatar name={payment.name} category={payment.category} />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">{payment.name}</p>
        <p className="truncate text-xs text-muted-foreground">{details.join(" · ")}</p>
        {payment.instalment ? (
          <div className="mt-2 flex items-center gap-2">
            <Progress
              value={(payment.instalment.paid / payment.instalment.total) * 100}
              aria-label={`${payment.name} instalments paid`}
              className="h-1.5 max-w-40"
            />
            <span className="shrink-0 text-xs text-muted-foreground">
              {payment.instalment.paid} of {payment.instalment.total} paid
            </span>
          </div>
        ) : null}
      </div>
      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold text-foreground">{formatCurrency(payment.amount)}</p>
        <p className="text-xs text-muted-foreground">
          {completed ? null : formatDate(payment.dueDate)}
          <span
            className={cn(
              "ml-1.5 inline-block rounded-full px-1.5 py-0.5 text-[11px] font-medium",
              completed ? "bg-success-soft text-success" : urgent ? "bg-warning-soft text-warning" : "bg-muted text-muted-foreground",
            )}
          >
            {completed ? "Completed" : dueLabel(payment.dueDate, today)}
          </span>
        </p>
      </div>
      <PaymentActions payment={payment} />
    </li>
  );
}

/** The row's menu: edit in the shared form, or delete after confirming. */
function PaymentActions({ payment }: { payment: Payment }) {
  const { deletePayment, mode } = usePayments();
  const [editing, setEditing] = useState(false);
  const [markingPaid, setMarkingPaid] = useState(false);
  // The occurrence the dialog was opened for. Kept while the dialog closes, so it never shows the next one.
  const [paying, setPaying] = useState<Payment | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      await deletePayment(payment.id);
    } catch (cause) {
      console.error("Could not delete the payment", cause);
      toast.error(`Couldn't delete ${payment.name}`, { description: "Nothing was removed — please try again." });
      return;
    } finally {
      setDeleting(false);
    }
    setConfirming(false);
    toast.success(`${payment.name} deleted`, mode === "demo" ? { description: "Demo only, nothing was saved" } : undefined);
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8 shrink-0 text-muted-foreground" aria-label={`Actions for ${payment.name}`}>
            <MoreVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {canMarkPaid(payment) ? (
            <DropdownMenuItem
              onSelect={() => {
                setPaying(payment);
                setMarkingPaid(true);
              }}
            >
              <CircleCheck />Mark as paid
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem onSelect={() => setEditing(true)}>
            <Pencil />Edit
          </DropdownMenuItem>
          <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setConfirming(true)}>
            <Trash2 />Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {paying ? <MarkPaidDialog payment={paying} open={markingPaid} onOpenChange={setMarkingPaid} /> : null}
      <EditPaymentDialog payment={payment} open={editing} onOpenChange={setEditing} />

      <AlertDialog open={confirming} onOpenChange={(next) => (deleting ? undefined : setConfirming(next))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {payment.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the {formatCurrency(payment.amount)} {CATEGORY_LABEL[payment.category].toLowerCase()} from your list. It can't be undone. This does not record it as paid; payments you already recorded stay in your history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <Button variant="destructive" disabled={deleting} onClick={handleDelete}>
              {deleting ? "Deleting…" : "Delete payment"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function PaymentList({ payments, showCategory = false, emptyText }: { payments: Payment[]; showCategory?: boolean; emptyText: string }) {
  if (payments.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{emptyText}</p>;
  }
  return (
    <ul className="divide-y divide-border">
      {payments.map((payment) => (
        <PaymentRow key={payment.id} payment={payment} showCategory={showCategory} />
      ))}
    </ul>
  );
}
