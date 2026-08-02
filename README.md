# メモアプリ

Google Drive上のテキストファイル（マスターデータ）を「買う物／やること／その他（メモ）／済」に自動区分して表示・編集するWebアプリ。

## 仕組み

- Google Driveの1つのテキストファイルをマスターデータとする
- 項目は空行区切り（1項目は複数行OK）
- 項目内のキーワードで区分を自動判定
  - `済` を含む → 済
  - `すぐ買う` `すぐかう` `買う` `かう` を含む → 買う物
  - `すぐやる` `やる` を含む → やること
  - 上記に当てはまらない → その他（メモ）
- アプリで編集・区分変更すると、マスターファイルの該当項目のテキストが書き換わる
  - 済にする操作は元の文言を残したまま先頭に「済」を追加するだけ（物理削除はしない）

## セットアップ

### 1. Google Cloud Consoleでの準備

1. [Google Cloud Console](https://console.cloud.google.com/) でプロジェクトを作成
2. 「APIとサービス」→「有効なAPIとサービス」から以下を有効化
   - Google Drive API
   - Google Picker API
3. 「APIとサービス」→「認証情報」から
   - OAuth 2.0クライアントID（ウェブアプリケーション）を作成
     - 承認済みのリダイレクトURI: `http://localhost:3000/api/auth/callback/google`（本番URLも追加）
   - APIキーを作成（Picker用。HTTPリファラー制限をかけておくと安全）
4. OAuth同意画面で、自分のGoogleアカウントをテストユーザーに追加（外部/テスティングモードの場合）

### 2. 環境変数の設定

`.env.local` に以下を設定する（`.env.example` を参照）:

```
AUTH_GOOGLE_ID=       # OAuthクライアントID
AUTH_GOOGLE_SECRET=   # OAuthクライアントシークレット
AUTH_SECRET=          # ランダムな文字列（`npx auth secret` などで生成可）
NEXT_PUBLIC_GOOGLE_API_KEY=  # Picker用APIキー
```

### 3. 起動

```bash
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000) を開き、Googleでログイン→マスターにするテキストファイルを選択して使う。

### 4. デプロイ

[Vercel](https://vercel.com/) にデプロイすれば、PCを起動していなくてもスマホなどどこからでもアクセスできる。デプロイ後は本番URLをGoogle CloudのリダイレクトURI・承認済みJavaScript生成元に追加すること。

## テスト

区分判定・パース・シリアライズのロジックは `lib/parser.ts` にまとまっており、ユニットテストがある。

```bash
npm test
```
