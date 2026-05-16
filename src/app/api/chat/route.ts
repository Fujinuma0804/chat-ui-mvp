import { generateReply } from "@/lib/chat";
import { createClient } from "@/lib/supabase/server";
import { getUsage, incrementUsage } from "@/lib/usage";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 });
  }

  const usageBefore = await getUsage(user.id);
  if (usageBefore.remaining <= 0) {
    return NextResponse.json(
      { error: "本日の利用枠に達しました。", usage: usageBefore },
      { status: 429 }
    );
  }

  const body = await request.json();
  const messages = body.messages as { role: "user" | "assistant"; content: string }[];

  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "メッセージがありません。" }, { status: 400 });
  }

  const reply = await generateReply(messages);
  const usage = await incrementUsage(user.id);

  return NextResponse.json({ reply, usage });
}
