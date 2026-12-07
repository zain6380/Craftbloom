import { requireSupabase } from "./supabase.js";

export async function getAdminActivity() {
  const client = requireSupabase();
  const { data, error } = await client
    .from("admin_activity_logs")
    .select(
      "id, actor_user_id, actor_email, action, entity_type, record_id, record_label, changes, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) throw error;
  return data;
}
