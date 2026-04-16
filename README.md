# ✨ Vision Journal

ビジョン体を育てる思考ノイズジャーナル

## 🚀 Vercelへのデプロイ手順

### 1. GitHubにリポジトリを作る

1. https://github.com/new を開く
2. Repository name: `vision-journal`
3. Public または Private を選択
4. **Create repository** をクリック

### 2. このフォルダをGitHubにアップロード

ターミナルで以下を実行：

```bash
cd このフォルダのパス
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/あなたのユーザー名/vision-journal.git
git push -u origin main
```

### 3. Vercelにデプロイ

1. https://vercel.com にアクセス（GitHubアカウントでログイン）
2. **Add New Project** → GitHubのリポジトリを選択
3. 設定はそのまま（Viteが自動検出される）
4. **Deploy** をクリック

→ 1〜2分で `https://vision-journal-xxx.vercel.app` のURLが発行されます！

### 4. iPhoneのホーム画面に追加（PWA化）

1. SafariでVercelのURLを開く
2. 画面下の **共有ボタン（□↑）** をタップ
3. **「ホーム画面に追加」** をタップ
4. 名前を確認して **追加**

→ アプリアイコンがホーム画面に出現！フルスクリーンで動きます 🎉

---

## 🔑 Anthropic APIキーについて

このアプリはブラウザから直接 Anthropic API を呼び出します。
**自分だけが使う用途では問題ありません**が、URLを他人に共有する場合は注意。

APIキーは claude.ai の会話内で自動付与されるため、
Claudeのアーティファクト上では設定不要です。

---

## 📁 ファイル構成

```
vision-journal/
├── index.html          # エントリーポイント
├── vite.config.js      # Vite + PWA設定
├── package.json
├── public/
│   ├── icon-192.png    # PWAアイコン
│   └── icon-512.png
└── src/
    ├── main.jsx        # Reactエントリー
    └── App.jsx         # アプリ本体
```
