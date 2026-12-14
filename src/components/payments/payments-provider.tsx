import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import type { Activity, Payment } from "@/lib/payments";
import { SAMPLE_ACTIVITY, SAMPLE_PAYMENTS } from "@/lib/sample-data";

export type NewPayment = Omit<Payment, "id" | "provider" | "autopay">;

interface PaymentsContextValue {
  payments: Payment[];
  activity: Activity[];
  addPayment: (payment: NewPayment) => void;
}

const PaymentsContext = createContext<PaymentsContextValue | null>(null);

// Holds the demo data in memory for this visit; nothing is saved yet.
export function PaymentsProvider({ children }: { children: ReactNode }) {
  const [payments, setPayments] = useState<Payment[]>(SAMPLE_PAYMENTS);

  const addPayment = useCallback((payment: NewPayment) => {
    setPayments((current) => [
      ...current,
      { ...payment, id: `new-${current.length + 1}`, provider: "Added manually", autopay: false },
    ]);
  }, []);

  const value = useMemo(
    () => ({ payments, activity: SAMPLE_ACTIVITY, addPayment }),
    [payments, addPayment],
  );

  return <PaymentsContext.Provider value={value}>{children}</PaymentsContext.Provider>;
}

export function usePayments(): PaymentsContextValue {
  const value = useContext(PaymentsContext);
  if (!value) throw new Error("usePayments must be used inside PaymentsProvider");
  return value;
}
