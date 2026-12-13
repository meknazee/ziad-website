
## Gift cards
- Gift card orders are created and read by buyers only through the `create_gift_card` / `get_gift_card` database functions; the `gift_cards` table is admin-only. Why: buyers have no account, and the price must be computed server-side.
- Orders are identified by buyer name/email and `player_email`; the `gift_cards.code` column and the 8-argument `create_gift_card` are deprecated and unused. Why: the owner removed gift codes.
- Pricing lives in `src/lib/gift-cards.ts` and is mirrored in `gift_card_amount_cents` (SQL); change both together and keep `gift-cards.test.ts` passing.
- Admin access is the `admin` row in `user_roles`, auto-assigned by the `assign_coach_admin` trigger to one confirmed email. Why: never check admin by email in the browser.
- Tests run with `bunx vitest run` (vitest 3, since the project is on Vite 5).
