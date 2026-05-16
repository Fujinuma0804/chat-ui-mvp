"use client";

import { useEffect, useRef, useState } from "react";
import type { UsageSnapshot } from "@/lib/usage";

type Message = { role: "user" | "assistant"; content: string };

type Props = {
  initialUsage: UsageSnapshot;
};

export function ChatRoom({ initialUsage }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [usage, setUsage] = useState(initialUsage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    if (usage.remaining <= 0) {
      setError("本日の枠が静かに閉じました。");
      return;
    }

    setError(null);
    setInput("");
    const nextMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "応答を受け取れませんでした。");
        setMessages(messages);
        return;
      }

      setMessages([...nextMessages, { role: "assistant", content: data.reply }]);
      if (data.usage) setUsage(data.usage);
    } catch {
      setError("接続が途切れました。しばらくしてから。");
      setMessages(messages);
    } finally {
      setLoading(false);
    }
  }

  async function upgrade() {
    const res = await fetch("/api/stripe/checkout", { method: "POST" });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    else setError(data.error ?? "決済を開始できませんでした。");
  }

  async function signOut() {
    await fetch("/api/auth/signout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-stone/80 bg-paper/95 px-4 py-4 backdrop-blur-sm">
        <div className="mx-auto flex max-w-lg items-start justify-between gap-4">
          <div>
            <p className="font-serif text-lg text-ink">静かな部屋</p>
            <p className="mt-1 text-xs text-mist">
              {usage.plan === "pro" ? "pro" : "free"} · 残り {usage.remaining} / {usage.limit}
            </p>
          </div>
          <div className="flex shrink-0 gap-3 text-xs text-mist">
            {usage.plan === "free" && (
              <button type="button" onClick={upgrade} className="hover:text-ink">
                枠を広げる
              </button>
            )}
            <button type="button" onClick={signOut} className="hover:text-ink">
              出る
            </button>
          </div>
        </div>
      </header>

      <div
        className="mx-auto w-full max-w-lg flex-1 space-y-6 overflow-y-auto px-4 py-8"
        aria-live="polite"
      >
        {messages.length === 0 && (
          <p className="text-sm leading-7 text-whisper">
            何でも構いません。
            <br />
            急がない言葉で、ここに置いてください。
          </p>
        )}

        {messages.map((m, i) => (
          <article
            key={`${m.role}-${i}`}
            className={m.role === "user" ? "text-right" : "text-left"}
          >
            <p
              className={`inline-block max-w-[90%] whitespace-pre-wrap text-sm leading-7 ${
                m.role === "user"
                  ? "rounded-sm bg-stone/60 px-3 py-2 text-ink"
                  : "text-whisper"
              }`}
            >
              {m.content}
            </p>
          </article>
        ))}

        {loading && (
          <p className="text-sm text-mist" aria-busy="true">
            ……
          </p>
        )}

        {error && (
          <p className="text-xs text-whisper" role="alert">
            {error}
          </p>
        )}

        <div ref={bottomRef} />
      </div>

      <footer className="sticky bottom-0 border-t border-stone/80 bg-paper px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <form
          className="mx-auto flex max-w-lg gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <label htmlFor="message" className="sr-only">
            メッセージ
          </label>
          <input
            id="message"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={usage.remaining > 0 ? "言葉を置く" : "本日はここまで"}
            disabled={loading || usage.remaining <= 0}
            className="min-h-11 flex-1 rounded-sm border border-stone bg-paper px-3 text-sm outline-none focus:border-ink/30 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || usage.remaining <= 0 || !input.trim()}
            className="rounded-sm bg-ink px-4 text-sm text-paper disabled:opacity-40"
          >
            送る
          </button>
        </form>
      </footer>
    </div>
  );
}
