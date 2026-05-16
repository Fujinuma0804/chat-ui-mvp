# 静かな部屋 — MVP（最小β版）

世界観を大切にした、静かでミニマルな対話WebアプリのMVPです。

## 相談への回答（実装可否・構成・概算）

### 実装可能か

**可能です。** ご希望の機能はいずれも一般的な構成で実現できます。

| 機能 | MVPでの実装 |
|------|-------------|
| チャットUI | `/chat` — 余白多めの1カラムUI |
| ログイン | Supabase Auth（メール/パスワード） |
| 利用回数制限 | `daily_usage` テーブル + 日次カウント |
| Stripe決済 | Checkout（サブスク）→ Webhookで `pro` 付与 |
| スマホ対応 | モバイルファースト、`safe-area` 対応 |

`OPENAI_API_KEY` 未設定時は**デモ応答モード**で動作します（UI・制限・決済の検証が可能）。

### 推奨構成

```
[ブラウザ]
    ↓
[Next.js 15 App Router]  ← Vercel
    ├─ /chat, /login（UI）
    ├─ /api/chat（AI + 利用制限）
    └─ /api/stripe/*（決済）
    ↓
[Supabase]  Auth + PostgreSQL（profiles, daily_usage）
    ↓
[Stripe]    サブスクリプション
    ↓
[OpenAI]    任意（gpt-4o-mini 推奨）
```

**なぜ Supabase + Next.js か**

- 認証・DB・RLSが一体で、小規模チーム向き
- Firebase でも可ですが、SQLで利用回数を扱いやすい
- Vercel との相性がよい

### 概算（MVP〜小規模β）

| 項目 | 目安（月額） |
|------|-------------|
| Vercel（Hobby） | $0 |
| Supabase（Free） | $0〜（MAU・DB次第で $25〜） |
| Stripe | 決済額の 3.6% + 固定（日本） |
| OpenAI API | 利用量次第（数百〜数千円/月） |
| ドメイン | 約 ¥1,000/年 |

**開発工数の目安（外注・自作比較用）**

| フェーズ | 内容 | 目安 |
|----------|------|------|
| 今回のMVP | 認証・チャット・制限・Stripe骨格 | 済（本リポジトリ） |
| β仕上げ | 世界観コピー調整・エラーUX・分析なしの計測 | 1〜2週間 |
| 本番準備 | 利用規約・特商法・監視・バックアップ | +1週間 |

外注の場合、日本のフリーランス相場で **30〜80万円**（要件・デザイン込み度による）がよくあるレンジです。自作＋AI支援ならインフラ費＋API費が中心です。

---

## クイックスタート

### 1. 依存関係

```bash
npm install
```

### 2. 環境変数

`.env.example` を `.env.local` にコピーして値を入れます。

```bash
cp .env.example .env.local
```

### 3. Supabase

1. [Supabase](https://supabase.com) でプロジェクト作成
2. SQL Editor で `supabase/migrations/001_initial.sql` を実行
3. Authentication → URL Configuration に `http://localhost:3000/auth/callback` を追加
4. APIキーを `.env.local` に設定

### 4. Stripe

1. [Stripe Dashboard](https://dashboard.stripe.com) で Product / Price（サブスク）を作成
2. `STRIPE_PRICE_ID` を `.env.local` に設定
3. ローカル Webhook:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

表示された `whsec_...` を `STRIPE_WEBHOOK_SECRET` に設定

### 5. 起動

```bash
npm run dev
```

http://localhost:3000

---

## 主なページ

| パス | 説明 |
|------|------|
| `/` | ランディング |
| `/login` | ログイン / 新規登録 |
| `/chat` | チャット（要ログイン） |

---

## 利用制限

- **free**: デフォルト 10回/日（`FREE_DAILY_LIMIT`）
- **pro**: デフォルト 200回/日（`PRO_DAILY_LIMIT`）— Stripe Webhook で付与

---

## デプロイ（Vercel）

1. GitHub に push
2. Vercel で Import
3. 環境変数をすべて設定
4. Supabase の Site URL / Redirect URLs に本番ドメインを追加
5. Stripe Webhook エンドポイントを `https://your-domain/api/stripe/webhook` に設定

---

## ディレクトリ

```
src/
  app/           # ページ・API Routes
  components/    # ChatRoom, AuthForm
  lib/           # Supabase, Stripe, usage, chat
supabase/
  migrations/    # DBスキーマ
```

---

## 次のステップ（β以降）

- 世界観に合わせたシステムプロンプト・キャラクター設定の外出し
- 会話履歴の保存（今はクライアントのみ）
- Magic Link / OAuth（Google 等）
- 管理画面（利用状況の静かな確認）
