
## Gift cards
- Gift card orders are created and read by buyers only through the `create_gift_card` / `get_gift_card` database functions; the `gift_cards` table is admin-only. Why: buyers have no account, and the price must be computed server-side.
- Orders are identified by buyer name/email and `player_email`; the `gift_cards.code` column and the 8-argument `create_gift_card` are deprecated and unused. Why: the owner removed gift codes.
- Pricing lives in `src/lib/gift-cards.ts` and is mirrored in `gift_card_amount_cents` (SQL); change both together and keep `gift-cards.test.ts` passing.
- Admin access is the `admin` row in `user_roles`, auto-assigned by the `assign_coach_admin` trigger to one confirmed email. Why: never check admin by email in the browser.
- Tests run with `bunx vitest run` (vitest 3, since the project is on Vite 5).
- Gift card PDFs encode the shared CAL_URL as a vector QR and clickable link; keep both tied to the same URL so print and digital bookings agree.
- Receipt and PDF content live in `supabase/functions/_shared/gift-card-*.ts`, re-exported by browser helpers; share content so attached and downloaded cards match.
- Gift card terms are one list in `_shared/gift-card-content.ts`, used by the receipt text, the email HTML and the card footer; the card avatar is an embedded JPEG in `_shared/gift-card-avatar.ts`. Why: emailed and downloaded cards must match with no network fetch.
- Payment confirmation and receipt sending use the admin-authenticated `gift-card-email` function through Resend's connector gateway; record receipt_sent_at and use a stable order idempotency key to prevent duplicates and allow failed sends to retry.

## Email
- Authentication emails use the scaffolded managed `auth-email-hook` and SDK handler; redeploy it after template edits. Why: the platform owns caller verification and delivery, not a local queue.
- Keep auth email copy lowercase and styles aligned with the site, with a white Body and web-safe font fallbacks. Why: email clients need a consistent, readable brand presentation.

## Client book of business
- Keep the admin package UI in `src/components/admin`, with session balances and summaries computed by security-invoker views so counts cover every record without bypassing admin access.
- Combine whole imported usage, fractional imported usage and logged sessions in every balance and email calculation; legacy whole-session fields stay compatible.
