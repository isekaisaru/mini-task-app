# 本番構成の検討

## 現在の通信経路

- ログイン・Task作成・更新は、ブラウザ → Rails → DB。
- Task一覧取得は、ブラウザ → Next.js → Rails → DB。
- Next.jsにCookieが届いた場合、一覧取得時にRailsへ転送する。
## 障害時の確認手順
- 一覧取得で401になったときは、Cookieがブラウザ→Next.js→Railsの順に届いているか、Railsがセッションからユーザーを確認できるかを確認する
- Task作成時の403になったときはブラウザのOriginとRailsの許可設定が一致しているかを確認して、Originが送られていない場合はその理由を調べる。
- 500エラーが出た場合は、どの操作でいつ起きたかを確認する。
- Railsのログで、同じ時刻のエラーと処理箇所を確認する
- ログから分かる原因を調べる。本番のログの確認場所は、配置先が未確定のため今後決める

## 決めること

- FrontendとBackendの配置先
- ドメイン構成とCookieの送信範囲
- 本番DBの配置先とバックアップ方法

## 環境変数

| 変数 | 設定先 | 用途 |
| --- | --- | --- |
| FRONTEND_ORIGIN | Rails | 許可するFrontendのOrigin |
| DATABASE_URL | Rails | 本番DBへの接続 |
| RAILS_MASTER_KEY | Rails | 暗号化credentialsを使う場合の復号 |
| API_URL | Next.jsサーバー | Railsへの接続先 |
| NEXT_PUBLIC_API_URL | Next.js | ブラウザから接続するAPI URL |

秘密値はこの文書へ記載しない。
NEXT_PUBLIC_の値はブラウザへ公開される。

## 次回の確認

- CookieがFrontendとBackendへ届く構成か
- PostgreSQLを本番で使うための設定
- 本番用の起動・migration手順

## API URLを分ける理由

API_URLはNext.jsサーバーからRailsへ接続するときに使う。
NEXT_PUBLIC_API_URLはブラウザからRailsへ接続するときに使う。
Docker内部のbackendという名前はブラウザでは使えないため、接続先を分ける。