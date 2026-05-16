import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/chat");

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-between px-6 py-12">
      <header className="space-y-6 pt-8">
        <p className="text-xs tracking-[0.2em] text-mist uppercase">beta</p>
        <h1 className="font-serif text-3xl leading-relaxed text-ink">
          静かな部屋
        </h1>
        <p className="text-sm leading-7 text-whisper">
          派手な演出のない、小さな対話の空間。
          <br />
          言葉は静かに置かれ、あなたのペースで続きます。
        </p>
      </header>

      <div className="space-y-4 pb-8">
        <Link
          href="/login"
          className="block w-full rounded-sm border border-ink/20 bg-ink px-4 py-3 text-center text-sm text-paper transition hover:bg-ink/90"
        >
          はじめる
        </Link>
        <p className="text-center text-xs text-mist">
          無料枠 · 1日{process.env.FREE_DAILY_LIMIT ?? 10}回まで
        </p>
      </div>
    </main>
  );
}
