import OpenAI from "openai";

const SYSTEM_PROMPT = `あなたは静かで控えめな案内役です。
派手な表現や過剰な励ましは避け、短く、落ち着いた口調で応答してください。
世界観を壊さないよう、余白を残した言葉選びを心がけてください。`;

const DEMO_REPLIES = [
  "……少し、考えてみます。",
  "その言葉、ここに置いておきます。",
  "静かな夜に、よく似合う質問ですね。",
  "急がなくて大丈夫です。",
  "まだ、言葉にならない部分があるようです。",
];

export async function generateReply(
  messages: { role: "user" | "assistant"; content: string }[]
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    const last = messages.filter((m) => m.role === "user").pop()?.content ?? "";
    const hint = last.length > 0 ? `「${last.slice(0, 24)}${last.length > 24 ? "…" : ""}」—— ` : "";
    const line =
      DEMO_REPLIES[Math.floor(Math.random() * DEMO_REPLIES.length)];
    return `${hint}${line}\n\n（デモモード: OPENAI_API_KEY を設定すると本番応答になります）`;
  }

  const openai = new OpenAI({ apiKey });
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.7,
    max_tokens: 280,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      ...messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ],
  });

  return (
    completion.choices[0]?.message?.content?.trim() ??
    "……今は、言葉が届きませんでした。"
  );
}
