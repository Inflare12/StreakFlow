import { NextResponse } from "next/server";
import { requireEnv } from "@/lib/env";
import { runWeeklyCoachReports } from "@/lib/recommendations/weekly";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (request.headers.get("authorization") !== `Bearer ${requireEnv("CRON_SECRET")}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await runWeeklyCoachReports(createSupabaseAdminClient());
  return NextResponse.json(result);
}
