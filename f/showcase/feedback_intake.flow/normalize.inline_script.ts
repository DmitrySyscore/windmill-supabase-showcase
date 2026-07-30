// Step 1: clean and validate the user input before it reaches the database.
// No external dependencies — the step starts instantly.
const SPAM_WORDS = ["viagra", "crypto giveaway", "http://bit.ly", "easy money no investment"];

export async function main(
  name: string,
  message: string,
  rating: number = 5,
  category: string = "other",
  email?: string,
) {
  const clean = (s?: string) => s?.replace(/\s+/g, " ").trim() ?? "";

  const normalized = {
    name: clean(name),
    email: clean(email).toLowerCase() || undefined,
    message: clean(message),
    category: ["bug", "feature", "question", "other"].includes(category) ? category : "other",
    rating: Math.min(5, Math.max(1, Math.round(rating))),
  };

  if (!normalized.name) throw new Error("Name is required");
  if (normalized.message.length < 3) throw new Error("Message is too short");
  if (normalized.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalized.email)) {
    throw new Error(`Invalid email: ${normalized.email}`);
  }

  const haystack = `${normalized.name} ${normalized.message}`.toLowerCase();
  const spam_score = SPAM_WORDS.filter((w) => haystack.includes(w)).length;

  console.log(`Normalized: ${normalized.category}/${normalized.rating}, spam_score=${spam_score}`);
  return { ...normalized, spam_score };
}
