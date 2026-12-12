import { describe, expect, it } from "vitest";
import { giftCardAmountCents, giftCardSavingsCents } from "./gift-cards";

describe("gift card pricing", () => {
  it("charges the per-lesson rate for 1 and 3 lesson cards", () => {
    expect(giftCardAmountCents("private-60", 1)).toBe(14000);
    expect(giftCardAmountCents("private-90", 1)).toBe(21000);
    expect(giftCardAmountCents("semi-private-60", 1)).toBe(18000);
    expect(giftCardAmountCents("private-60", 3)).toBe(42000);
    expect(giftCardAmountCents("private-90", 3)).toBe(63000);
    expect(giftCardAmountCents("semi-private-60", 3)).toBe(54000);
  });

  it("sells the 6-lesson card for the price of 5", () => {
    expect(giftCardAmountCents("private-60", 6)).toBe(70000);
    expect(giftCardAmountCents("private-90", 6)).toBe(105000);
    expect(giftCardAmountCents("semi-private-60", 6)).toBe(90000);
    expect(giftCardSavingsCents("private-60", 6)).toBe(14000);
    expect(giftCardSavingsCents("private-60", 3)).toBe(0);
  });
});
