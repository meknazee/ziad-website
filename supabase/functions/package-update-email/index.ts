import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { buildPackageUpdate } from "../_shared/package-update.ts";

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});
const item = z.string().trim().min(1).max(200);
const schema = z.object({
  id: z.string().uuid(),
  /** one id per opened email, so a retried send never reaches the client twice */
  requestId: z.string().uuid(),
  workedOn: z.array(item).min(1, "add at least one thing you worked on").max(15),
  upcoming: z.array(item).max(15).default([]),
}).strict();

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
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors;
      return json({ error: Object.values(fields).flat()[0] ?? "check the email details", fields }, 400);
    }
    const { id, requestId, workedOn, upcoming } = parsed.data;

    const { data: pkg, error: readError } = await client.from("client_packages").select("*").eq("id", id).maybeSingle();
    if (readError) throw readError;
    if (!pkg) return json({ error: "package not found" }, 404);
    if (pkg.status === "cancelled") return json({ error: "this package is cancelled, so no update was sent" }, 409);
    const { count, error: countError } = await client.from("package_sessions")
      .select("id", { count: "exact", head: true }).eq("package_id", id);
    if (countError) throw countError;

    const key = Deno.env.get("LOVABLE_API_KEY");
    const connectionKey = Deno.env.get("RESEND_API_KEY");
    if (!key || !connectionKey) return json({ error: "email sending is not configured" }, 503);
    const update = buildPackageUpdate(
      { ...pkg, sessions_used: pkg.sessions_used_at_start + (pkg.fractional_sessions_used ?? 0) + (count ?? 0) }, workedOn, upcoming,
    );
    const response = await fetch("https://connector-gateway.lovable.dev/resend/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json", Authorization: `Bearer ${key}`,
        "X-Connection-Api-Key": connectionKey, "Idempotency-Key": `package-update-${id}-${requestId}`,
      },
      body: JSON.stringify({
        from: "coach z <contactme@coachziad.com>", reply_to: "contactme@coachziad.com",
        to: [update.recipient], subject: update.subject, text: update.text, html: update.html,
      }),
    });
    if (!response.ok) {
      const details = await response.text();
      console.error(`Resend request failed [${response.status}]: ${details}`);
      return json({ error: "the update email could not be sent", status: response.status, details }, response.status);
    }
    const result = await response.json();
    const { error: saveError } = await client.from("client_packages").update({
      last_update_sent_at: new Date().toISOString(), last_update_email_id: result.id,
      upcoming_focus: upcoming.join("\n"),
    }).eq("id", id);
    if (saveError) return json({ error: "email sent, but the send date could not be saved", sent: true }, 500);
    return json({ sent: true, recipient: update.recipient });
  } catch (error) {
    console.error("package update email failed", error instanceof Error ? error.message : "unknown error");
    return json({ error: "couldn't send the update; refresh and try again" }, 500);
  }
});
