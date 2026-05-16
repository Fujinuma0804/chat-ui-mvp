import { getDailyLimit } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";

export type UsageSnapshot = {
  plan: "free" | "pro";
  used: number;
  limit: number;
  remaining: number;
};

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function getUsage(userId: string): Promise<UsageSnapshot> {
  const admin = createAdminClient();

  const { data: profile } = await admin
    .from("profiles")
    .select("plan")
    .eq("id", userId)
    .single();

  const plan = (profile?.plan as "free" | "pro") ?? "free";
  const limit = getDailyLimit(plan);
  const date = todayUtc();

  const { data: usage } = await admin
    .from("daily_usage")
    .select("message_count")
    .eq("user_id", userId)
    .eq("usage_date", date)
    .maybeSingle();

  const used = usage?.message_count ?? 0;
  return {
    plan,
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}

export async function incrementUsage(userId: string): Promise<UsageSnapshot> {
  const before = await getUsage(userId);
  if (before.remaining <= 0) return before;

  const admin = createAdminClient();
  const date = todayUtc();

  const { data: existing } = await admin
    .from("daily_usage")
    .select("message_count")
    .eq("user_id", userId)
    .eq("usage_date", date)
    .maybeSingle();

  if (existing) {
    await admin
      .from("daily_usage")
      .update({ message_count: existing.message_count + 1 })
      .eq("user_id", userId)
      .eq("usage_date", date);
  } else {
    await admin.from("daily_usage").insert({
      user_id: userId,
      usage_date: date,
      message_count: 1,
    });
  }

  return getUsage(userId);
}
