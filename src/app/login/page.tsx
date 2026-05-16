import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <main className="mx-auto min-h-dvh max-w-lg px-6 py-12">
      <Link href="/" className="text-xs text-mist hover:text-ink">
        ← 戻る
      </Link>
      <div className="mt-12 space-y-8">
        <div>
          <h1 className="font-serif text-2xl text-ink">入る</h1>
          <p className="mt-3 text-sm text-whisper">
            静かな部屋へ。メールとパスワードだけです。
          </p>
        </div>
        <AuthForm />
      </div>
    </main>
  );
}
