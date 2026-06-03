import { NextResponse } from "next/server";
import { z } from "zod";
import { completeFocusSession } from "@/lib/gamification/focus";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

const completeFocusSchema = z.object({
  taskName: z.string().min(1).max(120),
  category: z.string().min(1).max(80),
  durationMinutes: z.number().int().positive().max(720)
});

export async function POST(request: Request) {
  const supabase = createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = completeFocusSchema.safeParse(await request.json());

  if (!payload.success) {
    return NextResponse.json({ error: payload.error.flatten() }, { status: 400 });
  }

  const result = await completeFocusSession(admin, {
    userId: user.id,
    taskName: payload.data.taskName,
    category: payload.data.category,
    durationMinutes: payload.data.durationMinutes
  });

  return NextResponse.json(result);
}
