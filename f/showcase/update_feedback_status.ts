import { createClient } from "@supabase/supabase-js";

type Supabase = {
  url: string;
  key: string;
};

/** Changes the status/priority of a feedback row. Used as a flow step and manually. */
export async function main(
  supabase: Supabase,
  id: string,
  status: "new" | "in_review" | "resolved" | "spam" = "in_review",
  priority?: "low" | "normal" | "high",
  note?: string,
) {
  const sb = createClient(supabase.url, supabase.key, {
    auth: { persistSession: false },
  });

  const patch: Record<string, unknown> = { status };
  if (priority) patch.priority = priority;
  if (note) patch.metadata = { note, note_at: new Date().toISOString() };

  const { data, error } = await sb
    .from("feedback")
    .update(patch)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(`Supabase update failed: ${error.message}`);
  if (!data) throw new Error(`Feedback ${id} not found`);

  console.log(`Feedback ${id} -> status=${status}${priority ? `, priority=${priority}` : ""}`);
  return data;
}
