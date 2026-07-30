import { createClient } from "@supabase/supabase-js";

type Supabase = {
  url: string;
  key: string;
};

/**
 * A simple feedback summary: totals, average rating, breakdown by category and
 * by status. Returns an object — Windmill renders it as JSON/table, and the same
 * result can back a component in a Windmill App.
 */
export async function main(
  supabase: Supabase,
  days: number = 30,
) {
  const sb = createClient(supabase.url, supabase.key, {
    auth: { persistSession: false },
  });

  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await sb
    .from("feedback")
    .select("category, status, rating, created_at")
    .gte("created_at", since)
    .limit(5000);

  if (error) throw new Error(`Supabase select failed: ${error.message}`);

  const tally = (key: "category" | "status") =>
    data.reduce<Record<string, number>>((acc, row) => {
      const k = String(row[key]);
      acc[k] = (acc[k] ?? 0) + 1;
      return acc;
    }, {});

  const total = data.length;
  const avg = total ? data.reduce((s, r) => s + r.rating, 0) / total : 0;

  return {
    period_days: days,
    since,
    total,
    avg_rating: Number(avg.toFixed(2)),
    detractors: data.filter((r) => r.rating <= 2).length,
    promoters: data.filter((r) => r.rating >= 4).length,
    by_category: tally("category"),
    by_status: tally("status"),
  };
}
