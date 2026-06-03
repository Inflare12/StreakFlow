import type { SupabaseClient } from "@supabase/supabase-js";

export type CompleteFocusInput = {
  userId: string;
  taskName: string;
  category: string;
  durationMinutes: number;
  completedAt?: Date;
};

export async function completeFocusSession(supabase: SupabaseClient, input: CompleteFocusInput) {
  const { data, error } = await supabase.rpc("award_focus_xp", {
    p_user_id: input.userId,
    p_task_name: input.taskName,
    p_category: input.category,
    p_duration_minutes: input.durationMinutes,
    p_completed_at: input.completedAt?.toISOString() ?? new Date().toISOString()
  });

  if (error) {
    throw new Error(`Unable to award focus XP: ${error.message}`);
  }

  return Array.isArray(data) ? data[0] : data;
}
