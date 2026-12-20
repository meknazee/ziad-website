import { Link, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Mail, Minus, Plus } from "lucide-react";
import { Layout } from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { describeLessons, formatUsd } from "@/lib/gift-cards";
import type { Tables, TablesUpdate } from "@/integrations/supabase/types";

import PackageBook from "@/components/admin/PackageBook";

type Card = Tables<"gift_cards">;

const statusLabel = (c: Card) => {
  if (c.payment_status === "cancelled") return { text: "cancelled", cls: "bg-muted text-muted-foreground" };
  if (c.payment_status === "awaiting_payment") return { text: "awaiting payment", cls: "bg-accent/15 text-accent" };
  if (c.lessons_used >= c.lesson_count) return { text: "used", cls: "bg-foreground text-background" };
  return { text: "paid · active", cls: "bg-primary/15 text-primary" };
};

const btn = "inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium transition hover:bg-secondary disabled:opacity-40";

const Shell = ({ children }: { children: React.ReactNode }) => (
  <Layout>
    <section className="mx-auto max-w-6xl px-6 pt-16 pb-24">{children}</section>
  </Layout>
);

const GiftCardsAdmin = () => {
  const { user, loading, signOut } = useAuth();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const packagesTab = params.get("tab") !== "gift-cards";

  const { data: isAdmin, isLoading: roleLoading } = useQuery({
    queryKey: ["is-admin", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", { _user_id: user!.id, _role: "admin" });
      if (error) throw error;
      return !!data;
    },
  });

  const { data: cards, isLoading, isError } = useQuery({
    queryKey: ["gift-cards-admin"],
    enabled: isAdmin === true,
    queryFn: async () => {
      const { data, error } = await supabase.from("gift_cards").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as Card[];
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: TablesUpdate<"gift_cards"> }) => {
      const { error } = await supabase.from("gift_cards").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["gift-cards-admin"] }),
    onError: () => toast({ title: "couldn't save that change", description: "please try again.", variant: "destructive" }),
  });

  const email = useMutation({
    mutationFn: async ({ id, confirmPayment = false }: { id: string; confirmPayment?: boolean }) => {
      const { data, error } = await supabase.functions.invoke("gift-card-email", { body: { id, confirmPayment } });
      if (error) {
        if (error instanceof FunctionsHttpError) {
          const details = await error.context.json().catch(() => null);
          throw new Error(details?.error ?? "couldn't send the receipt email");
        }
        throw error;
      }
      return data;
    },
    onSuccess: () => toast({ title: "receipt + printable gift card sent" }),
    onError: (error: Error) => toast({ title: "check the receipt email", description: error.message, variant: "destructive" }),
    onSettled: () => qc.invalidateQueries({ queryKey: ["gift-cards-admin"] }),
  });

  if (loading || (user && roleLoading)) {
    return (
      <Shell>
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
      </Shell>
    );
  }

  if (!user) {
    return (
      <Shell>
        <h1 className="font-display text-4xl">coach z’s dashboard</h1>
        <p className="mt-4 text-muted-foreground">this list is for coach z. sign in to see it.</p>
        <Link
          to="/auth?redirect=/gift-cards/admin"
          className="mt-8 inline-flex rounded-full bg-foreground px-7 py-3.5 text-sm font-medium text-background"
        >
          sign in
        </Link>
      </Shell>
    );
  }

  if (!isAdmin) {
    return (
      <Shell>
        <h1 className="font-display text-4xl">coach z’s dashboard</h1>
        <p className="mt-4 text-muted-foreground">
          you're signed in as {user.email}, which doesn't have access to this list.
        </p>
        <button type="button" onClick={signOut} className="mt-8 rounded-full border border-border px-7 py-3.5 text-sm font-medium">
          sign out
        </button>
      </Shell>
    );
  }

  const needle = q.trim().toLowerCase();
  const shown = (cards ?? []).filter(
    (c) =>
      !needle ||
      [c.player_name, c.player_email, c.buyer_name, c.buyer_email].some((v) => v.toLowerCase().includes(needle)),
  );
  const mutate = (id: string, patch: TablesUpdate<"gift_cards">) => update.mutate({ id, patch });

  return (
    <Shell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-accent">coach z only</span>
          <h1 className="mt-2 font-display text-4xl">coach z’s dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <input
            value={q}
            onChange={(e) =>
              setParams(
                (prev) => {
                  const next = new URLSearchParams(prev);
                  if (e.target.value) next.set("q", e.target.value);
                  else next.delete("q");
                  next.delete("page");
                  return next;
                },
                { replace: true },
              )
            }
            placeholder="search name or email"
            aria-label="search name or email"
            className="w-56 rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          />
          <button type="button" onClick={signOut} className={btn}>
            sign out
          </button>
        </div>
      </div>

      <div className="mt-8 flex gap-2 border-b border-border pb-4" aria-label="dashboard sections">
        {[['packages', 'packages & clients'], ['gift-cards', 'gift cards']].map(([tab, label]) => <button key={tab} type="button" aria-pressed={packagesTab === (tab === 'packages')} className={`${btn} ${packagesTab === (tab === 'packages') ? 'bg-primary text-primary-foreground hover:bg-primary/90' : ''}`} onClick={() => setParams(prev => { const next = new URLSearchParams(prev); next.set('tab', tab); next.delete('q'); next.delete('page'); return next; }, { replace: true })}>{label}</button>)}
      </div>
      {packagesTab ? <PackageBook /> : <>
      {isLoading && <Loader2 className="mx-auto mt-16 h-6 w-6 animate-spin text-muted-foreground" />}
      {isError && <p className="mt-10 text-destructive">couldn't load the gift cards. refresh to try again.</p>}
      {cards && shown.length === 0 && (
        <p className="mt-10 text-muted-foreground">{cards.length ? "no gift cards match that search." : "no gift cards sold yet."}</p>
      )}

      <ul className="mt-8 space-y-4">
        {shown.map((c) => {
          const s = statusLabel(c);
          const paid = c.payment_status === "paid";
          return (
            <li key={c.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-2xl leading-tight">{c.player_name}</p>
                  <p className="mt-0.5 break-all text-sm text-muted-foreground">{c.player_email || "no player email on file"}</p>
                  <p className="mt-2 text-sm">
                    {describeLessons(c.lesson_type, c.lesson_count)} ·{" "}
                    {formatUsd(c.amount_cents)} by {c.payment_method}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    bought by {c.buyer_name} · {c.buyer_email}
                    {c.buyer_phone && ` · ${c.buyer_phone}`} · {new Date(c.created_at).toLocaleDateString()}
                  </p>
                  {c.note && <p className="mt-2 text-xs italic text-muted-foreground">“{c.note}”</p>}
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${s.cls}`}>{s.text}</span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                {c.payment_status === "awaiting_payment" && (
                  <>
                    <button
                      type="button"
                      disabled={update.isPending || email.isPending}
                      onClick={() => email.mutate({ id: c.id, confirmPayment: true })}
                      className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-40"
                    >
                      mark as paid
                    </button>
                    <button type="button" disabled={update.isPending} onClick={() => mutate(c.id, { payment_status: "cancelled" })} className={btn}>
                      cancel
                    </button>
                  </>
                )}
                {c.payment_status === "cancelled" && (
                  <button type="button" disabled={update.isPending} onClick={() => mutate(c.id, { payment_status: "awaiting_payment" })} className={btn}>
                    restore
                  </button>
                )}
                {paid && (
                  <>
                    <span className="text-sm">
                      lessons used: <strong>{c.lessons_used}</strong> of {c.lesson_count}
                    </span>
                    <button
                      type="button"
                      aria-label={`undo a used lesson for ${c.player_name}`}
                      disabled={update.isPending || c.lessons_used <= 0}
                      onClick={() => mutate(c.id, { lessons_used: c.lessons_used - 1 })}
                      className={btn}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={update.isPending || c.lessons_used >= c.lesson_count}
                      onClick={() => mutate(c.id, { lessons_used: c.lessons_used + 1 })}
                      className={btn}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      mark a lesson used
                    </button>
                    {c.receipt_sent_at ? (
                      <span className="text-xs text-primary">receipt + gift card emailed</span>
                    ) : (
                      <button type="button" disabled={email.isPending} onClick={() => email.mutate({ id: c.id })} className={btn}>
                        <Mail className="h-3.5 w-3.5" />
                        email receipt + gift card
                      </button>
                    )}
                    {c.lessons_used === 0 && (
                      <button
                        type="button"
                        disabled={update.isPending}
                        onClick={() => mutate(c.id, { payment_status: "awaiting_payment", paid_at: null })}
                        className={btn}
                      >
                        undo paid
                      </button>
                    )}
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      </>}
    </Shell>
  );
};

export default GiftCardsAdmin;
