import { NextResponse } from "next/server";
import { appUrl, requireEnv } from "@/lib/env";
import { getStripe } from "@/lib/stripe/client";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  const stripe = getStripe();
  const supabase = createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: appUser, error: appUserError } = await admin
    .from("users")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .single();

  if (appUserError) {
    return NextResponse.json({ error: appUserError.message }, { status: 500 });
  }

  let customerId = appUser.stripe_customer_id;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      metadata: { supabaseUserId: user.id }
    });
    customerId = customer.id;

    const { error: updateError } = await admin
      .from("users")
      .update({ stripe_customer_id: customerId })
      .eq("id", user.id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: requireEnv("STRIPE_PREMIUM_PRICE_ID"), quantity: 1 }],
    subscription_data: {
      trial_period_days: 7,
      metadata: { supabaseUserId: user.id }
    },
    success_url: appUrl("/dashboard?checkout=success"),
    cancel_url: appUrl("/dashboard?checkout=cancelled"),
    allow_promotion_codes: true
  });

  return NextResponse.json({ url: checkoutSession.url });
}
