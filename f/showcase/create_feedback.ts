import { createClient } from "@supabase/supabase-js";

// The type name matches the Windmill resource type: the `supabase` argument is
// rendered in the form as a resource picker instead of raw url/key fields.
type Supabase = {
  url: string;
  key: string;
};

/**
 * Takes the data from the auto-generated Windmill form
 * (the form is built from the main() signature plus the schema in
 * create_feedback.script.yaml) and writes a row into public.feedback in Supabase.
 */
export async function main(
  supabase: Supabase,
  name: string,
  message: string,
  rating: number = 5,
  category: "bug" | "feature" | "question" | "other" = "other",
  email?: string,
  subscribe: boolean = false,
  metadata: Record<string, unknown> = {},
) {
  if (!name?.trim()) throw new Error("The 'Name' field cannot be empty");
  if (!message?.trim()) throw new Error("The 'Message' field cannot be empty");
  if (rating < 1 || rating > 5) throw new Error(`rating must be 1..5, got: ${rating}`);
  if (subscribe && !email) throw new Error("An email is required to subscribe");

  const sb = createClient(supabase.url, supabase.key, {
    auth: { persistSession: false },
  });

  const { data, error } = await sb
    .from("feedback")
    .insert({
      name: name.trim(),
      email: email?.trim() || null,
      category,
      rating,
      message: message.trim(),
      subscribe,
      priority: rating <= 2 ? "high" : "normal",
      source: "windmill",
      metadata,
    })
    .select()
    .single();

  if (error) throw new Error(`Supabase insert failed: ${error.message}`);

  console.log(`Created feedback ${data.id} (${category}, rating=${rating})`);
  return data;
}
