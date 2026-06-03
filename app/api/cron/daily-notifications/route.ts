import { NextResponse } from "next/server";
import { requireEnv } from "@/lib/env";
import { runDailyNotificationSweep } from "@/lib/notifications/daily";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (request.headers.get("authorization") !== `Bearer ${requireEnv("CRON_SECRET")}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await runDailyNotificationSweep(createSupabaseAdminClient());
  return NextResponse.json(result);
}
