/**
 * 手のランドマークからジェスチャーを分類するモジュール
 *
 * MediaPipe Hands のランドマーク (21点) を使用:
 *   0: WRIST
 *   1-4: THUMB (CMC, MCP, IP, TIP)
 *   5-8: INDEX (MCP, PIP, DIP, TIP)
 *   9-12: MIDDLE (MCP, PIP, DIP, TIP)
 *   13-16: RING (MCP, PIP, DIP, TIP)
 *   17-20: PINKY (MCP, PIP, DIP, TIP)
 */

const LANDMARKS = {
  WRIST: 0,
  THUMB_CMC: 1, THUMB_MCP: 2, THUMB_IP: 3, THUMB_TIP: 4,
  INDEX_MCP: 5, INDEX_PIP: 6, INDEX_DIP: 7, INDEX_TIP: 8,
  MIDDLE_MCP: 9, MIDDLE_PIP: 10, MIDDLE_DIP: 11, MIDDLE_TIP: 12,
  RING_MCP: 13, RING_PIP: 14, RING_DIP: 15, RING_TIP: 16,
  PINKY_MCP: 17, PINKY_PIP: 18, PINKY_DIP: 19, PINKY_TIP: 20,
};

class GestureClassifier {
  constructor() {
    this.history = [];
    this.historySize = 5;
  }

