# Mini Task APP

## アプリの目的

部屋の片付けが苦手な人が、片付けを小さなTaskに分け、15分単位で取り組むための学習用アプリケーションです。

## 技術構成

- Frontend: Next.js 16 (App Router) / React 19 / TypeScript / Tailwind CSS
- Backend: Ruby on Rails 7.2 (APIモード) / PostgreSQL
- 開発環境: Docker Compose

## 認証・認可

- セッションCookieを使ったログイン認証（パスワードは `bcrypt` でハッシュ化）
- ログイン中のユーザー自身のTaskのみ取得・作成・更新・削除できる
- 書き込み系リクエスト（POST / PATCH / DELETE）は `Origin` ヘッダを `FRONTEND_ORIGIN` と照合してチェックする

## テスト

- Frontend: Jest / React Testing Library、ESLint
- Backend: RSpec（リクエストスペック）

## Docker Composeでの開発

最初に環境変数ファイルを作成します。

```bash
cp .env.example .env
```

次に、Docker Composeを起動します。

```bash
docker compose up --build
```

`.env`にはローカル開発用のPostgreSQL接続情報を設定します。`.env`はGit管理されません。

## 自分の実装範囲

- アプリの仕様・データ設計の整理
- Next.js / Rails API のコード入力・修正とローカルでの動作確認
- Jest / RSpec / ESLint のローカル実行と結果の確認
- 通信経路と障害時（401・403・500）の確認手順の整理

## AIの支援範囲

- 設計や実装手順の相談、小さなヒントや短いコード例の提示
- 差分やテスト結果のレビュー、エラー原因の調査サポート
- コードの編集・テスト実行・Git操作は原則として自分で行っています

## 既知の制限

- 本番環境へのデプロイおよび本番URLでの動作確認は未実施です
- 本番の配置先、Cookieが届くドメイン構成、DBのバックアップ方法、本番ログの確認場所は今後決定します
- 一部の改善機能（今日のTask一覧、空タイトルの送信防止、作成・更新時のエラー表示）は別ブランチ（`feat/task-improvements`）でローカル確認まで完了しており、`main` へのマージとCIでの確認は未実施です
