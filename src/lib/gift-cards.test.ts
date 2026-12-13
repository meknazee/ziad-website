import { describe, expect, it } from "vitest";
import { giftCardAmountCents, giftCardOrderSchema, giftCardSavingsCents } from "./gift-cards";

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

describe("gift card order details", () => {
  const order = {
    player_name: "mia",
    player_email: "mia@example.com",
    note: "",
    buyer_name: "sam parent",
    buyer_email: "sam@example.com",
    buyer_phone: "",
  };

  it("accepts an order with the client's name and email and the player's email", () => {
    expect(giftCardOrderSchema.safeParse(order).success).toBe(true);
  });

  it("requires the client's name, the client's email and the player's email", () => {
    expect(giftCardOrderSchema.safeParse({ ...order, player_email: "" }).success).toBe(false);
    expect(giftCardOrderSchema.safeParse({ ...order, player_email: "mia" }).success).toBe(false);
    expect(giftCardOrderSchema.safeParse({ ...order, buyer_email: "" }).success).toBe(false);
    expect(giftCardOrderSchema.safeParse({ ...order, buyer_name: " " }).success).toBe(false);
  });
});
