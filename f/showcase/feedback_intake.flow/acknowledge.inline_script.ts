// Step 3 (default branch): build the reply for the user.
// In a real project this would send an email or a Slack message — in Windmill
// that is a separate step from the Hub, so here it is just text.
export async function main(id: string, name: string, rating: number) {
  const message =
    rating >= 4
      ? `Thanks, ${name}! Glad you enjoyed it (${rating}/5).`
      : `Thanks, ${name}. We recorded your feedback (${rating}/5) and will get back to you.`;

  console.log(message);
  return { feedback_id: id, escalated: false, message };
}
