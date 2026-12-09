
import { createClient } from "npm:@supabase/supabase-js@2";

const secretKeys = JSON.parse(
  Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"
);

const supabase = createClient(
  Deno.env.get("SUPABASE_URL"),
  secretKeys.default
);

const VERIFY_TOKEN = Deno.env.get("WHATSAPP_VERIFY_TOKEN");
const APP_SECRET = Deno.env.get("META_APP_SECRET");

async function verifySignature(body, signature) {
  if (!APP_SECRET || !signature?.startsWith("sha256=")) {
    return false;
  }

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(APP_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const digest = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(body)
  );

  const hash = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  const expected = `sha256=${hash}`;

  if (signature.length !== expected.length) return false;

  let difference = 0;

  for (let i = 0; i < expected.length; i++) {
    difference |= signature.charCodeAt(i) ^ expected.charCodeAt(i);
  }

  return difference === 0;
}

Deno.serve(async (req) => {

  // Meta webhook verification
  if (req.method === "GET") {
    const url = new URL(req.url);

    if (
      url.searchParams.get("hub.mode") === "subscribe" &&
      url.searchParams.get("hub.verify_token") === VERIFY_TOKEN
    ) {
      return new Response(
        url.searchParams.get("hub.challenge") ?? "",
        { status: 200 }
      );
    }

    return new Response("Forbidden", { status: 403 });
  }

  // Incoming WhatsApp events
  if (req.method === "POST") {
    const body = await req.text();

    const valid = await verifySignature(
      body,
      req.headers.get("x-hub-signature-256")
    );

    if (!valid) {
      return new Response("Invalid signature", { status: 401 });
    }

    try {
      const payload = JSON.parse(body);
      const contacts = new Map();

      for (const entry of payload.entry ?? []) {
        for (const change of entry.changes ?? []) {
          const value = change.value;

          for (const message of value.messages ?? []) {
            const phone = message.from;

            if (!phone) continue;

            const contact = (value.contacts ?? []).find(
              (c) => c.wa_id === phone
            );

            contacts.set(phone, {
              phone,
              name: contact?.profile?.name ?? null,
              last_seen_at: new Date().toISOString(),
            });
          }
        }
      }

      const records = Array.from(contacts.values());

      if (records.length > 0) {
        const { error } = await supabase
          .from("customer_enquiries")
          .upsert(records, { onConflict: "phone" });

        if (error) {
          console.error("Database error:", error.message);

          return new Response("Database error", {
            status: 500,
          });
        }
      }

      return Response.json({ success: true });

    } catch (error) {
      console.error("Webhook error:", error);

      return new Response("Invalid payload", {
        status: 400,
      });
    }
  }

  return new Response("Method not allowed", {
    status: 405,
  });
});
