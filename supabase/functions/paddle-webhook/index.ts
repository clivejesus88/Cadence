import { createClient } from "jsr:@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  { auth: { persistSession: false } },
);
const allowedEventTypes = new Set([
  "subscription.created",
  "subscription.updated",
  "subscription.activated",
  "subscription.resumed",
  "subscription.paused",
  "subscription.canceled",
  "subscription.past_due",
]);

function response(body: string, status = 200): Response {
  return new Response(body, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isUserId(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function toHex(value: ArrayBuffer): string {
  return Array.from(new Uint8Array(value), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

async function hmacSha256(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}

async function verifyWebhookSignature(rawBody: string, header: string, secret: string): Promise<boolean> {
  const fields = header.split(";").map((part) => part.trim());
  const timestamp = fields.find((part) => part.startsWith("ts="))?.slice(3);
  const signatures = fields
    .map((part) => part.trim())
    .filter((part) => part.startsWith("h1="))
    .map((part) => part.slice(3).toLowerCase());
  if (!timestamp || signatures.length === 0 || !/^\d+$/.test(timestamp)) return false;

  const expected = await hmacSha256(`${timestamp}:${rawBody}`, secret);
  return signatures.some((signature) => constantTimeEqual(expected, signature));
}

function decodeBase64Url(value: string): string | null {
  try {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

async function verifyCheckoutClaim(
  claim: unknown,
  signature: unknown,
  expectedUserId: string,
  secret: string,
): Promise<boolean> {
  if (typeof claim !== "string" || typeof signature !== "string") return false;
  const expectedSignature = await hmacSha256(claim, secret);
  if (!constantTimeEqual(expectedSignature, signature.toLowerCase())) return false;

  const decoded = decodeBase64Url(claim);
  if (!decoded) return false;
  let data: unknown;
  try {
    data = JSON.parse(decoded);
  } catch {
    return false;
  }
  if (!isRecord(data) || data.userId !== expectedUserId) return false;
  const now = Math.floor(Date.now() / 1000);
  return typeof data.issuedAt === "number"
    && typeof data.expiresAt === "number"
    && data.issuedAt <= now + 60
    && data.expiresAt > now
    && data.expiresAt - data.issuedAt <= 30 * 24 * 60 * 60
    && typeof data.nonce === "string";
}

function getPriceId(item: unknown): string | null {
  if (!isRecord(item)) return null;
  if (typeof item.price_id === "string") return item.price_id;
  if (isRecord(item.price) && typeof item.price.id === "string") return item.price.id;
  return null;
}

function memberSinceLabel(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return response("Method not allowed", 405);

  const webhookSecret = Deno.env.get("PADDLE_WEBHOOK_SECRET") ?? "";
  const signingSecret = Deno.env.get("PADDLE_CHECKOUT_SIGNING_SECRET") ?? "";
  const monthlyPriceId = Deno.env.get("PADDLE_PRO_MONTHLY_PRICE_ID") ?? "";
  const yearlyPriceId = Deno.env.get("PADDLE_PRO_YEARLY_PRICE_ID") ?? "";
  if (
    !webhookSecret ||
    signingSecret.length < 32 ||
    !monthlyPriceId ||
    !yearlyPriceId ||
    monthlyPriceId === yearlyPriceId
  ) {
    console.error("[paddle] required webhook, signing, or price configuration is missing");
    return response("Webhook is not configured", 503);
  }

  const rawBody = await req.text();
  const signature = req.headers.get("Paddle-Signature") ?? "";
  if (!await verifyWebhookSignature(rawBody, signature, webhookSecret)) {
    return response("Invalid signature", 401);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return response("Invalid JSON", 400);
  }
  if (!isRecord(payload) || !isRecord(payload.data)) return response("Invalid event", 400);

  const eventId = typeof payload.event_id === "string" ? payload.event_id : "";
  const eventType = typeof payload.event_type === "string" ? payload.event_type : "";
  const occurredAt = typeof payload.occurred_at === "string" ? Date.parse(payload.occurred_at) : NaN;
  if (!eventId || !eventType || !Number.isFinite(occurredAt) || occurredAt <= 0) {
    return response("Invalid event", 400);
  }
  if (!allowedEventTypes.has(eventType)) return response("Ignored");

  const data = payload.data;
  const subscriptionId = typeof data.id === "string" ? data.id : "";
  if (!subscriptionId) return response("Invalid subscription event", 400);

  const { data: existing, error: lookupError } = await supabase
    .from("subscriptions")
    .select("user_id")
    .eq("provider", "paddle")
    .eq("external_subscription_id", subscriptionId)
    .maybeSingle();
  if (lookupError) {
    console.error("[paddle] failed to find existing subscription:", lookupError);
    return response("Could not process subscription event", 500);
  }

  const customData = isRecord(data.custom_data) ? data.custom_data : {};
  const claimedUserId = customData.cadence_user_id;
  let userId: string;
  if (existing) {
    if (isUserId(claimedUserId) && claimedUserId !== existing.user_id) {
      return response("Subscription account mismatch", 400);
    }
    userId = existing.user_id;
  } else {
    if (!isUserId(claimedUserId)) return response("Missing account claim", 400);
    const claimIsValid = await verifyCheckoutClaim(
      customData.cadence_checkout_claim,
      customData.cadence_checkout_signature,
      claimedUserId,
      signingSecret,
    );
    if (!claimIsValid) return response("Invalid account claim", 401);
    userId = claimedUserId;
  }

  const items = Array.isArray(data.items) ? data.items : [];
  const priceId = items.length === 1 ? getPriceId(items[0]) : null;
  const plan = priceId === yearlyPriceId ? "yearly" : "monthly";
  const recognizedPrice = priceId === monthlyPriceId || priceId === yearlyPriceId;
  const rawStatus = typeof data.status === "string" ? data.status : "";
  const acceptedStatuses = new Set(["active", "trialing", "past_due", "paused", "canceled"]);
  const status = acceptedStatuses.has(rawStatus)
    ? rawStatus
    : eventType === "subscription.canceled"
      ? "canceled"
      : "";
  if (!status) return response("Invalid subscription status", 400);

  const billingPeriod = isRecord(data.current_billing_period) ? data.current_billing_period : {};
  const periodEnd = typeof billingPeriod.ends_at === "string"
    ? Date.parse(billingPeriod.ends_at)
    : NaN;
  const periodEndMs = Number.isFinite(periodEnd) && periodEnd > 0 ? periodEnd : 0;
  const startedAt = typeof data.started_at === "string" ? Date.parse(data.started_at) : occurredAt;
  const { data: result, error } = await supabase.rpc("process_paddle_event", {
    p_event_id: eventId,
    p_user_id: userId,
    p_event_type: eventType,
    p_event_timestamp_ms: occurredAt,
    p_external_subscription_id: subscriptionId,
    p_plan: plan,
    p_status: recognizedPrice ? status : "unrecognized_price",
    p_expiration_at_ms: periodEndMs,
    p_member_since: memberSinceLabel(Number.isFinite(startedAt) ? startedAt : occurredAt),
  });
  if (error) {
    console.error("[paddle] failed to atomically process event:", error);
    return response("Could not process subscription event", 500);
  }
  if (result === "processed" || result === "duplicate" || result === "stale" || result === "ignored") {
    return response(result === "stale" ? "Ignored stale event" : "OK");
  }

  console.error("[paddle] unexpected event processing result:", result);
  return response("Could not process subscription event", 500);
});
