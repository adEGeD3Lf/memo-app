# 引継ぎメモ（2026-08-01時点）

## 現状
Next.js製のメモアプリ本体（コード）は実装・ビルド・テストとも完了。今は**動作確認フェーズ**で、Google Drive上のファイル読み込み時に発生している404エラーの原因調査中。

## できていること
- コード一式実装済み（画面・API・認証・Drive連携・パースロジック）
- `npm run build` / `npm run lint` / `npm test` すべて通過
- Google Cloud Console側の設定完了
  - プロジェクト: `google photo upload`（既存プロジェクトを流用）
  - Google Drive API / Google Picker API 有効化済み
  - OAuthクライアントID（ウェブアプリケーション種別）発行済み、リダイレクトURI `http://localhost:3000/api/auth/callback/google` 登録済み
  - APIキー発行済み、Google Picker APIに制限設定済み
  - `.env.local` に上記の値を設定済み（`AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` / `AUTH_SECRET` / `NEXT_PUBLIC_GOOGLE_API_KEY`）
- Googleログイン自体は成功する（Cookie競合による`InvalidCheck: pkceCodeVerifier`エラーは解消済み。ブラウザCookie削除 or シークレットウィンドウで回避）

## 今起きている問題
ログイン→Pickerでファイル選択まではできるが、その後のファイル読み込みで以下のエラーが発生:

```
読み込みに失敗しました: Error: {"error":"failed to read file","detail":"Error: {
 \"error\": {
  \"code\": 404,
  \"message\": \"File not found: 1pm82-RyjfOxtxzvbtueyCwnqH-GdxxPt.\",
  ...
```

**最有力の仮説**: Pickerで選んだファイルが、ログインに使ったGoogleアカウントとは別のアカウントのDrive上のファイルだった可能性（ブラウザに複数アカウントでログインしている場合、Picker内でアカウント切り替えが起きうる）。

**未確認**: ユーザーに「Picker内で表示されているアカウントがログインアカウントと同じか」を確認依頼中、回答待ち。

## 次にやること
1. Picker内のアカウントとログインアカウントが一致しているか確認
   - 一致していない場合 → Picker内でアカウントを切り替えて選び直す
   - 一致している場合 → 別原因を調査（例: 対象ファイルがゴミ箱にある、共有ドライブ上にあってデフォルトのPicker Viewでは拾えていない、fileIdがlocalStorageに古い値のまま残っている等）
2. 直らない場合、`components/FilePicker.tsx` のDocsView設定（`setMimeTypes("text/plain")`や`ViewId.DOCS`）を見直す。共有ドライブ対応が必要なら`setIncludeFolders`や`SharedDriveView`の追加を検討
3. 読み込みが通ったら、編集・区分変更・済化・新規追加の一連の動作を実際に確認する
4. 問題なければVercelへのデプロイ手順（README.md記載）に進む

## 起動方法
```bash
cd "G:/My Documents/google drive/kami/00 memo/メモアプリ（仮）"
npm run dev
```
`http://localhost:3000` にアクセス。同一Wi-Fi内のスマホからは `http://192.168.1.8:3000`（IPは環境により変わる）。

## 関連ファイル
- [lib/parser.ts](lib/parser.ts) — 区分判定・パース・シリアライズ
- [lib/auth.ts](lib/auth.ts) — NextAuth設定
- [lib/googleDrive.ts](lib/googleDrive.ts) — Drive API読み書き
- [components/FilePicker.tsx](components/FilePicker.tsx) — Google Picker
- [app/page.tsx](app/page.tsx) — メイン画面
- [app/api/drive/file/route.ts](app/api/drive/file/route.ts) — 読み書きAPI
- [README.md](README.md) — セットアップ手順
- 実装プラン: `C:\Users\yoshihiro\.claude\plans\misty-wobbling-charm.md`
