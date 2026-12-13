import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock, Download, Loader2, Snowflake } from "lucide-react";
import { Layout } from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { CAL_URL } from "@/lib/cal";
import { describeLessons, formatUsd, paymentDetails, type GiftCardOrder as Order } from "@/lib/gift-cards";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const GiftCardOrder = () => {
  const { token } = useParams();
  const valid = !!token && UUID.test(token);
  const [downloading, setDownloading] = useState(false);

  const { data: order, isLoading, isError } = useQuery({
    queryKey: ["gift-card-order", token],
    enabled: valid,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_gift_card", { _order_token: token! });
      if (error) throw error;
      return data as Order | null;
    },
    // keep checking while the payment is pending, so the card unlocks without a reload
    refetchInterval: (q) => (q.state.data?.payment_status === "awaiting_payment" ? 20000 : false),
  });

  const download = async () => {
    if (!order) return;
    setDownloading(true);
    try {
      const { buildGiftCardPdf } = await import("@/lib/gift-card-pdf");
      buildGiftCardPdf({
        playerEmail: order.player_email || order.buyer_email,
        playerName: order.player_name,
        buyerName: order.buyer_name,
        note: order.note,
        lessonType: order.lesson_type,
        lessonCount: order.lesson_count,
      }).save(`coach-z-gift-card-${order.player_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "player"}.pdf`);
    } catch {
      toast({ title: "couldn't make the pdf", description: "please try again.", variant: "destructive" });
    } finally {
      setDownloading(false);
    }
  };

  if (!valid || (!isLoading && !isError && !order)) {
    return (
      <Layout>
        <section className="mx-auto max-w-2xl px-6 py-24 text-center">
          <h1 className="font-display text-4xl">we couldn't find that gift card.</h1>
          <p className="mt-4 text-muted-foreground">check the link, or start a new one.</p>
          <Link to="/gift-cards" className="mt-8 inline-flex rounded-full bg-foreground px-7 py-3.5 text-sm font-medium text-background">
            holiday gift cards
          </Link>
        </section>
      </Layout>
    );
  }

  if (isLoading || !order) {
    return (
      <Layout>
        <section className="mx-auto max-w-2xl px-6 py-24 text-center text-muted-foreground">
          {isError ? "something went wrong loading your gift card. please refresh the page." : <Loader2 className="mx-auto h-6 w-6 animate-spin" />}
        </section>
      </Layout>
    );
  }

  const paid = order.payment_status === "paid";
  const cancelled = order.payment_status === "cancelled";
  const payTo = paymentDetails[order.payment_method];

  return (
    <Layout>
      <section className="mx-auto max-w-2xl px-6 pt-20 pb-24">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-accent">
          <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
          holiday gift card
        </span>
        <h1 className="mt-4 font-display text-4xl md:text-5xl leading-[1.05]">
          {cancelled
            ? "this gift card was cancelled."
            : paid
              ? `${order.player_name}'s gift card is ready.`
              : "almost there — one step left."}
        </h1>

        <div className="mt-8 rounded-2xl border border-border bg-card p-6 md:p-8">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">for</dt>
              <dd className="text-right font-medium">{order.player_name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">includes</dt>
              <dd className="text-right font-medium">{describeLessons(order.lesson_type, order.lesson_count)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">player's email</dt>
              <dd className="break-all text-right font-medium">{order.player_email || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">from</dt>
              <dd className="break-all text-right font-medium">
                {order.buyer_name} · {order.buyer_email}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
              <dt className="text-muted-foreground">total</dt>
              <dd className="font-display text-3xl">{formatUsd(order.amount_cents)}</dd>
            </div>
          </dl>
        </div>

        {!paid && !cancelled && (
          <div className="mt-6 rounded-2xl border border-accent/40 bg-accent/5 p-6 md:p-8">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent">
              <Clock className="h-4 w-4" aria-hidden="true" />
              waiting for your payment
            </p>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed">
              <li>
                send <strong>{formatUsd(order.amount_cents)}</strong> by <strong>{order.payment_method}</strong>
                {payTo ? (
                  <>
                    {" "}to <strong className="font-mono">{payTo}</strong>.
                  </>
                ) : (
                  <> — coach z will email you the {order.payment_method} details shortly.</>
                )}
              </li>
              <li>
                write <strong>gift card for {order.player_name}</strong> and your email <strong className="break-all">{order.buyer_email}</strong> in the payment note, so coach z can match it.
              </li>
            </ol>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              once your payment is received and confirmed, coach z will take care of the rest.
            </p>
          </div>
        )}

        {paid && (
          <div className="mt-6 rounded-2xl border border-primary/30 bg-primary/5 p-6 md:p-8">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              payment received — thank you
            </p>
            <button
              type="button"
              onClick={download}
              disabled={downloading}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-medium text-accent-foreground transition hover:bg-accent/90 disabled:opacity-60"
            >
              {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              download the printable gift card
            </button>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              to redeem: {order.player_name} books a lesson at{" "}
              <a href={CAL_URL} target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">
                {CAL_URL.replace("https://", "")}
              </a>{" "}
              using the email <span className="break-all font-medium text-foreground">{order.player_email || order.buyer_email}</span> — that's how coach z matches the booking to this gift card.
              {order.lesson_count > 1 && ` lessons used so far: ${order.lessons_used} of ${order.lesson_count}.`}
            </p>
          </div>
        )}

        <p className="mt-8 text-sm text-muted-foreground">
          questions? email{" "}
          <a href="mailto:contactme@coachziad.com" className="text-foreground underline underline-offset-4">
            contactme@coachziad.com
          </a>
          .
        </p>
      </section>
    </Layout>
  );
};

export default GiftCardOrder;
