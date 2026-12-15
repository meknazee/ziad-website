/** Shared display-only gift-card content for browser PDFs and server emails. */
export const CAL_URL = "https://cal.com/coach-ziad";
export const formatUsd = (cents: number): string =>
  `$${(cents / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
export const describeLessons = (slug: string, count: number): string => {
  const descriptions: Record<string, [string, string]> = {
    "private-60": ["private lesson", "60 min"],
    "private-90": ["private lesson", "90 min"],
    "semi-private-60": ["semi-private lesson", "60 min"],
  };
  const t = descriptions[slug];
  return t ? `${count} ${t[0]}${count === 1 ? "" : "s"} · ${t[1]}` : `${count} lessons`;
};

/** Gift card terms & conditions: shown in the receipt email; the short line is printed on the card. */
export const AVAILABILITY_TERM = "bookings are subject to court and coach's availability.";
export const giftCardTerms: { title: string; text: string }[] = [
  { title: "booking & redemption", text: `lessons are redeemed at ${CAL_URL.replace("https://", "")} by booking with the player's email address shown on the gift card.` },
  { title: "availability", text: AVAILABILITY_TERM },
  { title: "validity", text: "valid for 6 months from the payment confirmation date. unused lessons expire at the end of that period." },
  { title: "rescheduling & cancellations", text: "24 hours' notice is required to reschedule or cancel a lesson. late cancellations and no-shows count as a used lesson." },
  { title: "weather & coach reschedules", text: "lessons postponed for rain, court conditions or by coach z are rescheduled at no cost." },
  { title: "refunds & transfers", text: "non-refundable once the first lesson is redeemed. non-transferable without coach z's prior written approval." },
];
