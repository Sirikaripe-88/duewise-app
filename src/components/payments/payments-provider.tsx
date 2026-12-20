import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { lovable } from "@/integrations/lovable-client";
import { NO_PROVIDER_LABEL, type NewPayment } from "@/lib/payment-rows";
import { DEMO_TODAY, afterMarkedPaid, type Activity, type Payment, type PaymentMethod } from "@/lib/payments";
import { deletePayment as deleteSavedPayment, fetchActivity, fetchPayments, insertPayment, markPaymentPaid, updatePayment as updateSavedPayment } from "@/lib/payments-data";
import { SAMPLE_ACTIVITY, SAMPLE_PAYMENTS } from "@/lib/sample-data";

export type { NewPayment };

interface PaymentsContextValue {
  /** "demo": signed out, sample data kept in memory. "account": the signed-in user's saved data. */
  mode: "demo" | "account";
  status: "loading" | "error" | "ready";
  errorMessage: string | null;
  retry: () => void;
  /** yyyy-MM-dd. The fixed demo day when signed out, the real date when signed in. */
  today: string;
  /** Active payments only: what is still owed. */
  payments: Payment[];
  /** One-time payments and instalment plans that have been fully recorded as paid. */
  completedPayments: Payment[];
  activity: Activity[];
  /** Rejects when the payment could not be saved. */
  addPayment: (payment: NewPayment) => Promise<void>;
  /** Rejects when the changes could not be saved. */
  updatePayment: (id: string, payment: NewPayment) => Promise<void>;
  /**
   * Records the user's own report that the current occurrence was paid. Rejects with a message
   * that can be shown when nothing was recorded.
   */
  markPaid: (payment: Payment, paidOn: string, method: PaymentMethod) => Promise<Payment>;
  /** Rejects when the payment could not be deleted. */
  deletePayment: (id: string) => Promise<void>;
}

const PaymentsContext = createContext<PaymentsContextValue | null>(null);

const NO_PAYMENTS: Payment[] = [];
const NO_ACTIVITY: Activity[] = [];

const isActive = (payment: Payment) => payment.status === "active";
const isCompleted = (payment: Payment) => payment.status === "completed";

const paymentsKey = (userId: string) => ["payments", userId] as const;
const activityKey = (userId: string) => ["payment-activity", userId] as const;

/**
 * Signed out: demo data held in memory for this visit, never saved.
 * Signed in: only that user's rows from the database, never the sample data.
 */
