import { describe, expect, it } from "vitest";
import { buildGiftCardReceipt, giftCardReceiptMailto } from "./gift-card-receipt";
import type { GiftCardOrder } from "./gift-cards";

const order: GiftCardOrder = {
  lesson_type: "private-60", lesson_count: 6, amount_cents: 70000,
  buyer_name: "sam", buyer_email: "sam@example.com", player_name: "mia",
  player_email: "mia@example.com", note: "", payment_method: "zelle",
  payment_status: "paid", lessons_used: 0, created_at: "2026-12-13T20:00:00Z",
};
const url = "https://coachziad.com/gift-cards/order/test-token";

describe("gift card receipt eligibility", () => {
  it("only creates a receipt after coach z confirms payment", () => {
    expect(buildGiftCardReceipt({ ...order, payment_status: "awaiting_payment" }, url)).toBeNull();
    expect(giftCardReceiptMailto({ ...order, payment_status: "cancelled" }, url)).toBeNull();
    expect(buildGiftCardReceipt(order, url)).not.toBeNull();
  });

  it("addresses the receipt to the client, not the gifted player", () => {
    expect(buildGiftCardReceipt(order, url)?.recipient).toBe("sam@example.com");
    expect(giftCardReceiptMailto(order, url)?.split("?")[0]).toBe("mailto:sam%40example.com");
  });

  it("states the terms, including availability, and still ends with the sign-off", () => {
    const receipt = buildGiftCardReceipt(order, url)!;
    expect(receipt.body).toContain("terms & conditions:");
    expect(receipt.body).toContain("bookings are subject to court and coach's availability.");
    expect(receipt.terms.map((t) => t.title)).toEqual([
      "booking & redemption", "availability", "validity",
      "rescheduling & cancellations", "weather & coach reschedules", "refunds & transfers",
    ]);
    expect(receipt.body.endsWith("see you on the court!")).toBe(true);
  });
});
