/**
 * GestureClassifier のユニットテスト
 */

const { GestureClassifier, LANDMARKS } = require('../js/gesture-classifier');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${message}`);
  } else {
    failed++;
    console.error(`  ✗ ${message}`);
  }
}

/**
 * ランドマークのモックを生成
 * 全ランドマークをデフォルト位置に配置し、指定された指を伸ばす/閉じる
 */
function createMockLandmarks(options = {}) {
  const landmarks = [];

  // Wrist
  landmarks[0] = { x: 0.5, y: 0.8, z: 0 };

  // デフォルト: 全指閉じている (Fist)
  // Thumb (1-4)
  landmarks[1] = { x: 0.45, y: 0.7, z: 0 };
  landmarks[2] = { x: 0.42, y: 0.65, z: 0 };
  landmarks[3] = { x: 0.40, y: 0.68, z: 0 };
  landmarks[4] = { x: 0.38, y: 0.70, z: 0 };

  // Index (5-8)
  landmarks[5] = { x: 0.45, y: 0.55, z: 0 };
  landmarks[6] = { x: 0.44, y: 0.50, z: 0 };
  landmarks[7] = { x: 0.44, y: 0.55, z: 0 };
  landmarks[8] = { x: 0.44, y: 0.60, z: 0 };

  // Middle (9-12)
  landmarks[9] = { x: 0.50, y: 0.53, z: 0 };
  landmarks[10] = { x: 0.50, y: 0.48, z: 0 };
  landmarks[11] = { x: 0.50, y: 0.53, z: 0 };
  landmarks[12] = { x: 0.50, y: 0.58, z: 0 };

  // Ring (13-16)
  landmarks[13] = { x: 0.55, y: 0.55, z: 0 };
  landmarks[14] = { x: 0.55, y: 0.50, z: 0 };
  landmarks[15] = { x: 0.55, y: 0.55, z: 0 };
  landmarks[16] = { x: 0.55, y: 0.60, z: 0 };

  // Pinky (17-20)
  landmarks[17] = { x: 0.60, y: 0.58, z: 0 };
  landmarks[18] = { x: 0.60, y: 0.54, z: 0 };
  landmarks[19] = { x: 0.60, y: 0.58, z: 0 };
  landmarks[20] = { x: 0.60, y: 0.62, z: 0 };

  // 指を伸ばす
  if (options.thumb) {
    landmarks[3] = { x: 0.30, y: 0.60, z: 0 };
    landmarks[4] = { x: 0.25, y: 0.55, z: 0 };
    if (options.thumbUp) {
      landmarks[4] = { x: 0.38, y: 0.40, z: 0 };
      landmarks[3] = { x: 0.40, y: 0.50, z: 0 };
    }
    if (options.thumbDown) {
      landmarks[4] = { x: 0.38, y: 0.95, z: 0 };
      landmarks[3] = { x: 0.40, y: 0.90, z: 0 };
    }
  }
  if (options.index) {
    landmarks[7] = { x: 0.44, y: 0.35, z: 0 };
    landmarks[8] = { x: 0.44, y: 0.25, z: 0 };
  }
  if (options.middle) {
    landmarks[11] = { x: 0.50, y: 0.33, z: 0 };
    landmarks[12] = { x: 0.50, y: 0.23, z: 0 };
  }
  if (options.ring) {
    landmarks[15] = { x: 0.55, y: 0.35, z: 0 };
    landmarks[16] = { x: 0.55, y: 0.25, z: 0 };
  }
  if (options.pinky) {
    landmarks[19] = { x: 0.60, y: 0.38, z: 0 };
    landmarks[20] = { x: 0.60, y: 0.28, z: 0 };
  }

  return landmarks;
}

// --- Tests ---

console.log('\n=== GestureClassifier Tests ===\n');

console.log('distance():');
{
  const gc = new GestureClassifier();
  const d = gc.distance({ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 });
  assert(Math.abs(d - 5) < 0.001, '3-4-5 triangle distance = 5');

  const d2 = gc.distance({ x: 1, y: 1, z: 1 }, { x: 1, y: 1, z: 1 });
  assert(d2 === 0, 'same point distance = 0');
}

console.log('\nFist detection:');
{
  const gc = new GestureClassifier();
  const landmarks = createMockLandmarks({});
  const result = gc.classify(landmarks);
  assert(result.name === 'Fist', `detected Fist (got: ${result.name})`);
  assert(result.emoji === '✊', 'correct emoji for Fist');
}

console.log('\nOpen Hand detection:');
{
  const gc = new GestureClassifier();
  const landmarks = createMockLandmarks({ thumb: true, index: true, middle: true, ring: true, pinky: true });
  const result = gc.classify(landmarks);
  assert(result.name === 'Open Hand', `detected Open Hand (got: ${result.name})`);
  assert(result.emoji === '✋', 'correct emoji for Open Hand');
}

console.log('\nPeace detection:');
{
  const gc = new GestureClassifier();
  const landmarks = createMockLandmarks({ index: true, middle: true });
  const result = gc.classify(landmarks);
  assert(result.name === 'Peace', `detected Peace (got: ${result.name})`);
  assert(result.emoji === '✌️', 'correct emoji for Peace');
}

console.log('\nPointing Up detection:');
{
  const gc = new GestureClassifier();
  const landmarks = createMockLandmarks({ index: true });
  const result = gc.classify(landmarks);
  assert(result.name === 'Pointing Up', `detected Pointing Up (got: ${result.name})`);
}

console.log('\nThumbs Up detection:');
{
  const gc = new GestureClassifier();
  const landmarks = createMockLandmarks({ thumb: true, thumbUp: true });
  const result = gc.classify(landmarks);
  assert(result.name === 'Thumbs Up', `detected Thumbs Up (got: ${result.name})`);
  assert(result.emoji === '👍', 'correct emoji for Thumbs Up');
}

console.log('\nThumbs Down detection:');
{
  const gc = new GestureClassifier();
  const landmarks = createMockLandmarks({ thumb: true, thumbDown: true });
  const result = gc.classify(landmarks);
  assert(result.name === 'Thumbs Down', `detected Thumbs Down (got: ${result.name})`);
  assert(result.emoji === '👎', 'correct emoji for Thumbs Down');
}

console.log('\nRock detection:');
{
  const gc = new GestureClassifier();
  const landmarks = createMockLandmarks({ index: true, pinky: true });
  const result = gc.classify(landmarks);
  assert(result.name === 'Rock', `detected Rock (got: ${result.name})`);
}

console.log('\nInvalid input:');
{
  const gc = new GestureClassifier();
  const result = gc.classify(null);
  assert(result.name === 'unknown', 'null input returns unknown');

  const result2 = gc.classify([]);
  assert(result2.name === 'unknown', 'empty array returns unknown');
}

console.log('\nFinger states:');
{
  const gc = new GestureClassifier();
  const landmarks = createMockLandmarks({ index: true, middle: true });
  const states = gc.getFingerStates(landmarks);
  assert(states.index === true, 'index finger detected as extended');
  assert(states.middle === true, 'middle finger detected as extended');
  assert(states.ring === false, 'ring finger detected as closed');
  assert(states.pinky === false, 'pinky detected as closed');
}

console.log('\nHistory / smoothing:');
{
  const gc = new GestureClassifier();
  const fist = createMockLandmarks({});
  const open = createMockLandmarks({ thumb: true, index: true, middle: true, ring: true, pinky: true });

  // 連続して同じジェスチャーで安定
  gc.classify(fist);
  gc.classify(fist);
  gc.classify(fist);
  const result = gc.classify(fist);
  assert(result.name === 'Fist', 'stable gesture after repeated classification');

  gc.reset();
  assert(gc.history.length === 0, 'reset clears history');
}

// --- Summary ---
console.log(`\n=== Results: ${passed} passed, ${failed} failed ===\n`);
process.exit(failed > 0 ? 1 : 0);