export function PaymentsProvider({ children }: { children: ReactNode }) {
  const { data: session } = lovable.auth.useSession();
  const userId = session?.user.id ?? null;
  const queryClient = useQueryClient();

  const [demoPayments, setDemoPayments] = useState<Payment[]>(SAMPLE_PAYMENTS);
  const [demoActivity, setDemoActivity] = useState<Activity[]>(SAMPLE_ACTIVITY);
  const demoAdded = useRef(0);
  // The real date is only known in the browser, so it is read after the first render.
  const [realToday, setRealToday] = useState<string | null>(null);
  useEffect(() => setRealToday(format(new Date(), "yyyy-MM-dd")), []);

  const paymentsQuery = useQuery({
    queryKey: paymentsKey(userId ?? "signed-out"),
    queryFn: () => fetchPayments(userId ?? ""),
    enabled: userId !== null,
  });
  const activityQuery = useQuery({
    queryKey: activityKey(userId ?? "signed-out"),
    queryFn: () => fetchActivity(userId ?? ""),
    enabled: userId !== null,
  });

  const addPayment = useCallback(
    async (payment: NewPayment) => {
      if (userId === null) {
        demoAdded.current += 1;
        const id = `demo-added-${demoAdded.current}`;
        setDemoPayments((current) => [...current, { ...payment, id, provider: NO_PROVIDER_LABEL, autopay: false, status: "active" }]);
        return;
      }
      const saved = await insertPayment(payment, userId);
      queryClient.setQueryData<Payment[]>(paymentsKey(userId), (current) => [...(current ?? []), saved]);
      void queryClient.invalidateQueries({ queryKey: paymentsKey(userId) });
    },
    [userId, queryClient],
  );

  const updatePayment = useCallback(
    async (id: string, payment: NewPayment) => {
      if (userId === null) {
        setDemoPayments((current) =>
          current.map((item) => (item.id === id ? { ...payment, id, provider: item.provider, autopay: item.autopay, status: item.status } : item)),
        );
        return;
      }
      const saved = await updateSavedPayment(id, payment, userId);
      queryClient.setQueryData<Payment[]>(paymentsKey(userId), (current) =>
        (current ?? []).map((item) => (item.id === id ? saved : item)),
      );
      void queryClient.invalidateQueries({ queryKey: paymentsKey(userId) });
    },
    [userId, queryClient],
  );

  const markPaid = useCallback(
    async (payment: Payment, paidOn: string, method: PaymentMethod) => {
      if (userId === null) {
        const updated = afterMarkedPaid(payment);
        demoAdded.current += 1;
        const entry: Activity = {
          id: `demo-activity-${demoAdded.current}`,
          name: payment.name,
          category: payment.category,
          amount: payment.amount,
          paidOn,
          method,
          status: "paid",
        };
        setDemoPayments((current) => current.map((item) => (item.id === payment.id ? updated : item)));
        setDemoActivity((current) => [entry, ...current].sort((a, b) => b.paidOn.localeCompare(a.paidOn)));
        return updated;
      }
      try {
        const saved = await markPaymentPaid(payment, paidOn, method);
        queryClient.setQueryData<Payment[]>(paymentsKey(userId), (current) =>
          (current ?? []).map((item) => (item.id === saved.id ? saved : item)),
        );
        return saved;
      } finally {
        // Also after a failure: the payment may have changed elsewhere, so show what is saved.
        void queryClient.invalidateQueries({ queryKey: paymentsKey(userId) });
        void queryClient.invalidateQueries({ queryKey: activityKey(userId) });
      }
    },
    [userId, queryClient],
  );

  const deletePayment = useCallback(
    async (id: string) => {
      if (userId === null) {
        setDemoPayments((current) => current.filter((item) => item.id !== id));
        return;
      }
      await deleteSavedPayment(id, userId);
      queryClient.setQueryData<Payment[]>(paymentsKey(userId), (current) => (current ?? []).filter((item) => item.id !== id));
      void queryClient.invalidateQueries({ queryKey: paymentsKey(userId) });
      void queryClient.invalidateQueries({ queryKey: activityKey(userId) });
    },
    [userId, queryClient],
  );

  const { refetch: refetchPayments } = paymentsQuery;
  const { refetch: refetchActivity } = activityQuery;
  const retry = useCallback(() => {
    void refetchPayments();
    void refetchActivity();
  }, [refetchPayments, refetchActivity]);

  const value = useMemo<PaymentsContextValue>(() => {
    if (userId === null) {
      return {
        mode: "demo",
        status: "ready",
        errorMessage: null,
        retry,
        today: DEMO_TODAY,
        payments: demoPayments.filter(isActive),
        completedPayments: demoPayments.filter(isCompleted),
        activity: demoActivity,
        addPayment,
        updatePayment,
        markPaid,
        deletePayment,
      };
    }
    const failure = paymentsQuery.error ?? activityQuery.error;
    const saved = paymentsQuery.data ?? NO_PAYMENTS;
    const loaded = paymentsQuery.data !== undefined && activityQuery.data !== undefined && realToday !== null;
    return {
      mode: "account",
      status: loaded ? "ready" : failure ? "error" : "loading",
      errorMessage: failure ? failure.message : null,
      retry,
      today: realToday ?? DEMO_TODAY,
      payments: saved.filter(isActive),
      completedPayments: saved.filter(isCompleted),
      activity: activityQuery.data ?? NO_ACTIVITY,
      addPayment,
      updatePayment,
      markPaid,
      deletePayment,
    };
  }, [userId, demoPayments, demoActivity, realToday, paymentsQuery.data, paymentsQuery.error, activityQuery.data, activityQuery.error, addPayment, updatePayment, markPaid, deletePayment, retry]);

  return <PaymentsContext.Provider value={value}>{children}</PaymentsContext.Provider>;
}

export function usePayments(): PaymentsContextValue {
  const value = useContext(PaymentsContext);
  if (!value) throw new Error("usePayments must be used inside PaymentsProvider");
  return value;
}
