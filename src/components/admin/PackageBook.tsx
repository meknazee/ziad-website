import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert } from "@/integrations/supabase/types";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { buildPackageUpdate, packageFormSchema, packagePresets, recentWork, today, toItems, validUntil } from "@/lib/client-packages";
import { formatUsd } from "@/lib/gift-cards";

type Book = Tables<"admin_package_book">;
const button = "rounded-md border border-border px-3 py-2 text-sm transition hover:bg-secondary disabled:opacity-40";
const input = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm";
const key = ["package-book"];
const Field = ({ title, children }: { title: string; children: React.ReactNode }) => <label className="grid gap-1.5 text-sm">{title}{children}</label>;

/** Fill a screen even if the service returns fewer rows than requested. */
async function readPage(q: string, category: string, state: string, page: number) {
  let result: Book[] = [], offset = page * 25, count = 0;
  while (result.length < 25) {
    let query = supabase.from("admin_package_book").select("*", { count: "exact" }).order("purchased_on", { ascending: false }).order("id");
    const needle = q.replace(/[,%()\\]/g, " ").trim();
    if (needle) query = query.or(`client_name.ilike.%${needle}%,player_name.ilike.%${needle}%,client_email.ilike.%${needle}%`);
    if (category) query = query.eq("category", category);
    if (state) query = query.eq("effective_status", state);
    const { data, error, count: total } = await query.range(offset, offset + 24 - result.length);
    if (error) throw error;
    count = total ?? 0;
    if (!data?.length) break;
    result = result.concat(data); offset += data.length;
    if (offset >= count) break;
  }
  return { rows: result, count };
}

