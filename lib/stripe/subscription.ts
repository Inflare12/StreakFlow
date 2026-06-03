import type Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { SubscriptionStatus } from "@/types/database";

export function mapStripeSubscriptionStatus(status?: Stripe.Subscription.Status): SubscriptionStatus {
  // Collapse Stripe's larger state machine into the four product-visible states.
  if (status === "active") return "active";
  if (status === "trialing") return "trialing";
  if (status === "past_due" || status === "unpaid") return "past_due";
  return "free";
}

export function canAccessPremium(status: SubscriptionStatus) {
  return status === "active" || status === "trialing";
}

export async function requirePremiumSubscription(supabase: SupabaseClient, userId: string) {
  // Server-only guard for premium routes, reports, exports, or future AI endpoints.
  const { data, error } = await supabase
    .from("users")
    .select("subscription_status")
    .eq("id", userId)
    .single();

  if (error) {
    throw new Error(`Unable to read subscription: ${error.message}`);
  }

  if (!canAccessPremium(data.subscription_status)) {
    throw new Error("Premium subscription required");
  }

  return data.subscription_status;
}

export async function syncStripeSubscription(
  supabase: SupabaseClient,
  customerId: string,
  subscription?: Stripe.Subscription | null
) {
  const subscriptionStatus = subscription ? mapStripeSubscriptionStatus(subscription.status) : "free";

  const { error } = await supabase
    .from("users")
    .update({ subscription_status: subscriptionStatus })
    .eq("stripe_customer_id", customerId);

  if (error) {
    throw new Error(`Unable to sync Stripe subscription: ${error.message}`);
  }
}
