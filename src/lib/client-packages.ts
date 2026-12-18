/** coach z's book of business: packages sold, sessions used and client update emails. */
import { z } from "zod";
import { addMonths, format, parseISO } from "date-fns";
import type { Tables } from "@/integrations/supabase/types";
import { clinicGroups, masterclasses, masterclassPrice, privateTiers } from "./packages";
import { sessionsRemaining } from "../../supabase/functions/_shared/package-update";

export { buildPackageUpdate, sessionsRemaining, toItems } from "../../supabase/functions/_shared/package-update";

export type PackageSession = Pick<Tables<"package_sessions">, "id" | "session_date" | "worked_on" | "created_at">;
export type ClientPackage = Tables<"client_packages"> & { package_sessions: PackageSession[] };
export type PackageCategory = "private" | "clinic" | "masterclass" | "custom";

export type PackagePreset = {
  name: string; category: PackageCategory; sessions: number; minutes: number;
  amountCents: number; validMonths: number;
};

const cents = (usd: string) => Math.round(Number(usd.replace(/[^0-9.]/g, "")) * 100);

/** every package on /packages, read from the same list the public page shows */
export const packagePresets: PackagePreset[] = [
  ...privateTiers.flatMap((tier) => tier.prices.map((price) => ({
    name: `${tier.name} · private lessons · ${parseInt(price.label)} min`, category: "private" as const,
    sessions: parseInt(tier.sessions), minutes: parseInt(price.label), amountCents: cents(price.total),
    validMonths: tier.name === "match" ? 9 : 6,
  }))),
  ...clinicGroups.flatMap((group) => group.tiers.map((tier) => ({
    name: `${tier.name} · ${group.title}`, category: "clinic" as const,
    sessions: parseInt(tier.sessions), minutes: 90, amountCents: cents(tier.prices[0].total),
    validMonths: group.slug === "junior-development" || tier.name === "match" ? 9 : 6,
  }))),
  ...masterclasses.map((m) => ({
    name: `${m.shot} masterclass`, category: "masterclass" as const,
    sessions: 5, minutes: 60, amountCents: cents(masterclassPrice), validMonths: 4,
  })),
];

export const validUntil = (purchasedOn: string, months: number): string =>
  format(addMonths(parseISO(purchasedOn), months), "yyyy-MM-dd");

export const today = (): string => format(new Date(), "yyyy-MM-dd");

export const sessionsUsed = (p: Pick<ClientPackage, "sessions_used_at_start" | "package_sessions"> & { fractional_sessions_used?: number }): number =>
  p.sessions_used_at_start + (p.fractional_sessions_used ?? 0) + p.package_sessions.length;

export const remainingSessions = (p: ClientPackage): number => sessionsRemaining(p.sessions_total, sessionsUsed(p));

export type PackageState = "active" | "paused" | "expired" | "completed" | "cancelled";

/** cancelled wins, then a fully used package is completed, then the valid-until date, then paused */
export const packageState = (
  p: { status: string; sessions_total: number; expires_on: string | null }, used: number, onDate: string,
): PackageState => {
  if (p.status === "cancelled") return "cancelled";
  if (used >= p.sessions_total) return "completed";
  if (p.expires_on && p.expires_on < onDate) return "expired";
  return p.status === "paused" ? "paused" : "active";
};

/** what the update email starts from: notes of the latest sessions, newest first, without repeats */
export const recentWork = (sessions: PackageSession[], limit = 8): string[] => {
  const seen = new Set<string>();
  const items: string[] = [];
  const newestFirst = [...sessions].sort((a, b) =>
    b.session_date.localeCompare(a.session_date) || b.created_at.localeCompare(a.created_at));
  for (const s of newestFirst) {
    for (const raw of s.worked_on.split(/[,;\n]/)) {
      const item = raw.trim();
      if (!item || seen.has(item.toLowerCase())) continue;
      seen.add(item.toLowerCase());
      items.push(item);
      if (items.length === limit) return items;
    }
  }
  return items;
};

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "pick a date");

export const packageFormSchema = z.object({
  client_name: z.string().trim().min(1, "add the client's name").max(80),
  client_email: z.string().trim().toLowerCase().email("enter a valid email").max(200),
  client_phone: z.string().trim().max(30, "that phone number is too long"),
  player_name: z.string().trim().max(80),
  package_name: z.string().trim().min(1, "name the package").max(120),
  category: z.enum(["private", "clinic", "masterclass", "custom"]),
  session_minutes: z.coerce.number().int().min(15, "session length must be 15–240 minutes").max(240, "session length must be 15–240 minutes"),
  sessions_total: z.coerce.number().int().min(1, "a package needs at least 1 session").max(200),
  sessions_used_at_start: z.coerce.number().min(0),
  amount: z.coerce.number().min(0, "amount can't be negative").max(100000),
  payment_method: z.string().max(30),
  purchased_on: day,
  expires_on: day.or(z.literal("")),
  status: z.enum(["active", "paused", "cancelled"]),
  upcoming_focus: z.string().trim().max(2000),
  coach_notes: z.string().trim().max(2000),
}).refine((v) => v.sessions_used_at_start <= v.sessions_total, {
  message: "sessions already used can't be more than the package includes", path: ["sessions_used_at_start"],
});
