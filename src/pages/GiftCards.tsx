import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import type { z } from "zod";
import { Check, Gift, Loader2, Printer, CalendarCheck, Snowflake } from "lucide-react";
import { Layout } from "@/components/Layout";
import { CoachAvatar } from "@/components/CoachAvatar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  cardSizes,
  describeLessons,
  formatUsd,
  getLessonType,
  giftCardAmountCents,
  giftCardOrderSchema as schema,
  giftCardSavingsCents,
  lessonTypes,
  type CardSize,
  type LessonTypeSlug,
  type PaymentMethod,
} from "@/lib/gift-cards";

const inputCls =
  "w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/20";

const steps = [
  { icon: Gift, title: "pick the gift", text: "one, three or six lessons — private or semi-private." },
  { icon: Printer, title: "print the card", text: "a festive card with the player's name, ready once your payment is in." },
  { icon: CalendarCheck, title: "they book", text: "the player picks a time online, using their own email." },
];

const GiftCards = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const typeSlug = (getLessonType(params.get("lesson") ?? "")?.slug ?? "private-60") as LessonTypeSlug;
  const sizeParam = Number(params.get("lessons"));
  const size = (cardSizes.includes(sizeParam as CardSize) ? sizeParam : 6) as CardSize;
  const setParam = (key: string, value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set(key, value);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );

  const [form, setForm] = useState({ player_name: "", player_email: "", note: "", buyer_name: "", buyer_email: "", buyer_phone: "" });
  const [method, setMethod] = useState<PaymentMethod>("zelle");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const total = giftCardAmountCents(typeSlug, size);
  const savings = giftCardSavingsCents(typeSlug, size);

  const order = useMutation({
    mutationFn: async (values: z.infer<typeof schema>) => {
      const { data, error } = await supabase.rpc("create_gift_card", {
        _lesson_type: typeSlug,
        _lesson_count: size,
        _buyer_name: values.buyer_name,
        _buyer_email: values.buyer_email,
        _buyer_phone: values.buyer_phone,
        _player_name: values.player_name,
        _player_email: values.player_email,
        _note: values.note,
        _payment_method: method,
      });
      if (error) throw error;
      return data as { order_token: string };
    },
    onSuccess: (data) => navigate(`/gift-cards/order/${data.order_token}`),
    onError: () =>
      toast({
        title: "that didn't go through",
        description: "please try again, or email contactme@coachziad.com.",
        variant: "destructive",
      }),
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast({ title: "check the form", description: parsed.error.issues[0]?.message, variant: "destructive" });
      return;
    }
    order.mutate(parsed.data);
  };

  return (
    <Layout>
      <section className="mx-auto max-w-6xl px-6 pt-20 pb-12">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-accent">
          <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
          holiday gift cards
        </span>
        <h1 className="mt-4 font-display text-5xl md:text-6xl leading-[1] max-w-3xl">
          give the gift of <em className="text-accent not-italic">tennis</em> this holiday.
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
          lessons with coach z, wrapped up in a printable gift card. choose six lessons and the sixth one is on me.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="rounded-lg border border-border bg-card/60 p-5">
              <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
              <p className="mt-3 font-display text-xl">
                {i + 1}. {title}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <form onSubmit={onSubmit} className="mx-auto grid max-w-6xl gap-10 px-6 pb-24 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-12">
          <fieldset>
            <legend className="font-display text-3xl">1. choose the lesson</legend>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {lessonTypes.map((t) => {
                const active = t.slug === typeSlug;
                return (
                  <button
                    key={t.slug}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setParam("lesson", t.slug)}
                    className={`flex flex-col items-start rounded-lg border p-5 text-left transition ${
                      active ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border bg-card hover:border-primary/50"
                    }`}
                  >
                    <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{t.duration}</span>
                    <span className="mt-1 block font-display text-2xl leading-tight">{t.label}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{t.detail}</span>
                    <span className="mt-4 block font-medium">{formatUsd(t.rateCents)} / lesson</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-display text-3xl">2. choose the card</legend>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {cardSizes.map((n) => {
                const active = n === size;
                const price = giftCardAmountCents(typeSlug, n);
                const saved = giftCardSavingsCents(typeSlug, n);
                return (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setParam("lessons", String(n))}
                    className={`relative flex flex-col items-start rounded-lg border p-5 text-left transition ${
                      active ? "border-accent bg-accent/5 ring-2 ring-accent/25" : "border-border bg-card hover:border-accent/50"
                    }`}
                  >
                    {saved > 0 && (
                      <span className="absolute -top-3 left-4 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                        6 for the price of 5
                      </span>
                    )}
                    <span className="block font-display text-4xl">{n}</span>
                    <span className="block text-sm text-muted-foreground">{n === 1 ? "lesson" : "lessons"}</span>
                    <span className="mt-4 block font-display text-2xl">{formatUsd(price)}</span>
                    {saved > 0 ? (
                      <span className="block text-sm text-accent">
                        <s className="text-muted-foreground">{formatUsd(price + saved)}</s> · save {formatUsd(saved)}
                      </span>
                    ) : (
                      <span className="block text-sm text-muted-foreground">
                        {n === 1 ? "a great stocking stuffer" : "a strong start to the new year"}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-display text-3xl">3. make it personal</legend>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium">player's name</span>
                <input className={inputCls} value={form.player_name} onChange={set("player_name")} maxLength={60} required />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium">player's email</span>
                <input className={inputCls} type="email" value={form.player_email} onChange={set("player_email")} maxLength={200} required />
                <span className="mt-1.5 block text-xs text-muted-foreground">the player books their lessons with this email.</span>
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1.5 flex justify-between font-medium">
                  a short note for the card (optional)
                  <span className="font-normal text-muted-foreground">{form.note.length}/200</span>
                </span>
                <textarea className={inputCls} rows={3} value={form.note} onChange={set("note")} maxLength={200} />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium">your name</span>
                <input className={inputCls} value={form.buyer_name} onChange={set("buyer_name")} maxLength={80} autoComplete="name" required />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium">your email</span>
                <input className={inputCls} type="email" value={form.buyer_email} onChange={set("buyer_email")} maxLength={200} autoComplete="email" required />
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1.5 block font-medium">your phone (optional)</span>
                <input className={inputCls} type="tel" value={form.buyer_phone} onChange={set("buyer_phone")} maxLength={30} autoComplete="tel" />
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-display text-3xl">4. how you'll pay</legend>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {(["zelle", "venmo"] as PaymentMethod[]).map((m) => {
                const active = m === method;
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMethod(m)}
                    className={`flex items-center justify-between rounded-lg border p-5 text-left transition ${
                      active ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border bg-card hover:border-primary/50"
                    }`}
                  >
                    <span className="font-display text-2xl">{m}</span>
                    {active && <Check className="h-5 w-5 text-primary" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              no card details needed here — you'll get the payment instructions on the next page.
            </p>
          </fieldset>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <CoachAvatar size="md" />
              <div>
                <p className="font-display text-lg">your gift card</p>
                <p className="text-xs text-muted-foreground">lessons with coach z</p>
              </div>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">for</dt>
                <dd className="text-right font-medium">{form.player_name.trim() || "the player"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">includes</dt>
                <dd className="text-right font-medium">{describeLessons(typeSlug, size)}</dd>
              </div>
              {savings > 0 && (
                <div className="flex justify-between gap-4 text-accent">
                  <dt>holiday bonus</dt>
                  <dd className="text-right font-medium">1 lesson free · {formatUsd(savings)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
                <dt className="text-muted-foreground">total</dt>
                <dd className="font-display text-3xl">{formatUsd(total)}</dd>
              </div>
            </dl>
            <button
              type="submit"
              disabled={order.isPending}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-medium text-accent-foreground transition hover:bg-accent/90 disabled:opacity-60"
            >
              {order.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />}
              get the gift card
            </button>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              pay by {method} on the next page. the printable gift card unlocks as soon as coach z confirms your payment.
            </p>
          </div>
        </aside>
      </form>
    </Layout>
  );
};

export default GiftCards;