export default function PackageBook() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "", category = params.get("category") ?? "", state = params.get("state") ?? "";
  const page = Math.max(0, Number(params.get("page")) || 0);
  const change = (name: string, value: string) => setParams(prev => { const next = new URLSearchParams(prev); value ? next.set(name, value) : next.delete(name); if (name !== "page") next.delete("page"); return next; }, { replace: true });
  const qc = useQueryClient();
  const [selected, setSelected] = useState<Book | null>(null);
  const [editing, setEditing] = useState<Book | "new" | null>(null);
  const [emailing, setEmailing] = useState<Book | null>(null);
  const list = useQuery({ queryKey: [...key, q, category, state, page], queryFn: () => readPage(q, category, state, page) });
  const summary = useQuery({ queryKey: [...key, "summary"], queryFn: async () => { const { data, error } = await supabase.from("admin_package_summary").select("*").single(); if (error) throw error; return data; } });
  const refresh = () => qc.invalidateQueries({ queryKey: key });
  return <div className="mt-8">
    {summary.data && <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[
      ["clients", summary.data.clients], ["packages recorded", summary.data.packages], ["purchases recorded", formatUsd(summary.data.amount_cents)], ["active sessions remaining", summary.data.active_sessions_remaining],
    ].map(([label, value]) => <div key={label} className="rounded-xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 font-display text-3xl text-primary">{value}</p></div>)}</div>}
    {summary.isError && <p className="mt-4 text-destructive">couldn't load purchase totals.</p>}
    <div className="my-6 flex flex-wrap gap-3">
      <Field title="package type"><select className={input} value={category} onChange={e => change("category", e.target.value)}><option value="">all types</option>{["private", "clinic", "masterclass", "custom"].map(v => <option key={v}>{v}</option>)}</select></Field>
      <Field title="package status"><select className={input} value={state} onChange={e => change("state", e.target.value)}><option value="">all statuses</option>{["active", "paused", "completed", "expired", "cancelled"].map(v => <option key={v}>{v}</option>)}</select></Field>
      <button className={`${button} ml-auto self-end bg-primary text-primary-foreground hover:bg-primary/90`} onClick={() => setEditing("new")}>record a package</button>
    </div>
    <p className="text-sm text-muted-foreground">{list.data ? `${list.data.count} packages` : "loading packages…"} · updates are sent only after you review and click send.</p>
    {list.isError && <p role="alert" className="mt-4 text-destructive">couldn't load packages. <button onClick={() => list.refetch()}>try again</button></p>}
    <div className="mt-5 space-y-4">{list.data?.rows.map(p => <article key={p.id} className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap justify-between gap-4"><div className="min-w-0"><h2 className="font-display text-2xl">{p.client_name.toLowerCase()}</h2><p className="break-all text-sm text-muted-foreground">{p.client_email}{p.client_phone && ` · ${p.client_phone}`}</p>{p.player_name && <p className="mt-1 text-sm">player: {p.player_name.toLowerCase()}</p>}<p className="mt-3 text-sm">{p.package_name} · {p.session_minutes} min</p><p className="mt-1 text-xs text-muted-foreground">{formatUsd(p.amount_cents)} · purchased {p.purchased_on} · expires {p.expires_on ?? "not set"}</p></div><div className="text-right"><span className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">{p.effective_status}</span><p className="mt-4 font-display text-3xl">{p.sessions_remaining} <span className="text-sm font-sans text-muted-foreground">remaining</span></p><p className="text-xs text-muted-foreground">{p.sessions_used} of {p.sessions_total} used</p></div></div>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4"><button className={button} onClick={() => setSelected(p)}>sessions & notes</button><button className={button} onClick={() => setEditing(p)}>edit package</button><button className={button} disabled={p.effective_status === "cancelled"} onClick={() => setEmailing(p)}>review update email</button><span className="self-center text-xs text-muted-foreground">{p.last_update_sent_at ? `last update: ${new Date(p.last_update_sent_at).toLocaleDateString()}` : "no dashboard update sent"}</span></div>
    </article>)}</div>
    {list.data?.count === 0 && <p className="mt-8 text-muted-foreground">no packages match your search.</p>}
    {list.data && <div className="mt-6 flex items-center justify-between"><button className={button} disabled={!page} onClick={() => change("page", String(page - 1))}>previous</button><span className="text-sm">page {page + 1}</span><button className={button} disabled={(page + 1) * 25 >= list.data.count} onClick={() => change("page", String(page + 1))}>next</button></div>}
    {editing && <PackageEditor pkg={editing === "new" ? null : editing} close={() => setEditing(null)} refresh={refresh} />}
    {selected && <Sessions pkg={selected} close={() => setSelected(null)} refresh={refresh} />}
    {emailing && <UpdateEmail pkg={emailing} close={() => setEmailing(null)} refresh={refresh} />}
  </div>;
}

function PackageEditor({ pkg, close, refresh }: { pkg: Book | null; close: () => void; refresh: () => unknown }) {
  const [preset, setPreset] = useState("");
  const [values, setValues] = useState({ client_name: pkg?.client_name ?? "", client_email: pkg?.client_email ?? "", client_phone: pkg?.client_phone ?? "", player_name: pkg?.player_name ?? "", package_name: pkg?.package_name ?? "", category: pkg?.category ?? "custom", session_minutes: pkg?.session_minutes ?? 60, sessions_total: pkg?.sessions_total ?? 12, sessions_used_at_start: (pkg?.sessions_used_at_start ?? 0) + (pkg?.fractional_sessions_used ?? 0), amount: (pkg?.amount_cents ?? 0) / 100, payment_method: pkg?.payment_method ?? "", purchased_on: pkg?.purchased_on ?? today(), expires_on: pkg?.expires_on ?? "", status: pkg?.status ?? "active", upcoming_focus: pkg?.upcoming_focus ?? "", coach_notes: pkg?.coach_notes ?? "" });
  const [error, setError] = useState("");
  const save = useMutation({ mutationFn: async () => {
    const parsed = packageFormSchema.safeParse(values); if (!parsed.success) throw new Error(parsed.error.issues[0].message);
    const { amount, sessions_used_at_start: used, ...rest } = parsed.data;
    const payload: TablesInsert<"client_packages"> = { ...rest, client_name: parsed.data.client_name, client_email: parsed.data.client_email, package_name: parsed.data.package_name, sessions_total: parsed.data.sessions_total, amount_cents: Math.round(amount * 100), sessions_used_at_start: Math.floor(used), fractional_sessions_used: used - Math.floor(used), expires_on: rest.expires_on || null };
    const { error } = pkg ? await supabase.from("client_packages").update(payload).eq("id", pkg.id) : await supabase.from("client_packages").insert(payload);
    if (error) throw error;
  }, onSuccess: () => { refresh(); close(); }, onError: (e: Error) => setError(e.message) });
  const text = (name: keyof typeof values, title: string, type = "text", step?: string) => <Field key={name} title={title}><input className={input} type={type} step={step} value={values[name]} onChange={e => setValues(v => ({ ...v, [name]: e.target.value }))} /></Field>;
  return <Dialog open onOpenChange={v => !v && !save.isPending && close()}><DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto"><DialogTitle>{pkg ? "edit package" : "record a package"}</DialogTitle><DialogDescription>record a paid purchase. imported usage is separate from sessions logged here.</DialogDescription><form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
    <Field title="package preset"><select className={input} value={preset} onChange={e => { setPreset(e.target.value); const p = packagePresets[Number(e.target.value)]; if (e.target.value && p) setValues(v => ({ ...v, package_name: p.name, category: p.category, session_minutes: p.minutes, sessions_total: p.sessions, amount: p.amountCents / 100, expires_on: validUntil(v.purchased_on, p.validMonths) })); }}><option value="">choose a preset or enter your own</option>{packagePresets.map((p, i) => <option key={p.name} value={i}>{p.name}</option>)}</select></Field>
    <div className="grid gap-4 sm:grid-cols-2">{text("client_name", "client name")}{text("client_email", "client email", "email")}{text("client_phone", "phone (optional)")}{text("player_name", "player name (optional)")}{text("package_name", "package name")}<Field title="category"><select className={input} value={values.category} onChange={e => setValues(v => ({ ...v, category: e.target.value }))}>{["private", "clinic", "masterclass", "custom"].map(v => <option key={v}>{v}</option>)}</select></Field>{text("session_minutes", "minutes per session", "number")}{text("sessions_total", "sessions included", "number")}{text("sessions_used_at_start", "usage before dashboard tracking", "number", "0.5")}{text("amount", "amount paid ($)", "number", "0.01")}{text("purchased_on", "purchase date", "date")}{text("expires_on", "expiry date", "date")}{text("payment_method", "payment method (optional)")}<Field title="status"><select className={input} value={values.status} onChange={e => setValues(v => ({ ...v, status: e.target.value }))}>{["active", "paused", "cancelled"].map(v => <option key={v}>{v}</option>)}</select></Field></div>
    <Field title="upcoming focus"><textarea className={input} value={values.upcoming_focus} onChange={e => setValues(v => ({ ...v, upcoming_focus: e.target.value }))} /></Field><Field title="private coach notes"><textarea className={input} rows={4} value={values.coach_notes} onChange={e => setValues(v => ({ ...v, coach_notes: e.target.value }))} /></Field>{error && <p role="alert" className="text-destructive">{error}</p>}<button className={button} disabled={save.isPending}>{save.isPending ? "saving…" : "save package"}</button>
  </form></DialogContent></Dialog>;
}

async function readSessions(id: string) {
  const rows: Tables<"package_sessions">[] = [];
  while (true) {
    const { data, error } = await supabase.from("package_sessions").select("*").eq("package_id", id).order("session_date", { ascending: false }).order("id").range(rows.length, rows.length + 99);
    if (error) throw error; if (!data?.length) break; rows.push(...data);
  }
  return rows;
}
function Sessions({ pkg, close, refresh }: { pkg: Book; close: () => void; refresh: () => unknown }) {
  const qc = useQueryClient();
  const sessions = useQuery({ queryKey: [...key, "sessions", pkg.id], queryFn: () => readSessions(pkg.id) });
  const [date, setDate] = useState(today()), [work, setWork] = useState("");
  const [error, setError] = useState("");
  const used = pkg.sessions_used_at_start + pkg.fractional_sessions_used + (sessions.data?.length ?? 0);
  const log = useMutation({ mutationFn: async (undo?: string) => {
    if (!undo && (!work.trim() || work.length > 500 || !date)) throw new Error("add a date and up to 500 characters of session notes");
    const { error } = undo ? await supabase.from("package_sessions").delete().eq("id", undo).eq("package_id", pkg.id) : await supabase.from("package_sessions").insert({ package_id: pkg.id, session_date: date, worked_on: work.trim() }); if (error) throw error;
  }, onSuccess: () => { setWork(""); setError(""); refresh(); qc.invalidateQueries({ queryKey: [...key, "sessions", pkg.id] }); }, onError: (e: Error) => setError(e.message) });
  return <Dialog open onOpenChange={v => !v && !log.isPending && close()}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogTitle>sessions & notes</DialogTitle><DialogDescription>{pkg.client_name.toLowerCase()} · {sessions.data ? `${pkg.sessions_total - used} sessions remaining` : "loading sessions…"}</DialogDescription>
    <p className="text-sm">usage before dashboard tracking: {pkg.sessions_used_at_start + pkg.fractional_sessions_used}</p><div className="whitespace-pre-wrap rounded-md bg-secondary p-3 text-sm">{pkg.coach_notes || "no private notes"}</div>
    <form onSubmit={e => { e.preventDefault(); log.mutate(undefined); }} className="space-y-3"><Field title="session date"><input className={input} type="date" value={date} onChange={e => setDate(e.target.value)} /></Field><Field title="what we worked on"><textarea className={input} maxLength={500} value={work} onChange={e => setWork(e.target.value)} /></Field><button className={button} disabled={log.isPending || !sessions.data || pkg.sessions_total - used < 1 || pkg.effective_status !== "active"}>log completed session</button></form>
    {error && <p role="alert" className="text-destructive">{error}</p>}{sessions.isError && <p role="alert">couldn't load sessions.</p>}
    <ul className="space-y-3">{sessions.data?.map(s => <li key={s.id} className="border-t border-border pt-3 text-sm"><strong>{s.session_date}</strong><p className="whitespace-pre-wrap">{s.worked_on}</p><button className={`${button} mt-2`} disabled={log.isPending} onClick={() => { if (window.confirm("remove this session and restore its balance?")) log.mutate(s.id); }}>undo this session</button></li>)}</ul>
  </DialogContent></Dialog>;
}

function UpdateEmail({ pkg, close, refresh }: { pkg: Book; close: () => void; refresh: () => unknown }) {
  const sessions = useQuery({ queryKey: [...key, "sessions", pkg.id], queryFn: () => readSessions(pkg.id) });
  const [work, setWork] = useState<string | null>(null), [next, setNext] = useState(pkg.upcoming_focus ?? ""), [error, setError] = useState("");
  const [requestId] = useState(() => crypto.randomUUID());
  const workedOn = toItems(work ?? recentWork(sessions.data ?? []).join("\n"));
  const upcoming = toItems(next);
  const used = pkg.sessions_used_at_start + pkg.fractional_sessions_used + (sessions.data?.length ?? 0);
  const preview = buildPackageUpdate({ client_name: pkg.client_name, client_email: pkg.client_email, player_name: pkg.player_name, package_name: pkg.package_name, sessions_total: pkg.sessions_total, sessions_used: used }, workedOn, upcoming);
  const send = useMutation({ mutationFn: async () => {
    const { data, error } = await supabase.functions.invoke("package-update-email", { body: { id: pkg.id, requestId, workedOn, upcoming } });
    if (error) { const details = error instanceof FunctionsHttpError ? await error.context.json().catch(() => null) : null; if (details?.sent) { refresh(); close(); toast({ title: "email sent; send date couldn't be saved" }); return; } throw new Error(details?.error ?? error.message); }
    if (!data?.sent) throw new Error("email was not confirmed as sent");
  }, onSuccess: () => { refresh(); close(); toast({ title: "session update sent" }); }, onError: (e: Error) => setError(e.message) });
  return <Dialog open onOpenChange={v => !v && !send.isPending && close()}><DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto"><DialogTitle>review update email</DialogTitle><DialogDescription>to: {pkg.client_email} · nothing sends until you click send.</DialogDescription>
    <Field title="work so far (one item per line)"><textarea className={input} rows={3} value={work ?? recentWork(sessions.data ?? []).join("\n")} onChange={e => setWork(e.target.value)} /></Field><Field title="upcoming sessions (one item per line)"><textarea className={input} rows={3} value={next} onChange={e => setNext(e.target.value)} /></Field>
    {sessions.isError && <p role="alert">couldn't load session history. close and try again.</p>}
    <div className="rounded-lg border border-border bg-card p-4 text-sm"><p className="mb-3 font-medium">{preview.subject}</p><p className="whitespace-pre-wrap">{preview.text}</p></div>{error && <p role="alert" className="text-destructive">{error}</p>}<button className={`${button} bg-primary text-primary-foreground hover:bg-primary/90`} disabled={send.isPending || !sessions.data || !workedOn.length || workedOn.length > 15 || upcoming.length > 15 || [...workedOn, ...upcoming].some(s => s.length > 200)} onClick={() => send.mutate()}>{send.isPending ? "sending…" : "send update email"}</button>
  </DialogContent></Dialog>;
}
