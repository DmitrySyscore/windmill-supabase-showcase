import { createClient } from "@supabase/supabase-js";

type Supabase = {
  url: string;
  key: string;
};

/**
 * Reads feedback rows from Supabase with filters.
 * Every argument except the resource is optional — the Windmill form renders
 * them as non-required fields on its own.
 */
export async function main(
  supabase: Supabase,
  status?: "new" | "in_review" | "resolved" | "spam",
  category?: "bug" | "feature" | "question" | "other",
  min_rating: number = 1,
  search?: string,
  limit: number = 50,
) {
  const sb = createClient(supabase.url, supabase.key, {
    auth: { persistSession: false },
  });

  let query = sb
    .from("feedback")
    .select("id, created_at, name, email, category, rating, message, status, priority")
    .gte("rating", min_rating)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (status) query = query.eq("status", status);
  if (category) query = query.eq("category", category);
  if (search?.trim()) query = query.ilike("message", `%${search.trim()}%`);

  const { data, error } = await query;
  if (error) throw new Error(`Supabase select failed: ${error.message}`);

  return {
    count: data.length,
    filters: { status, category, min_rating, search },
    items: data,
  };
}