  /**
   * 2点間の距離を計算
   */
  distance(a, b) {
    return Math.sqrt(
      (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2
    );
  }

  /**
   * 指が伸びているかを判定
   * @param {Array} landmarks - 21個のランドマーク
   * @param {string} finger - 'thumb' | 'index' | 'middle' | 'ring' | 'pinky'
   * @returns {boolean}
   */
  isFingerExtended(landmarks, finger) {
    const wrist = landmarks[LANDMARKS.WRIST];

    if (finger === 'thumb') {
      const tip = landmarks[LANDMARKS.THUMB_TIP];
      const ip = landmarks[LANDMARKS.THUMB_IP];
      const mcp = landmarks[LANDMARKS.THUMB_MCP];
      // 親指はX軸方向の距離で判定（左右の手で向きが変わる）
      const tipToWrist = this.distance(tip, wrist);
      const mcpToWrist = this.distance(mcp, wrist);
      return tipToWrist > mcpToWrist * 1.1;
    }

    const fingerMap = {
      index: { tip: LANDMARKS.INDEX_TIP, dip: LANDMARKS.INDEX_DIP, pip: LANDMARKS.INDEX_PIP, mcp: LANDMARKS.INDEX_MCP },
      middle: { tip: LANDMARKS.MIDDLE_TIP, dip: LANDMARKS.MIDDLE_DIP, pip: LANDMARKS.MIDDLE_PIP, mcp: LANDMARKS.MIDDLE_MCP },
      ring: { tip: LANDMARKS.RING_TIP, dip: LANDMARKS.RING_DIP, pip: LANDMARKS.RING_PIP, mcp: LANDMARKS.RING_MCP },
      pinky: { tip: LANDMARKS.PINKY_TIP, dip: LANDMARKS.PINKY_DIP, pip: LANDMARKS.PINKY_PIP, mcp: LANDMARKS.PINKY_MCP },
    };

    const f = fingerMap[finger];
    const tip = landmarks[f.tip];
    const pip = landmarks[f.pip];
    const mcp = landmarks[f.mcp];

    // 指先がPIP関節よりWRISTから遠ければ伸びている
    const tipToWrist = this.distance(tip, wrist);
    const pipToWrist = this.distance(pip, wrist);

    return tipToWrist > pipToWrist;
  }

  /**
   * 全指の伸び状態を取得
   */
  getFingerStates(landmarks) {
    return {
      thumb: this.isFingerExtended(landmarks, 'thumb'),
      index: this.isFingerExtended(landmarks, 'index'),
      middle: this.isFingerExtended(landmarks, 'middle'),
      ring: this.isFingerExtended(landmarks, 'ring'),
      pinky: this.isFingerExtended(landmarks, 'pinky'),
    };
  }

  /**
   * 親指が上を向いているか
   */
  isThumbUp(landmarks) {
    const tip = landmarks[LANDMARKS.THUMB_TIP];
    const mcp = landmarks[LANDMARKS.THUMB_MCP];
    const wrist = landmarks[LANDMARKS.WRIST];
    // 親指の先端がMCPよりも上（y値が小さい）
    return tip.y < mcp.y && tip.y < wrist.y;
  }

  /**
   * 親指が下を向いているか
   */
  isThumbDown(landmarks) {
    const tip = landmarks[LANDMARKS.THUMB_TIP];
    const mcp = landmarks[LANDMARKS.THUMB_MCP];
    const wrist = landmarks[LANDMARKS.WRIST];
    return tip.y > mcp.y && tip.y > wrist.y;
  }

  /**
   * ランドマークからジェスチャーを分類
   * @param {Array} landmarks - 21個の手のランドマーク
   * @returns {{ name: string, emoji: string, confidence: number }}
   */
  classify(landmarks) {
    if (!landmarks || landmarks.length < 21) {
      return { name: 'unknown', emoji: '❓', confidence: 0 };
    }

    const fingers = this.getFingerStates(landmarks);
    const extendedCount = Object.values(fingers).filter(Boolean).length;

    let gesture = { name: 'unknown', emoji: '❓', confidence: 0.5 };

    // Thumbs Up: 親指だけ伸びて上向き
    if (fingers.thumb && !fingers.index && !fingers.middle && !fingers.ring && !fingers.pinky && this.isThumbUp(landmarks)) {
      gesture = { name: 'Thumbs Up', emoji: '👍', confidence: 0.9 };
    }
    // Thumbs Down: 親指だけ伸びて下向き
    else if (fingers.thumb && !fingers.index && !fingers.middle && !fingers.ring && !fingers.pinky && this.isThumbDown(landmarks)) {
      gesture = { name: 'Thumbs Down', emoji: '👎', confidence: 0.9 };
    }
    // Fist (グー): 全指閉じている
    else if (extendedCount === 0) {
      gesture = { name: 'Fist', emoji: '✊', confidence: 0.9 };
    }
    // Open Hand (パー): 全指開いている
    else if (extendedCount >= 4 && fingers.index && fingers.middle && fingers.ring) {
      gesture = { name: 'Open Hand', emoji: '✋', confidence: 0.9 };
    }
    // Peace: 人差し指と中指だけ伸びている
    else if (!fingers.thumb && fingers.index && fingers.middle && !fingers.ring && !fingers.pinky) {
      gesture = { name: 'Peace', emoji: '✌️', confidence: 0.9 };
    }
    // Pointing Up: 人差し指だけ伸びている
    else if (!fingers.thumb && fingers.index && !fingers.middle && !fingers.ring && !fingers.pinky) {
      gesture = { name: 'Pointing Up', emoji: '☝️', confidence: 0.9 };
    }
    // Rock: 人差し指と小指が伸びている
    else if (!fingers.thumb && fingers.index && !fingers.middle && !fingers.ring && fingers.pinky) {
      gesture = { name: 'Rock', emoji: '🤟', confidence: 0.85 };
    }
    // Three: 人差し指・中指・薬指
    else if (!fingers.thumb && fingers.index && fingers.middle && fingers.ring && !fingers.pinky) {
      gesture = { name: 'Three', emoji: '🤟', confidence: 0.8 };
    }

    // 履歴を使ったスムージング
    this.history.push(gesture.name);
    if (this.history.length > this.historySize) {
      this.history.shift();
    }

    // 直近の履歴で最頻のジェスチャーを返す
    const smoothed = this.smoothGesture(gesture);
    return smoothed;
  }

  /**
   * 履歴ベースのスムージング
   */
  smoothGesture(currentGesture) {
    if (this.history.length < 3) return currentGesture;

    const counts = {};
    for (const name of this.history) {
      counts[name] = (counts[name] || 0) + 1;
    }

    let maxName = currentGesture.name;
    let maxCount = 0;
    for (const [name, count] of Object.entries(counts)) {
      if (count > maxCount) {
        maxCount = count;
        maxName = name;
      }
    }

    if (maxName !== currentGesture.name) {
      // 直近のジェスチャーと異なる場合、安定するまで待つ
      const recentCount = counts[currentGesture.name] || 0;
      if (recentCount < 3) {
        return { ...currentGesture, name: maxName, confidence: maxCount / this.history.length };
      }
    }

    return currentGesture;
  }

  /**
   * 履歴をリセット
   */
  reset() {
    this.history = [];
  }
}

// Node.js / ブラウザ両対応エクスポート
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { GestureClassifier, LANDMARKS };
} else {
  window.GestureClassifier = GestureClassifier;
  window.LANDMARKS = LANDMARKS;
}
