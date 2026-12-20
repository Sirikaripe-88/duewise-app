<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (DueWise)

- Sign-in is Lovable Auth (`lovable.auth`, hosted pages); never `supabase.auth`. The session is loaded in the root route and passed to `AuthSessionProvider`; sign-in, sign-up, sign-out and account calls live in `src/components/layout/auth-actions.ts`. Why: one place for auth wiring.
- `PaymentsProvider` has two modes. Signed out: demo data from `src/lib/sample-data.ts`, in memory, labelled demo-only. Signed in: only that user's rows from the Cloud database via `src/lib/payments-data.ts`; never fall back to sample data, and never write sample rows to the database. Loading and load errors are shown by `PaymentsGate`. Why: real users must only ever see their own saved data.
- Database rows are mapped to the `Payment`/`Activity` shapes only in `src/lib/payment-rows.ts`, tested in `src/test/payment-rows.test.ts`. Why: components stay unaware of column names.
- No payment processing.
- Money and date maths (totals, monthly equivalents, due labels, currency formatting) live in `src/lib/payments.ts`, tested in `src/test/payments.test.ts`; components never recompute them. Why: one source of truth for the numbers.
- "Today" comes from `usePayments().today` and is passed to the date helpers: the fixed `DEMO_TODAY` in demo mode, the browser's real date when signed in (set after mount). Never call `new Date()` during render. Why: keeps server and browser renders identical.
- Components: `src/components/layout` (shell, sidebar, page/section wrappers), `src/components/payments` (shared payment UI, add-payment dialog, provider), `src/components/dashboard` (dashboard-only sections). Subscriptions, Bills and Instalments pages all render `CategoryPage`. Why: keep pages thin and reuse rows and cards.
- Colours come from tokens in `src/styles.css` (purple primary, success/warning/info with `-soft` pairs); no hard-coded colour classes.
- User ids in `public` tables are plain UUIDs with no foreign key to `auth.users`; ownership is enforced by RLS (`auth.uid() = user_id`). Why: Lovable Auth users are not rows in `auth.users`, so such a foreign key rejects every insert.
- "Mark as paid" goes through the `mark_payment_paid` database function (history row plus payment update in one transaction, caller's rights, refuses a repeat for the same due date); never write the two changes separately from the app. `afterMarkedPaid` in `src/lib/payments.ts` mirrors it for demo mode. Why: history and the payment must never disagree.
- `usePayments().payments` holds active payments only; completed ones are in `completedPayments`. Why: totals and upcoming lists must not count what is fully paid.
