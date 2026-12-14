import { describe, expect, it } from "vitest";
import { receiptDeliveryDecision, receiptIdempotencyKey } from "../../supabase/functions/_shared/gift-card-delivery";
import { buildGiftCardPdf } from "./gift-card-pdf";

describe("automatic gift card delivery", () => {
  it("requires confirmed payment before emailing the card", () => {
    expect(receiptDeliveryDecision({ payment_status: "awaiting_payment" })).toBe("unpaid");
    expect(receiptDeliveryDecision({ payment_status: "cancelled" })).toBe("unpaid");
    expect(receiptDeliveryDecision({ payment_status: "paid" })).toBe("send");
  });
  it("does not send a second receipt after successful sending", () => {
    expect(receiptDeliveryDecision({ payment_status: "paid", receipt_sent_at: "2026-12-14" })).toBe("already-sent");
  });
  it("allows failed sends to retry with the same provider duplicate-protection key", () => {
    expect(receiptDeliveryDecision({ payment_status: "paid", receipt_sent_at: null })).toBe("send");
    expect(receiptIdempotencyKey("order-1")).toBe("gift-card-receipt-order-1");
    expect(receiptIdempotencyKey("order-2")).not.toBe(receiptIdempotencyKey("order-1"));
  });
  it("creates an actual PDF attachment from the shared gift-card renderer", () => {
    const doc = buildGiftCardPdf({ playerEmail: "player@example.com", playerName: "test player", buyerName: "test buyer", note: "", lessonType: "private-60", lessonCount: 6 });
    expect(doc.output().startsWith("%PDF-")).toBe(true);
    expect(doc.output()).toContain("see you on the court!");
    expect(doc.output()).toContain("https://cal.com/coach-ziad");
    expect(doc.output("datauristring").split(",")[1].length).toBeGreaterThan(1000);
  });
});