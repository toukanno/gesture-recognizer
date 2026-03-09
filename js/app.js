/**
 * メインアプリケーション - Webカメラとジェスチャー認識の統合
 */

class App {
  constructor() {
    this.video = document.getElementById('webcam');
    this.canvas = document.getElementById('overlay');
    this.gestureEmoji = document.getElementById('gesture-emoji');
    this.gestureName = document.getElementById('gesture-name');
    this.confidenceFill = document.getElementById('confidence-fill');
    this.confidenceText = document.getElementById('confidence-text');
    this.statusDot = document.getElementById('status-dot');
    this.statusText = document.getElementById('status-text');
    this.startBtn = document.getElementById('start-btn');
    this.stopBtn = document.getElementById('stop-btn');

    this.classifier = new GestureClassifier();
    this.renderer = new HandRenderer(this.canvas);
    this.hands = null;
    this.camera = null;
    this.running = false;

    this.startBtn.addEventListener('click', () => this.start());
    this.stopBtn.addEventListener('click', () => this.stop());

    this.setStatus('待機中', false);
  }

  setStatus(text, active) {
    this.statusText.textContent = text;
    this.statusDot.classList.toggle('active', active);
  }

  updateGestureDisplay(gesture) {
    this.gestureEmoji.textContent = gesture.emoji;
    this.gestureEmoji.classList.add('active');
    setTimeout(() => this.gestureEmoji.classList.remove('active'), 200);

    this.gestureName.textContent = gesture.name;
    const pct = Math.round(gesture.confidence * 100);
    this.confidenceFill.style.width = pct + '%';
    this.confidenceText.textContent = `信頼度: ${pct}%`;
  }

  async initMediaPipe() {
    this.setStatus('モデル読み込み中...', false);

    this.hands = new Hands({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      }
    });

    this.hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.5,
    });

    this.hands.onResults((results) => this.onResults(results));

    await this.hands.initialize();
  }

  onResults(results) {
    const width = this.canvas.width;
    const height = this.canvas.height;

    this.renderer.clear();

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0];
      this.renderer.drawHand(landmarks, width, height);

      const gesture = this.classifier.classify(landmarks);
      this.updateGestureDisplay(gesture);
    } else {
      this.updateGestureDisplay({ name: '手が見つかりません', emoji: '👋', confidence: 0 });
    }
  }

  async start() {
    try {
      this.startBtn.disabled = true;

      if (!this.hands) {
        await this.initMediaPipe();
      }

      this.setStatus('カメラ起動中...', false);

      this.camera = new Camera(this.video, {
        onFrame: async () => {
          await this.hands.send({ image: this.video });
        },
        width: 640,
        height: 480,
      });

      await this.camera.start();
      this.running = true;

      // Canvas サイズをビデオに合わせる
      this.canvas.width = this.video.videoWidth || 640;
      this.canvas.height = this.video.videoHeight || 480;

      this.setStatus('認識中', true);
      this.stopBtn.disabled = false;
    } catch (err) {
      console.error('起動エラー:', err);
      this.setStatus('エラー: ' + err.message, false);
      this.startBtn.disabled = false;
    }
  }

  stop() {
    if (this.camera) {
      this.camera.stop();
      this.camera = null;
    }
    this.running = false;
    this.classifier.reset();
    this.renderer.clear();

    this.setStatus('停止', false);
    this.startBtn.disabled = false;
    this.stopBtn.disabled = true;

    this.updateGestureDisplay({ name: '---', emoji: '🤚', confidence: 0 });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new App();
});
