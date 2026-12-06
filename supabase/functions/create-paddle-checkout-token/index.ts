import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function response(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function toBase64Url(value: Uint8Array): string {
  let binary = "";
  for (const byte of value) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function toHex(value: ArrayBuffer): string {
  return Array.from(new Uint8Array(value), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function signClaim(claim: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(claim)));
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return response({ error: "Method not allowed" }, 405);

  const authorization = req.headers.get("authorization") ?? "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const signingSecret = Deno.env.get("PADDLE_CHECKOUT_SIGNING_SECRET") ?? "";
  if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey || signingSecret.length < 32) {
    console.error("[paddle-claim] required Supabase or signing configuration is missing");
    return response({ error: "Checkout claim service is not configured" }, 503);
  }
  if (!match) return response({ error: "Sign in before starting checkout" }, 401);

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${match[1]}` } },
  });
  const { data: { user }, error } = await supabase.auth.getUser(match[1]);
  if (error || !user) return response({ error: "Invalid or expired session" }, 401);

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });
  const { data: limitRows, error: limitError } = await admin.rpc("check_rate_limit", {
    p_key: `paddle-claim:${user.id}`,
    p_max: 5,
    p_window_ms: 60_000,
    p_lock_ms: 60_000,
  });
  if (limitError) {
    console.error("[paddle-claim] rate-limit check failed:", limitError);
    return response({ error: "Rate limit service unavailable" }, 503);
  }
  const limit = Array.isArray(limitRows) ? limitRows[0] : limitRows;
  if (typeof limit?.allowed !== "boolean") {
    console.error("[paddle-claim] rate-limit response was invalid");
    return response({ error: "Rate limit service unavailable" }, 503);
  }
  if (!limit.allowed) {
    const retrySeconds = Math.ceil(Math.max(0, Number(limit.retry_after_ms) || 0) / 1000);
    return new Response(JSON.stringify({ error: "Too many requests" }), {
      status: 429,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Retry-After": String(retrySeconds),
      },
    });
  }

  const issuedAt = Math.floor(Date.now() / 1000);
  const claim = toBase64Url(new TextEncoder().encode(JSON.stringify({
    userId: user.id,
    issuedAt,
    expiresAt: issuedAt + 30 * 24 * 60 * 60,
    nonce: toBase64Url(crypto.getRandomValues(new Uint8Array(16))),
  })));
  const signature = await signClaim(claim, signingSecret);

  return response({ userId: user.id, claim, signature });
});
