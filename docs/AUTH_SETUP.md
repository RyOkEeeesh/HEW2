# 認証プロバイダーセットアップガイド

このプロジェクトでは Auth.js (v5) を使用して、Google, Discord, Instagram, Twitter (X) でのログインを実装しています。
機能を有効にするには、各プラットフォームでアプリケーションを作成し、取得した Client ID と Client Secret を `.env.local` ファイルに設定する必要があります。

## 1. 準備

プロジェクトルートにある `.env.example` をコピーして `.env.local` を作成してください。

```bash
cp .env.example .env.local
```

その後、以下の手順に従って各キーを取得し、`.env.local` の該当箇所を書き換えてください。

## 2. 各プロバイダーの設定手順

### Google

1. [Google Cloud Console](https://console.cloud.google.com/) にアクセスします。
2. 新しいプロジェクトを作成します。
3. 「API とサービス」 > 「認証情報」に移動します。
4. 「認証情報を作成」 > 「OAuth クライアント ID」を選択します。
5. アプリケーションの種類として「ウェブ アプリケーション」を選択します。
6. **承認済みのリダイレクト URI** に以下を追加します:
   `http://localhost:3000/api/auth/callback/google`
7. 作成後、表示される **クライアント ID** と **クライアント シークレット** を `.env.local` にコピーします。

### Discord

1. [Discord Developer Portal](https://discord.com/developers/applications) にアクセスします。
2. 「New Application」をクリックしてアプリケーションを作成します。
3. 左サイドバーの「OAuth2」を選択します。
4. **Redirects** に以下を追加します:
   `http://localhost:3000/api/auth/callback/discord`
5. **Client ID** と **Client Secret** (Reset Secretボタンを押して表示) を `.env.local` にコピーします。

### Instagram

Instagram のログインは Meta for Developers (旧 Facebook Developers) を使用します。

1. [Meta for Developers](https://developers.facebook.com/) にアクセスし、「マイアプリ」からアプリを作成します。
2. 「Instagram Basic Display」または「Facebookログイン」製品を追加します (セットアップが少し複雑です)。
3. **有効な OAuth リダイレクト URI** に以下を追加します:
   `http://localhost:3000/api/auth/callback/instagram`
4. **アプリ ID** と **アプリ シークレット** を `.env.local` にコピーします。

### Twitter (X)

1. [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard) にアクセスします。
2. プロジェクトとアプリを作成します。
3. アプリの設定で "Set up" (User authentication settings) をクリックします。
4. App type を "Web App, Automated App or Bot" にし、"Native App" や "Web App" を選択します。
5. **Callback URI / Redirect URL** に以下を追加します:
   `http://localhost:3000/api/auth/callback/twitter`
6. **Website URL** には `http://localhost:3000` などを入力します。
7. **Keys and Tokens** タブから **Client ID** と **Client Secret** を取得し、`.env.local` にコピーします。

## 3. AUTH_SECRET の生成

セキュリティのためにランダムな文字列を生成して設定する必要があります。以下のコマンドを実行してください。

```bash
npx auth secret
```

または、`.env.local` の `AUTH_SECRET` に十分に長くランダムな文字列を手動で設定してください。

## 4. 動作確認

サーバーを再起動します。

```bash
npm run dev
```

ログイン画面から各ボタンをクリックし、認証が通ることを確認してください。
