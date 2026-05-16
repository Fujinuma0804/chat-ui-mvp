export const FREE_DAILY_LIMIT = Number(process.env.FREE_DAILY_LIMIT ?? 10);
export const PRO_DAILY_LIMIT = Number(process.env.PRO_DAILY_LIMIT ?? 200);

export function getDailyLimit(plan: "free" | "pro"): number {
  return plan === "pro" ? PRO_DAILY_LIMIT : FREE_DAILY_LIMIT;
}
