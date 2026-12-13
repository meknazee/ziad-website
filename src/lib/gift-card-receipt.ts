import { CAL_URL } from "./cal";
import { describeLessons, formatUsd, type GiftCardOrder } from "./gift-cards";

type ReceiptOrder = Pick<GiftCardOrder, "buyer_name" | "buyer_email" | "player_name" | "player_email" | "lesson_type" | "lesson_count" | "amount_cents"> & {
  payment_status: string;
  payment_method: string;
};

/** Only confirmed orders can produce a receipt. The private link stays buyer-only. */
export const buildGiftCardReceipt = (order: ReceiptOrder, cardUrl: string) => {
  if (order.payment_status !== "paid") return null;
  return {
    recipient: order.buyer_email,
    subject: `payment receipt — coach z gift card for ${order.player_name}`,
    body: [
      `hi ${order.buyer_name},`,
      "",
      "thank you! coach z has received and confirmed your payment.",
      "",
      `paid: ${formatUsd(order.amount_cents)} via ${order.payment_method}`,
      `includes: ${describeLessons(order.lesson_type, order.lesson_count)}`,
      `for: ${order.player_name}`,
      `player's booking email: ${order.player_email || order.buyer_email}`,
      "",
      "download and print your gift card from your private link:",
      cardUrl,
      "the card includes a clickable booking link and a qr code.",
      "",
      "how to book your lessons:",
      `1. visit ${CAL_URL} or scan the qr code on your gift card.`,
      "2. choose your lesson type, then an available date and time.",
      `3. book using ${order.player_email || order.buyer_email} and complete your booking.`,
      "",
      "coach z",
      "contactme@coachziad.com",
      "see you on the court!",
    ].join("\n"),
  };
};

export const giftCardReceiptMailto = (order: ReceiptOrder, cardUrl: string): string | null => {
  const receipt = buildGiftCardReceipt(order, cardUrl);
  if (!receipt) return null;
  return `mailto:${encodeURIComponent(receipt.recipient)}?subject=${encodeURIComponent(receipt.subject)}&body=${encodeURIComponent(receipt.body)}`;
};