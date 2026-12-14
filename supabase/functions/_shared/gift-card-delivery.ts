/** Receipt release policy is independent of the browser and email provider. */
export const receiptDeliveryDecision = (card: { payment_status: string; receipt_sent_at?: string | null }) => {
  if (card.payment_status !== "paid") return "unpaid";
  return card.receipt_sent_at ? "already-sent" : "send";
};
export const receiptIdempotencyKey = (id: string) => `gift-card-receipt-${id}`;