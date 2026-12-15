# DueWise: finish sign-in and saved payments

## Where the app stands today

Checked in the code and the database just now:

- Sign-in is already wired in the app (previous step): sign up, sign in, sign out, session kept across reloads, account menu, and a sign-in error page. Enabled methods: email one-time code, Google and Lovable. Email + password is off.
- `PaymentsProvider` already has two modes: signed out shows the sample data labelled "Demo only"; signed in reads only that user's rows from `payments` and `payment_activity`, with loading and error screens and no fallback to sample data.
- Adding a payment while signed in is already sent to the database with `user_id` from the session, but **the database rejects it**.
- Both tables are empty (0 rows each). RLS is on, and the four `auth.uid() = user_id` policies per table are in place.
- Editing and deleting a payment do not exist anywhere in the app yet.

## The blocker

`payments.user_id` and `payment_activity.user_id` each have a foreign key to `auth.users`. This project signs people in with Lovable Auth (the only supported sign-in here), and those users are never rows in `auth.users`. So every insert fails with a foreign-key error, even though RLS would allow it.

RLS already does the ownership check: `auth.uid()` is the Lovable Auth user id on every request. The foreign keys add nothing to security and only block writes.

## Steps

### 1. Remove the two foreign keys to `auth.users` (needs your approval)

- One small migration that drops `payments_user_id_fkey` and `payment_activity_user_id_fkey`.
- Nothing else changes: columns, check constraints, RLS policies, the `payment_activity.payment_id → payments.id` link and the `updated_at` trigger all stay.
- No data is affected; both tables are empty.
- This reverses your earlier "no migrations" instruction for this one change only. Without it, no signed-in user can save anything.

### 2. Confirm saving works

- Sign in as the app's test account, add a payment, reload, and confirm it is still there and counted in the totals.
- Confirm a second account cannot see it.
- Remove the test row afterwards so production stays clean.

### 3. Edit a payment

- Add an "Edit" action on each payment row (a small "more" menu on the row, same style as the rest of the app).
- Reuse the existing add-payment form, pre-filled, with the title "Edit payment".
- Signed in: updates the row in the database. Demo mode: updates the in-memory sample list only.
- Errors are shown inside the form; nothing changes on screen if the save fails.

### 4. Delete a payment

- Add "Delete" to the same row menu, with a confirmation prompt.
- Signed in: deletes the row; its past activity entries stay (the database already unlinks them). Demo mode: removes it from the in-memory list.
- A failed delete shows a message and leaves the row in place.

### 5. Tests and checks

- Unit tests: mapping an edited payment to the update row (owner never changes, instalment progress kept only for instalments), plus the existing mapping and money tests.
- In the running app as the test account: add, edit, delete, reload after each; signed out: demo label still shows and demo edits are not saved.
- Build check after each change.

## What you need to do in Lovable

- Approve this plan.
- Approve the database change in step 1 when prompted.
- No secrets or keys are needed from you. The app uses the built-in connection and each user's own sign-in token; the service-role key is not used for payments.
- Optional: manage app users under More → Users.

## What I cannot check from here

- Completing a real sign-in or sign-up on the hosted page (it refuses the sandbox address), and opening Manage account. I will check signed-in behaviour with the app's test account; please try one real sign-up in the preview after the build.

## Technical details

Files that change:

- New migration: `ALTER TABLE public.payments DROP CONSTRAINT payments_user_id_fkey;` and `ALTER TABLE public.payment_activity DROP CONSTRAINT payment_activity_user_id_fkey;`
- `src/lib/payment-rows.ts`: add `paymentToUpdate` (never includes `user_id`).
- `src/lib/payments-data.ts`: add `updatePayment` and `deletePayment`, each filtered by `id` and `user_id`, returning an error when no row was changed.
- `src/components/payments/payments-provider.tsx`: add `updatePayment` and `deletePayment` to the context for both modes; update the cached list, then refetch.
- `src/components/payments/add-payment-dialog.tsx`: accept an optional payment to edit.
- `src/components/payments/payment-row.tsx`: row menu with Edit and Delete; a delete confirmation.
- `src/test/payment-rows.test.ts`: tests for the update mapping.
- `AGENTS.md`: note that user ids are plain UUIDs with no foreign key to `auth.users`.

Files that stay as they are: the generated database client and auth files, `src/start.ts`, routes, sample data, styles and navigation.

Sign-in files already in place (no change planned): `src/routes/__root.tsx`, `src/lib/session.functions.ts`, `src/components/layout/auth-actions.ts`, `account-menu.tsx`, `src/routes/sign-in-error.tsx`, `src/integrations/auth/*`.

## Optional ideas

- Turn on email + password sign-in alongside the email code.
- Revoke the unused table permissions for signed-out visitors on both tables. They cannot read or write anything today because no policy covers them, so this is tidying only.
- A "Mark as paid" action that writes to `payment_activity`; today that table is read-only in the app.
