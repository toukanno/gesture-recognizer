# Gesture Recognizer

Webカメラを使ったリアルタイム手のジェスチャー認識アプリケーション。
MediaPipe Hands を利用して手のランドマークを検出し、ジェスチャーを分類します。

## 認識できるジェスチャー

| ジェスチャー | 説明 |
|---|---|
| ✊ Fist | グー（全指を閉じる） |
| ✋ Open Hand | パー（全指を開く） |
| ✌️ Peace | ピースサイン |
| 👍 Thumbs Up | いいね |
| 👎 Thumbs Down | よくない |
| ☝️ Pointing Up | 人差し指を上に |
| 🤟 Rock | ロックサイン |

## 使い方

```bash
npx serve .
```

ブラウザで `http://localhost:3000` を開き、カメラのアクセスを許可してください。

## 技術スタック

- [MediaPipe Hands](https://developers.google.com/mediapipe/solutions/vision/hand_landmarker) - 手のランドマーク検出
- HTML5 Canvas - 描画
- Vanilla JavaScript - ジェスチャー分類ロジック
