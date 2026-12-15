import { CAL_URL, describeLessons, formatUsd, giftCardTerms } from "./gift-card-content.ts";

export type ReceiptOrder = {
  buyer_name: string; buyer_email: string; player_name: string; player_email: string;
  lesson_type: string; lesson_count: number; amount_cents: number;
  payment_status: string; payment_method: string;
};

/** Only confirmed orders can produce a receipt. The private link stays buyer-only. */
export const buildGiftCardReceipt = (order: ReceiptOrder, cardUrl: string) => {
  if (order.payment_status !== "paid") return null;
  const message = [
    `hi ${order.buyer_name},`,
    "",
    "thank you! coach z has received and confirmed your payment.",
    "",
    `paid: ${formatUsd(order.amount_cents)} via ${order.payment_method}`,
    `includes: ${describeLessons(order.lesson_type, order.lesson_count)}`,
    `for: ${order.player_name}`,
    `player's booking email: ${order.player_email || order.buyer_email}`,
    "",
    "your printable gift card is attached. you can also download it from your private link:",
    cardUrl,
    "the card includes a clickable booking link and a qr code.",
    "",
    "how to book your lessons:",
    `1. visit ${CAL_URL} or scan the qr code on your gift card.`,
    "2. choose your lesson type, then an available date and time.",
    `3. book using ${order.player_email || order.buyer_email} and complete your booking.`,
  ].join("\n");
  const signoff = ["coach z", "contactme@coachziad.com", "see you on the court!"].join("\n");
  return {
    recipient: order.buyer_email,
    subject: `payment receipt — coach z gift card for ${order.player_name}`,
    /** the same email in parts, so the html version can set the terms apart */
    message,
    terms: giftCardTerms,
    signoff,
    body: [
      message,
      "",
      "terms & conditions:",
      ...giftCardTerms.map((t) => `- ${t.title}: ${t.text}`),
      "",
      signoff,
    ].join("\n"),
  };
};

export const giftCardReceiptMailto = (order: ReceiptOrder, cardUrl: string): string | null => {
  const receipt = buildGiftCardReceipt(order, cardUrl);
  if (!receipt) return null;
  return `mailto:${encodeURIComponent(receipt.recipient)}?subject=${encodeURIComponent(receipt.subject)}&body=${encodeURIComponent(receipt.body)}`;
};