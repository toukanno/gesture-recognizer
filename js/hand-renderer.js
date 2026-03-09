/**
 * Canvas上に手のランドマークと接続線を描画するモジュール
 */

class HandRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    // 指の接続定義
    this.connections = [
      // 親指
      [0, 1], [1, 2], [2, 3], [3, 4],
      // 人差し指
      [0, 5], [5, 6], [6, 7], [7, 8],
      // 中指
      [0, 9], [9, 10], [10, 11], [11, 12],
      // 薬指
      [0, 13], [13, 14], [14, 15], [15, 16],
      // 小指
      [0, 17], [17, 18], [18, 19], [19, 20],
      // 手のひらの接続
      [5, 9], [9, 13], [13, 17],
    ];

    this.colors = {
      thumb: '#FF6B6B',
      index: '#4ECDC4',
      middle: '#45B7D1',
      ring: '#96CEB4',
      pinky: '#FFEAA7',
      palm: '#DFE6E9',
    };
  }

  /**
   * 接続線のインデックスから色を取得
   */
  getColorForConnection(i) {
    if (i < 4) return this.colors.thumb;
    if (i < 8) return this.colors.index;
    if (i < 12) return this.colors.middle;
    if (i < 16) return this.colors.ring;
    if (i < 20) return this.colors.pinky;
    return this.colors.palm;
  }

  /**
   * 手のランドマークを描画
   * @param {Array} landmarks - 正規化されたランドマーク配列
   * @param {number} width - Canvas幅
   * @param {number} height - Canvas高さ
   */
  drawHand(landmarks, width, height) {
    if (!landmarks || landmarks.length < 21) return;

    const ctx = this.ctx;

    // 接続線を描画
    for (let i = 0; i < this.connections.length; i++) {
      const [startIdx, endIdx] = this.connections[i];
      const start = landmarks[startIdx];
      const end = landmarks[endIdx];

      ctx.beginPath();
      ctx.moveTo(start.x * width, start.y * height);
      ctx.lineTo(end.x * width, end.y * height);
      ctx.strokeStyle = this.getColorForConnection(i);
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // ランドマークの点を描画
    for (let i = 0; i < landmarks.length; i++) {
      const lm = landmarks[i];
      const x = lm.x * width;
      const y = lm.y * height;

      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 2 * Math.PI);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#2D3436';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  /**
   * Canvasをクリア
   */
  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { HandRenderer };
}
