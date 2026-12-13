/** holiday gift cards: lesson rates, card sizes and pricing. the database repeats this pricing and is the source of truth for what is charged. */

import { z } from "zod";

export type LessonTypeSlug = "private-60" | "private-90" | "semi-private-60";

export type LessonType = {
  slug: LessonTypeSlug;
  label: string;
  duration: string;
  detail: string;
  rateCents: number;
};

export const lessonTypes: LessonType[] = [
  { slug: "private-60", label: "private lesson", duration: "60 min", detail: "one-on-one with coach z", rateCents: 14000 },
  { slug: "private-90", label: "private lesson", duration: "90 min", detail: "one-on-one, the deep-dive session", rateCents: 21000 },
  { slug: "semi-private-60", label: "semi-private lesson", duration: "60 min", detail: "two players sharing the court", rateCents: 18000 },
];

export const cardSizes = [1, 3, 6] as const;
export type CardSize = (typeof cardSizes)[number];

export type PaymentMethod = "zelle" | "venmo";

/**
 * where parents send the money. null means the detail isn't known yet,
 * and the page says coach z will send it by email instead.
 */
export const paymentDetails: Record<PaymentMethod, string | null> = {
  zelle: "coachziad23",
  venmo: "@coach-ziad",
};

export const getLessonType = (slug: string): LessonType | undefined =>
  lessonTypes.find((t) => t.slug === slug);

/** the 6-lesson card is sold for the price of 5 */
export const paidLessons = (count: CardSize): number => (count === 6 ? 5 : count);

export const giftCardAmountCents = (slug: LessonTypeSlug, count: CardSize): number =>
  getLessonType(slug)!.rateCents * paidLessons(count);

export const giftCardSavingsCents = (slug: LessonTypeSlug, count: CardSize): number =>
  getLessonType(slug)!.rateCents * (count - paidLessons(count));

export const formatUsd = (cents: number): string =>
  `$${(cents / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

/** e.g. "3 private lessons · 60 min" */
export const describeLessons = (slug: string, count: number): string => {
  const t = getLessonType(slug);
  if (!t) return `${count} lessons`;
  return `${count} ${t.label}${count === 1 ? "" : "s"} · ${t.duration}`;
};

export type GiftCardOrder = {
  lesson_type: string;
  lesson_count: number;
  amount_cents: number;
  buyer_name: string;
  buyer_email: string;
  player_name: string;
  /** empty on orders placed before the player's email was collected */
  player_email: string;
  note: string;
  payment_method: PaymentMethod;
  payment_status: "awaiting_payment" | "paid" | "cancelled";
  lessons_used: number;
  created_at: string;
};

/** who the gift card is from and for: coach z matches payments and bookings on these, so all four are required. */
export const giftCardOrderSchema = z.object({
  player_name: z.string().trim().min(1, "add the player's name").max(60, "player's name is too long"),
  player_email: z.string().trim().email("add the player's email").max(200),
  note: z.string().trim().max(200, "keep the note under 200 characters"),
  buyer_name: z.string().trim().min(1, "add your name").max(80, "your name is too long"),
  buyer_email: z.string().trim().email("add your email").max(200),
  buyer_phone: z.string().trim().max(30, "phone number is too long"),
});
