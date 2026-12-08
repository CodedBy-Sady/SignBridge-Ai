/**
 * Real-Time Sign Gesture Classifier for MediaPipe 3D Hand Landmarks
 * Supports both Bangla Sign Language (BdSL) and American Sign Language (ASL)
 * using scale-invariant & handedness-robust spatial joint geometry.
 */

let customClassifierPlugin = null;

export const registerCustomClassifier = (pluginFn) => {
  customClassifierPlugin = pluginFn;
};

const dist2D = (p1, p2) => Math.hypot(p1.x - p2.x, p1.y - p2.y);

const dist3D = (p1, p2) => {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  const dz = (p1.z || 0) - (p2.z || 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
};

// Scale-invariant finger extension check using both wrist and MCP joint baselines
const isFingerExtended = (landmarks, tipIdx, pipIdx, mcpIdx) => {
  const wrist = landmarks[0];
  const tip = landmarks[tipIdx];
  const pip = landmarks[pipIdx];
  const mcp = landmarks[mcpIdx];

  const tipToWrist = dist2D(tip, wrist);
  const pipToWrist = dist2D(pip, wrist);
  const tipToMcp = dist2D(tip, mcp);
  const pipToMcp = dist2D(pip, mcp);

  return tipToWrist > pipToWrist * 1.12 && tipToMcp > pipToMcp * 1.05;
};

const isThumbExtended = (landmarks) => {
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const thumbMcp = landmarks[2];
  const indexMcp = landmarks[5];
  const pinkyMcp = landmarks[17];

  return (
    dist2D(thumbTip, indexMcp) > dist2D(thumbIp, indexMcp) * 1.15 &&
    dist2D(thumbTip, pinkyMcp) > dist2D(thumbMcp, pinkyMcp) * 1.08
  );
};

/**
 * Classifies 21 3D hand landmarks for either 'asl' or 'bdsl'.
 * @param {Array<Array<{x: number, y: number, z: number}>>} multiHandLandmarks
 * @param {'asl' | 'bdsl'} lang
 * @returns {{ gesture: string, confidence: number, description: string } | null}
 */
export const classifyLandmarks = (multiHandLandmarks, lang = 'asl') => {
  if (!multiHandLandmarks || multiHandLandmarks.length === 0) {
    return null;
  }

  const targetLang = (lang || 'asl').toLowerCase();
  const isBdSL = targetLang === 'bdsl' || targetLang === 'bn' || targetLang === 'bangla';

  if (customClassifierPlugin) {
    try {
      const customResult = customClassifierPlugin(multiHandLandmarks, targetLang);
      if (customResult) return customResult;
    } catch (e) {
      console.warn('[Classifier Plugin Error]', e);
    }
  }

  const primaryHand = multiHandLandmarks[0];
  const secondaryHand = multiHandLandmarks.length > 1 ? multiHandLandmarks[1] : null;

  const wrist = primaryHand[0];
  const indexMcp = primaryHand[5];
  const middleMcp = primaryHand[9];
  const palmSize = Math.max(dist2D(wrist, middleMcp), 0.05);

  const thumbExt = isThumbExtended(primaryHand);
  const indexExt = isFingerExtended(primaryHand, 8, 6, 5);
  const middleExt = isFingerExtended(primaryHand, 12, 10, 9);
  const ringExt = isFingerExtended(primaryHand, 16, 14, 13);
  const pinkyExt = isFingerExtended(primaryHand, 20, 18, 17);

  const thumbTip = primaryHand[4];
  const indexTip = primaryHand[8];
  const middleTip = primaryHand[12];

  const thumbIndexRatio = dist2D(thumbTip, indexTip) / palmSize;
  const indexMiddleRatio = dist2D(indexTip, middleTip) / palmSize;
  const thumbUpward = thumbTip.y < wrist.y - palmSize * 0.25;
  const thumbDownward = thumbTip.y > wrist.y + palmSize * 0.18;
  const palmHorizontal = Math.abs(middleTip.x - wrist.x) > Math.abs(middleTip.y - wrist.y) * 1.18;
  const indexHorizontal = Math.abs(indexTip.x - indexMcp.x) > Math.abs(indexTip.y - indexMcp.y) * 1.18;

  // Two-hand gestures
  if (secondaryHand) {
    const secThumbExt = isThumbExtended(secondaryHand);
    const secIndexExt = isFingerExtended(secondaryHand, 8, 6, 5);
    const secMiddleExt = isFingerExtended(secondaryHand, 12, 10, 9);
    const secRingExt = isFingerExtended(secondaryHand, 16, 14, 13);
    const secPinkyExt = isFingerExtended(secondaryHand, 20, 18, 17);

    const isOneFlat = secIndexExt && secMiddleExt && secRingExt && secPinkyExt;
    const isOtherThumbUp = thumbExt && !indexExt && !middleExt && !ringExt && !pinkyExt;
    if (isOneFlat && isOtherThumbUp) {
      return {
        gesture: isBdSL ? 'চিকিৎসা' : 'HELP',
        confidence: 0.96,
        isTwoHand: true,
        description: isBdSL ? 'হাতের তালু ও থাম্বস-আপ (চিকিৎসা/সাহায্য)' : 'Thumbs-up on flat palm (ASL Help)',
      };
    }

    if (
      indexExt && middleExt && ringExt && pinkyExt &&
      secIndexExt && secMiddleExt && secRingExt && secPinkyExt
    ) {
      return {
        gesture: isBdSL ? 'থাকা' : 'MEET NICE',
        confidence: 0.93,
        isTwoHand: true,
        description: isBdSL ? 'দুই হাতের তালু খোলা (থাকা/অবস্থান)' : 'Both hands open gesturing meeting',
      };
    }

    if (
      !thumbExt && indexExt && !ringExt && !pinkyExt &&
      !secThumbExt && secIndexExt && !secRingExt && !secPinkyExt &&
      isBdSL
    ) {
      return {
        gesture: 'যাওয়া',
        confidence: 0.92,
        isTwoHand: true,
        description: 'দুই হাতের তর্জনী বা ভি-সাইন (যাওয়া/গমন)',
      };
    }

    if (
      !thumbExt && !indexExt && !middleExt && !ringExt && !pinkyExt &&
      !secThumbExt && !secIndexExt && !secMiddleExt && !secRingExt && !secPinkyExt &&
      isBdSL
    ) {
      return {
        gesture: 'জুতা',
        confidence: 0.92,
        isTwoHand: true,
        description: 'দুই হাতের মুষ্টি (জুতা)',
      };
    }
  }

  // 1. All 5 fingers open
  if (thumbExt && indexExt && middleExt && ringExt && pinkyExt) {
    return {
      gesture: isBdSL ? 'বাবা' : 'HELLO',
      confidence: 0.95,
      description: isBdSL ? 'খোলা হাতের তালু (বাবা)' : 'Open hand wave (ASL Hello)',
    };
  }

  // 2. 4 fingers straight, thumb tucked (horizontal -> ভালো in BdSL, upright -> মা / THANK YOU)
  if (!thumbExt && indexExt && middleExt && ringExt && pinkyExt) {
    if (isBdSL && palmHorizontal) {
      return {
        gesture: 'ভালো',
        confidence: 0.93,
        description: '৪ আঙুল পাশে/আড়াআড়ি খোলা (ভালো)',
      };
    }
    return {
      gesture: isBdSL ? 'মা' : 'THANK YOU',
      confidence: 0.94,
      description: isBdSL ? 'বৃদ্ধাঙ্গুলি ভাঁজ করে খোলা হাত (মা)' : 'Flat hand, thumb tucked (ASL Thank You)',
    };
  }

  // 3. OK / Pinch (Thumb + Index circle, middle/ring/pinky extended)
  if (thumbIndexRatio < 0.36 && middleExt && ringExt && pinkyExt) {
    return {
      gesture: isBdSL ? 'আম' : 'OK',
      confidence: 0.94,
      description: isBdSL ? 'আঙুলের ওকে পিঞ্চ (আম)' : 'Thumb and index circle (ASL OK)',
    };
  }

  // 4. Thumb + Index + Pinky (ILY handshape)
  if (thumbExt && indexExt && !middleExt && !ringExt && pinkyExt) {
    return {
      gesture: isBdSL ? 'চিকিৎসা' : 'I LOVE YOU',
      confidence: 0.96,
      description: isBdSL ? 'চিকিৎসা / সহায়তা সাইন' : 'Thumb, index, and pinky extended (ASL I Love You)',
    };
  }

  // 4b. Rock-on / Horns (Index + Pinky up, thumb tucked) -> কেমন in BdSL
  if (!thumbExt && indexExt && !middleExt && !ringExt && pinkyExt && isBdSL) {
    return {
      gesture: 'কেমন',
      confidence: 0.93,
      description: 'তর্জনী ও কনিষ্ঠা সোজা উপরে (কেমন)',
    };
  }

  // 5. Shaka / Hang Loose (Thumb + Pinky extended)
  if (thumbExt && !indexExt && !middleExt && !ringExt && pinkyExt) {
    return {
      gesture: isBdSL ? 'চা' : 'DOCTOR',
      confidence: 0.94,
      description: isBdSL ? 'বৃদ্ধাঙ্গুলি ও কনিষ্ঠা প্রসারিত (চা)' : 'Thumb and pinky extended (Doctor)',
    };
  }

  // 6. 3-Finger W-shape (Index + Middle + Ring extended)
  if (!thumbExt && indexExt && middleExt && ringExt && !pinkyExt) {
    return {
      gesture: isBdSL ? 'ব্যান্ডেজ' : 'WATER',
      confidence: 0.93,
      description: isBdSL ? 'তিন আঙুল প্রসারিত (ব্যান্ডেজ)' : 'W-hand three fingers (ASL Water)',
    };
  }

  // 7. 3-Finger Gun / Spread (Thumb + Index + Middle extended wide) -> আমি in BdSL
  if (thumbExt && indexExt && middleExt && !ringExt && !pinkyExt && thumbIndexRatio >= 0.45 && isBdSL) {
    return {
      gesture: 'আমি',
      confidence: 0.93,
      description: 'বৃদ্ধাঙ্গুলি, তর্জনী ও মধ্যমা খোলা (আমি)',
    };
  }

  // 8. L-shape (Thumb + Index extended wide)
  if (thumbExt && indexExt && !middleExt && !ringExt && !pinkyExt && thumbIndexRatio > 0.65) {
    return {
      gesture: isBdSL ? 'ক্যাপসুল' : 'PLEASE',
      confidence: 0.92,
      description: isBdSL ? 'এল-আকৃতি (ক্যাপসুল)' : 'L-hand open thumb & index (Please)',
    };
  }

  // 9. Peace / V-sign (horizontal -> কোথায় in BdSL, upright -> বোন / PEACE)
  if (!thumbExt && indexExt && middleExt && !ringExt && !pinkyExt && indexMiddleRatio > 0.28) {
    if (isBdSL && palmHorizontal) {
      return {
        gesture: 'কোথায়',
        confidence: 0.92,
        description: '২ আঙুল পাশে/আড়াআড়ি নির্দেশ (কোথায়)',
      };
    }
    return {
      gesture: isBdSL ? 'বোন' : 'PEACE',
      confidence: 0.93,
      description: isBdSL ? 'দুই আঙুল ভি-আকৃতি (বোন)' : 'Index and middle V-shape (Peace)',
    };
  }

  // 10. Index + Middle pinched close with Thumb
  if (indexExt && middleExt && !ringExt && !pinkyExt && thumbIndexRatio < 0.42) {
    return {
      gesture: isBdSL ? 'বাত' : 'NO',
      confidence: 0.90,
      description: isBdSL ? 'দুই আঙুল বাঁকা/চাপা (বাত)' : 'Index and middle snapping to thumb (ASL No)',
    };
  }

  // 11. Thumbs Up / Thumbs Down (Thumb only extended)
  if (thumbExt && !indexExt && !middleExt && !ringExt && !pinkyExt) {
    if (thumbUpward) {
      return {
        gesture: isBdSL ? 'ডাক্তার' : 'HELP',
        confidence: 0.94,
        description: isBdSL ? 'থাম্বস-আপ (ডাক্তার)' : 'Thumbs-up gesture (ASL Help)',
      };
    }
    if (isBdSL && thumbDownward) {
      return {
        gesture: 'ক্ষুধা',
        confidence: 0.93,
        description: 'থাম্বস-ডাউন (ক্ষুধা/খাওয়া)',
      };
    }
  }

  // 12. Pinky Only Extended
  if (!thumbExt && !indexExt && !middleExt && !ringExt && pinkyExt) {
    return {
      gesture: isBdSL ? 'বিস্কুট' : 'RESTROOM',
      confidence: 0.91,
      description: isBdSL ? 'কনিষ্ঠা আঙুল প্রসারিত (বিস্কুট)' : 'Pinky extended (Restroom)',
    };
  }

  // 13. Index Only Extended (horizontal -> তুমি in BdSL, upright -> ভাই / WHERE)
  if (!thumbExt && indexExt && !middleExt && !ringExt && !pinkyExt) {
    if (isBdSL && indexHorizontal) {
      return {
        gesture: 'তুমি',
        confidence: 0.93,
        description: 'তর্জনী আঙুল পাশে নির্দেশ (তুমি)',
      };
    }
    return {
      gesture: isBdSL ? 'ভাই' : 'WHERE',
      confidence: 0.92,
      description: isBdSL ? 'তর্জনী নির্দেশ (ভাই)' : 'Index finger pointing (ASL Where)',
    };
  }

  // 14. Closed Fist (All 5 fingers curled)
  if (!thumbExt && !indexExt && !middleExt && !ringExt && !pinkyExt) {
    return {
      gesture: isBdSL ? 'দুর্বল' : 'YES',
      confidence: 0.91,
      description: isBdSL ? 'বন্ধ মুষ্টি (দুর্বল)' : 'Closed fist (ASL Yes)',
    };
  }

  return null;
};

/**
 * Time-based Temporal Gesture Stabilizer
 * Requires a gesture to remain consistently active for `holdMs` (default 650ms)
 * regardless of frame rate or API polling interval, with a `cooldownMs` debounce.
 */
export class GestureStabilizer {
  constructor(holdMs = 650, cooldownMs = 1500) {
    this.holdMs = holdMs;
    this.cooldownMs = cooldownMs;
    this.currentGesture = null;
    this.gestureStartTime = 0;
    this.lastTriggerTime = 0;
    this.lastTriggeredGesture = null;
  }

  feed(gesture) {
    const now = performance.now();

    if (!gesture) {
      this.currentGesture = null;
      this.gestureStartTime = 0;
      return null;
    }

    if (gesture !== this.currentGesture) {
      this.currentGesture = gesture;
      this.gestureStartTime = now;
      return null;
    }

    const heldDuration = now - this.gestureStartTime;
    if (heldDuration >= this.holdMs) {
      const sameAsLast = gesture === this.lastTriggeredGesture;
      const cooldownElapsed = now - this.lastTriggerTime;
      if (!sameAsLast || cooldownElapsed > this.cooldownMs) {
        this.lastTriggerTime = now;
        this.lastTriggeredGesture = gesture;
        this.gestureStartTime = now;
        return gesture;
      }
    }

    return null;
  }

  reset() {
    this.currentGesture = null;
    this.gestureStartTime = 0;
    this.lastTriggerTime = 0;
    this.lastTriggeredGesture = null;
  }
}

export { dist3D };
