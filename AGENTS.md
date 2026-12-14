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

- Frontend only for now: no database, sign-in or payment processing. Data lives in `src/lib/sample-data.ts` and in memory via `PaymentsProvider`. Why: the user asked to hold the backend for a later step.
- Money and date maths (totals, monthly equivalents, due labels, currency formatting) live in `src/lib/payments.ts`, tested in `src/test/payments.test.ts`; components never recompute them. Why: one source of truth for the numbers.
- "Today" comes from `DEMO_TODAY` in `src/lib/payments.ts`, not `new Date()`. Why: keeps server and browser renders identical while data is sample-only; replace when real data arrives.
- Components: `src/components/layout` (shell, sidebar, page/section wrappers), `src/components/payments` (shared payment UI, add-payment dialog, provider), `src/components/dashboard` (dashboard-only sections). Subscriptions, Bills and Instalments pages all render `CategoryPage`. Why: keep pages thin and reuse rows and cards.
- Colours come from tokens in `src/styles.css` (purple primary, success/warning/info with `-soft` pairs); no hard-coded colour classes.
