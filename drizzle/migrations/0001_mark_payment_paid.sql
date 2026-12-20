ALTER TABLE public.payments ADD COLUMN status text NOT NULL DEFAULT 'active';
ALTER TABLE public.payments ADD CONSTRAINT payments_status_check CHECK (status IN ('active', 'completed'));

CREATE INDEX payment_activity_payment_id_idx ON public.payment_activity (payment_id);

-- Records the signed-in user's own report that a payment was paid: one history row plus the
-- matching change to the payment, in a single transaction. Runs with the caller's rights, so
-- the existing row-level security policies still apply.
CREATE FUNCTION public.mark_payment_paid(
  p_payment_id uuid,
  p_expected_due_date date,
  p_paid_on date,
  p_method text
)
RETURNS public.payments
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_user uuid := (select auth.uid());
  v_payment public.payments;
  v_next date;
  v_paid integer;
  v_completed boolean := false;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Sign in to record a payment.';
  END IF;
  IF p_paid_on IS NULL OR p_expected_due_date IS NULL THEN
    RAISE EXCEPTION 'Choose the date you paid.';
  END IF;
  -- One day of slack: the caller's local date can be ahead of the server's.
  IF p_paid_on > current_date + 1 THEN
    RAISE EXCEPTION 'The paid date cannot be in the future.';
  END IF;
  IF p_method IS NULL OR p_method NOT IN ('UPI', 'Cash', 'Credit card', 'Debit card', 'Bank transfer', 'Auto-debit', 'Other') THEN
    RAISE EXCEPTION 'Choose a payment method from the list.';
  END IF;

  SELECT * INTO v_payment
  FROM public.payments
  WHERE id = p_payment_id AND user_id = v_user
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'This payment no longer exists.';
  END IF;
  IF v_payment.status <> 'active' THEN
    RAISE EXCEPTION 'This payment is already completed.';
  END IF;
  -- A retry of an already recorded occurrence arrives with the old due date and stops here.
  IF v_payment.due_date <> p_expected_due_date THEN
    RAISE EXCEPTION 'This payment has changed and may already be recorded as paid. Check it before trying again.';
  END IF;

  v_paid := v_payment.instalment_paid;
  IF v_payment.category = 'instalment' THEN
    IF v_paid >= v_payment.instalment_total THEN
      RAISE EXCEPTION 'Every instalment is already recorded as paid.';
    END IF;
    v_paid := v_paid + 1;
    v_completed := v_paid >= v_payment.instalment_total;
  END IF;
  IF v_payment.frequency = 'one-time' THEN
    v_completed := true;
  END IF;

  v_next := v_payment.due_date;
  IF NOT v_completed THEN
    v_next := CASE v_payment.frequency
      WHEN 'weekly' THEN v_payment.due_date + 7
      WHEN 'monthly' THEN (v_payment.due_date + interval '1 month')::date
      WHEN 'quarterly' THEN (v_payment.due_date + interval '3 months')::date
      WHEN 'yearly' THEN (v_payment.due_date + interval '1 year')::date
    END;
  END IF;

  INSERT INTO public.payment_activity (user_id, payment_id, payment_name, category, amount, paid_on, method, status)
  VALUES (v_user, v_payment.id, v_payment.name, v_payment.category, v_payment.amount, p_paid_on, p_method, 'paid');

  UPDATE public.payments
  SET due_date = v_next,
      instalment_paid = v_paid,
      status = CASE WHEN v_completed THEN 'completed' ELSE 'active' END
  WHERE id = v_payment.id AND user_id = v_user
  RETURNING * INTO v_payment;

  RETURN v_payment;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.mark_payment_paid(uuid, date, date, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_payment_paid(uuid, date, date, text) TO authenticated, service_role;