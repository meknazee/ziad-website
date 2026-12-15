import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { buildGiftCardPdf } from "../_shared/gift-card-pdf.ts";
import { buildGiftCardReceipt } from "../_shared/gift-card-receipt.ts";
import { receiptDeliveryDecision, receiptIdempotencyKey } from "../_shared/gift-card-delivery.ts";

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});
const schema = z.object({ id: z.string().uuid(), confirmPayment: z.boolean().default(false) }).strict();
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);
  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) return json({ error: "sign in required" }, 401);
    const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authorization } },
    });
    const { data: { user }, error: authError } = await client.auth.getUser(authorization.slice(7));
    if (authError || !user) return json({ error: "sign in required" }, 401);
    const { data: admin, error: roleError } = await client.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (roleError || !admin) return json({ error: "coach z access required" }, 403);
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const { id, confirmPayment } = parsed.data;
    const { data: found, error: readError } = await client.from("gift_cards").select("*").eq("id", id).maybeSingle();
    if (readError) throw readError;
    if (!found) return json({ error: "gift card not found" }, 404);
    let card = found;
    if (confirmPayment && card.payment_status === "awaiting_payment") {
      const { data, error } = await client.from("gift_cards")
        .update({ payment_status: "paid", paid_at: new Date().toISOString() })
        .eq("id", id).eq("payment_status", "awaiting_payment").select("*").maybeSingle();
      if (error) throw error;
      if (data) card = data;
      else {
        const { data: current, error } = await client.from("gift_cards").select("*").eq("id", id).single();
        if (error) throw error;
        card = current;
      }
    }
    const decision = receiptDeliveryDecision(card);
    if (decision === "unpaid") return json({ error: "confirm payment before sending a receipt" }, 409);
    if (decision === "already-sent") return json({ sent: true, alreadySent: true });
    const key = Deno.env.get("LOVABLE_API_KEY");
    const connectionKey = Deno.env.get("RESEND_API_KEY");
    if (!key || !connectionKey) return json({ error: "payment saved, but email sending is not configured" }, 503);
    const link = `https://coachziad.com/gift-cards/order/${card.order_token}`;
    const receipt = buildGiftCardReceipt(card, link)!;
    const pdf = buildGiftCardPdf({
      playerEmail: card.player_email || card.buyer_email, playerName: card.player_name,
      buyerName: card.buyer_name, note: card.note, lessonType: card.lesson_type, lessonCount: card.lesson_count,
    });
    const content = pdf.output("datauristring").split(",")[1];
    const response = await fetch("https://connector-gateway.lovable.dev/resend/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json", Authorization: `Bearer ${key}`,
        "X-Connection-Api-Key": connectionKey, "Idempotency-Key": receiptIdempotencyKey(id),
      },
      body: JSON.stringify({
        from: "coach z <contactme@coachziad.com>", reply_to: "contactme@coachziad.com",
        to: [receipt.recipient], subject: receipt.subject, text: receipt.body,
        html: `<div style="background:#ffffff;color:#285341;font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:auto;padding:24px"><h1 style="font-family:Georgia,serif;font-size:28px;font-weight:normal">your gift of tennis is ready.</h1><p style="white-space:pre-line;line-height:1.6">${escape(receipt.message)}</p><p><a href="${link}" style="color:#285341">open your printable gift card</a></p><hr style="border:none;border-top:1px solid #d9d4c7;margin:28px 0 20px"><h2 style="font-family:Georgia,serif;font-size:16px;font-weight:normal;margin:0 0 10px">terms &amp; conditions</h2><ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.55;color:#4d5a54">${receipt.terms.map(t => `<li style="margin-bottom:6px"><strong style="color:#285341">${escape(t.title)}:</strong> ${escape(t.text)}</li>`).join("")}</ul><p style="white-space:pre-line;line-height:1.6;margin-top:28px">${escape(receipt.signoff)}</p></div>`,
        attachments: [{ filename: "coach-z-gift-card.pdf", content }],
      }),
    });
    if (!response.ok) {
      const details = await response.text();
      console.error(`Resend request failed [${response.status}]: ${details}`);
      return json({ error: "payment saved, but the receipt email could not be sent", status: response.status, details }, response.status);
    }
    const result = await response.json();
    const { error: saveError } = await client.from("gift_cards")
      .update({ receipt_sent_at: new Date().toISOString(), receipt_email_id: result.id }).eq("id", id);
    if (saveError) return json({ error: "email sent, but its status could not be saved; retry safely", sent: true }, 500);
    return json({ sent: true });
  } catch (error) {
    console.error("gift card email failed", error instanceof Error ? error.message : "unknown error");
    return json({ error: "couldn't complete the receipt; refresh the list and retry" }, 500);
  }
});