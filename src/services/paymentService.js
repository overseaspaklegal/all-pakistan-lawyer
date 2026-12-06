// Payment integration boundary.
// Checkout creation and webhook verification must be implemented server-side,
// e.g. with a Supabase Edge Function. Never expose a Stripe secret key here.

export async function createCheckoutSession({ priceId, successUrl, cancelUrl }) {
  if (!priceId) throw new Error("A payment price identifier is required.");

  // TODO: Invoke the secured Supabase Edge Function once payment provider is chosen.
  // Example: supabase.functions.invoke("create-checkout-session", { body: {...} })
  return {
    configured: false,
    message: "Payment provider has not been connected yet.",
    priceId,
    successUrl,
    cancelUrl
  };
}
