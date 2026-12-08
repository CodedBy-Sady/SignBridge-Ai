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

// 2D line segment intersection helper for detecting X-cross sign (না)
const ccw = (A, B, C) => (C.y - A.y) * (B.x - A.x) > (B.y - A.y) * (C.x - A.x);
const segmentsIntersect = (A, B, C, D) =>
  ccw(A, C, D) !== ccw(B, C, D) && ccw(A, B, C) !== ccw(A, B, D);

const analyzeHandState = (hand) => {
  const wrist = hand[0];
  const indexMcp = hand[5];
  const middleMcp = hand[9];
  const palmSize = Math.max(dist2D(wrist, middleMcp), 0.05);

  const thumbExt = isThumbExtended(hand);
  const indexExt = isFingerExtended(hand, 8, 6, 5);
  const middleExt = isFingerExtended(hand, 12, 10, 9);
  const ringExt = isFingerExtended(hand, 16, 14, 13);
  const pinkyExt = isFingerExtended(hand, 20, 18, 17);

  const thumbTip = hand[4];
  const indexTip = hand[8];
  const middleTip = hand[12];

  const thumbIndexRatio = dist2D(thumbTip, indexTip) / palmSize;
  const indexMiddleRatio = dist2D(indexTip, middleTip) / palmSize;
  const thumbUpward = thumbTip.y < wrist.y - palmSize * 0.25;
  const thumbDownward = thumbTip.y > wrist.y + palmSize * 0.18;
  const palmHorizontal = Math.abs(middleTip.x - wrist.x) > Math.abs(middleTip.y - wrist.y) * 1.18;
  const palmDownward =
    middleTip.y > wrist.y + palmSize * 0.45 &&
    Math.abs(middleTip.y - wrist.y) > Math.abs(middleTip.x - wrist.x) * 1.15;
  const indexHorizontal =
    Math.abs(indexTip.x - indexMcp.x) > Math.abs(indexTip.y - indexMcp.y) * 1.18;
  const indexDownward =
    indexTip.y > indexMcp.y + palmSize * 0.22 &&
    Math.abs(indexTip.y - indexMcp.y) > Math.abs(indexTip.x - indexMcp.x) * 1.15;

  return {
    wrist,
    indexMcp,
    middleMcp,
    palmSize,
    thumbExt,
    indexExt,
    middleExt,
    ringExt,
    pinkyExt,
    thumbTip,
    indexTip,
    middleTip,
    thumbIndexRatio,
    indexMiddleRatio,
    thumbUpward,
    thumbDownward,
    palmHorizontal,
    palmDownward,
    indexHorizontal,
    indexDownward,
    isFlat: indexExt && middleExt && ringExt && pinkyExt,
    isThumbUp: thumbExt && !indexExt && !middleExt && !ringExt && !pinkyExt && thumbUpward,
    isClosedFist: !thumbExt && !indexExt && !middleExt && !ringExt && !pinkyExt,
    isIndexOnly: !thumbExt && indexExt && !middleExt && !ringExt && !pinkyExt,
    isPinkyOnly: !thumbExt && !indexExt && !middleExt && !ringExt && pinkyExt,
    isRock: indexExt && !middleExt && !ringExt && pinkyExt,
    isOkPinch: thumbIndexRatio < 0.36 && middleExt && ringExt && pinkyExt,
  };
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

  const h1 = analyzeHandState(primaryHand);
  const {
    wrist,
    palmSize,
    thumbExt,
    indexExt,
    middleExt,
    ringExt,
    pinkyExt,
    thumbIndexRatio,
    indexMiddleRatio,
    thumbUpward,
    thumbDownward,
    palmHorizontal,
    palmDownward,
    indexHorizontal,
    indexDownward,
  } = h1;

  // Two-hand gestures
  if (secondaryHand) {
    const h2 = analyzeHandState(secondaryHand);
    const avgPalm = Math.max((palmSize + h2.palmSize) / 2, 0.05);

    // 2h-1. Crossed Index Fingers (X cross) -> না (BdSL)
    const bothIndexSign =
      isBdSL &&
      indexExt && !ringExt && !pinkyExt &&
      h2.indexExt && !h2.ringExt && !h2.pinkyExt;
    if (bothIndexSign) {
      const idxDist = Math.min(
        dist2D(primaryHand[8], secondaryHand[8]),
        dist2D(primaryHand[8], secondaryHand[7]),
        dist2D(primaryHand[8], secondaryHand[6]),
        dist2D(primaryHand[7], secondaryHand[7]),
        dist2D(secondaryHand[8], primaryHand[7]),
        dist2D(secondaryHand[8], primaryHand[6])
      );
      const wristsLeftToRight = primaryHand[0].x < secondaryHand[0].x;
      const crossedHorizontal = wristsLeftToRight
        ? primaryHand[8].x >= secondaryHand[7].x - avgPalm * 0.2 &&
          Math.abs(primaryHand[7].y - secondaryHand[7].y) < avgPalm * 1.1
        : secondaryHand[8].x >= primaryHand[7].x - avgPalm * 0.2 &&
          Math.abs(primaryHand[7].y - secondaryHand[7].y) < avgPalm * 1.1;
      const idxCross =
        segmentsIntersect(primaryHand[5], primaryHand[8], secondaryHand[5], secondaryHand[8]) ||
        idxDist < avgPalm * 0.9 ||
        crossedHorizontal;
      if (idxCross) {
        return {
          gesture: 'না',
          confidence: 0.95,
          isTwoHand: true,
          description: 'দুই তর্জনী দিয়ে ক্রস (না)',
        };
      }
      if (!thumbExt && !h2.thumbExt) {
        return {
          gesture: 'যাওয়া',
          confidence: 0.92,
          isTwoHand: true,
          description: 'দুই হাতের তর্জনী বা ভি-সাইন (যাওয়া/গমন)',
        };
      }
    }

    // 2h-2. Double Thumbs Up -> হ্যাঁ (BdSL)
    if (isBdSL && h1.isThumbUp && h2.isThumbUp) {
      return {
        gesture: 'হ্যাঁ',
        confidence: 0.95,
        isTwoHand: true,
        description: 'দুই হাতে থাম্বস-আপ (হ্যাঁ)',
      };
    }

    // 2h-3. Open Palm + Thumbs-Up (either hand order) -> সাহায্য (BdSL) / HELP (ASL)
    if ((h1.isFlat && h2.isThumbUp) || (h2.isFlat && h1.isThumbUp)) {
      return {
        gesture: isBdSL ? 'সাহায্য' : 'HELP',
        confidence: 0.96,
        isTwoHand: true,
        description: isBdSL ? 'খোলা তালু ও থাম্বস-আপ (সাহায্য)' : 'Thumbs-up on flat palm (ASL Help)',
      };
    }

    // 2h-4. Both Open Palms: joined close (🙏) -> ধন্যবাদ, held apart -> থাকা
    if (h1.isFlat && h2.isFlat && !h1.isOkPinch && !h2.isOkPinch) {
      if (isBdSL) {
        const palmDist = dist2D(primaryHand[9], secondaryHand[9]);
        if (palmDist < avgPalm * 1.4) {
          return {
            gesture: 'ধন্যবাদ',
            confidence: 0.94,
            isTwoHand: true,
            description: 'দুই হাত একসাথে জোড় করা (ধন্যবাদ)',
          };
        }
        return {
          gesture: 'থাকা',
          confidence: 0.93,
          isTwoHand: true,
          description: 'দুই হাতের তালু খোলা (থাকা/অবস্থান)',
        };
      }
      return {
        gesture: 'MEET NICE',
        confidence: 0.92,
        isTwoHand: true,
        description: 'Both hands open gesturing meeting',
      };
    }

    // 2h-5. Double Pinky -> টয়লেট (BdSL)
    if (isBdSL && h1.isPinkyOnly && h2.isPinkyOnly) {
      return {
        gesture: 'টয়লেট',
        confidence: 0.93,
        isTwoHand: true,
        description: 'দুই হাতের কনিষ্ঠা প্রসারিত (টয়লেট)',
      };
    }

    // 2h-6. Double Rock/Horns Alert -> বিপদ (BdSL)
    if (isBdSL && h1.isRock && h2.isRock) {
      return {
        gesture: 'বিপদ',
        confidence: 0.93,
        isTwoHand: true,
        description: 'দুই হাতে সতর্ক সাইন (বিপদ)',
      };
    }

    // 2h-7. Open Palm + Closed Fist -> দুঃখিত (BdSL)
    if (isBdSL && ((h1.isFlat && h2.isClosedFist) || (h2.isFlat && h1.isClosedFist))) {
      return {
        gesture: 'দুঃখিত',
        confidence: 0.93,
        isTwoHand: true,
        description: 'খোলা তালু ও বন্ধ মুষ্টি (দুঃখিত)',
      };
    }

    // 2h-8. Open Palm + Pointing Index -> ওষুধ (BdSL)
    if (isBdSL && ((h1.isFlat && h2.isIndexOnly) || (h2.isFlat && h1.isIndexOnly))) {
      return {
        gesture: 'ওষুধ',
        confidence: 0.93,
        isTwoHand: true,
        description: 'খোলা তালু ও তর্জনী স্পর্শ (ওষুধ)',
      };
    }

    // 2h-9. Open Palm + OK Pinch -> খাওয়া (BdSL)
    if (
      isBdSL &&
      ((h1.isFlat && !h1.isOkPinch && h2.isOkPinch) ||
        (h2.isFlat && !h2.isOkPinch && h1.isOkPinch))
    ) {
      return {
        gesture: 'খাওয়া',
        confidence: 0.93,
        isTwoHand: true,
        description: 'খোলা তালু ও ওকে পিঞ্চ (খাওয়া)',
      };
    }

    // 2h-10. Both Closed Fists -> জুতা (BdSL)
    if (isBdSL && h1.isClosedFist && h2.isClosedFist) {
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

  // 2. 4 fingers straight, thumb tucked (down -> অসুস্থ, horizontal -> ভালো, upright -> মা / THANK YOU)
  if (!thumbExt && indexExt && middleExt && ringExt && pinkyExt) {
    if (isBdSL && palmDownward) {
      return {
        gesture: 'অসুস্থ',
        confidence: 0.93,
        description: '৪ আঙুল নিচের দিকে ঝোলানো (অসুস্থ)',
      };
    }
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

  // 8. L-shape (Thumb + Index extended wide) -> ASL PLEASE only (removed from BdSL to avoid conflict)
  if (!isBdSL && thumbExt && indexExt && !middleExt && !ringExt && !pinkyExt && thumbIndexRatio > 0.65) {
    return {
      gesture: 'PLEASE',
      confidence: 0.92,
      description: 'L-hand open thumb & index (Please)',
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

  // 13. Index Only Extended (down -> লাগবে, horizontal -> তুমি, upright -> ভাই / WHERE)
  // In BdSL, tolerate slightly relaxed thumb since ক্যাপসুল L-shape is disabled
  if ((isBdSL || !thumbExt) && indexExt && !middleExt && !ringExt && !pinkyExt) {
    if (isBdSL && indexDownward) {
      return {
        gesture: 'লাগবে',
        confidence: 0.93,
        description: 'তর্জনী নিচের দিকে নির্দেশ (লাগবে)',
      };
    }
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
 * Requires a gesture to remain consistently active for `holdMs` (default 1350ms)
 * so hand-movement transitions never add accidental tokens, plus a post-capture
 * `transitionCooldownMs` settle window (default 950ms) before starting the next sign.
 */
export class GestureStabilizer {
  constructor(holdMs = 1350, cooldownMs = 2400, transitionCooldownMs = 950) {
    this.holdMs = holdMs;
    this.cooldownMs = cooldownMs;
    this.transitionCooldownMs = transitionCooldownMs;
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

    // Pause capture timer right after any token is added so user can transition hands calmly
    if (this.lastTriggerTime > 0 && now - this.lastTriggerTime < this.transitionCooldownMs) {
      this.currentGesture = gesture;
      this.gestureStartTime = now;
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
