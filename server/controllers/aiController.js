import { reconstructSentenceFromGlosses } from '../services/geminiService.js';
import { synthesizeNeuralSpeech } from '../services/ttsService.js';

const PYTHON_AI_URL = process.env.PYTHON_AI_URL || 'http://localhost:8000/predict';

/**
 * Geometric heuristic classifier for 21 3D hand coordinates
 * used as zero-crash fallback when Python worker is not active.
 */
function classifyLandmarksGeometricFallback(landmarks, lang = 'asl') {
  if (!landmarks || landmarks.length < 21) {
    return { gesture: 'UNKNOWN', confidence: 0.0 };
  }

  const wrist = landmarks[0];
  const middleMcp = landmarks[9];
  const dist2d = (p1, p2) => Math.hypot(p1.x - p2.x, p1.y - p2.y);
  const palmSize = Math.max(dist2d(wrist, middleMcp), 0.05);

  const isExt = (tipIdx, pipIdx, mcpIdx) =>
    dist2d(landmarks[tipIdx], wrist) > dist2d(landmarks[pipIdx], wrist) * 1.12 &&
    dist2d(landmarks[tipIdx], landmarks[mcpIdx]) > dist2d(landmarks[pipIdx], landmarks[mcpIdx]) * 1.05;

  const indexExt = isExt(8, 6, 5);
  const middleExt = isExt(12, 10, 9);
  const ringExt = isExt(16, 14, 13);
  const pinkyExt = isExt(20, 18, 17);
  const thumbExt =
    dist2d(landmarks[4], landmarks[5]) > dist2d(landmarks[3], landmarks[5]) * 1.15 &&
    dist2d(landmarks[4], landmarks[17]) > dist2d(landmarks[2], landmarks[17]) * 1.08;

  const thumbIndexRatio = dist2d(landmarks[4], landmarks[8]) / palmSize;
  const indexMiddleRatio = dist2d(landmarks[8], landmarks[12]) / palmSize;
  const thumbUpward = landmarks[4].y < wrist.y - palmSize * 0.25;
  const thumbDownward = landmarks[4].y > wrist.y + palmSize * 0.18;
  const palmHorizontal = Math.abs(landmarks[12].x - wrist.x) > Math.abs(landmarks[12].y - wrist.y) * 1.18;
  const palmDownward =
    landmarks[12].y > wrist.y + palmSize * 0.45 &&
    Math.abs(landmarks[12].y - wrist.y) > Math.abs(landmarks[12].x - wrist.x) * 1.15;
  const indexHorizontal = Math.abs(landmarks[8].x - landmarks[5].x) > Math.abs(landmarks[8].y - landmarks[5].y) * 1.18;
  const indexDownward =
    landmarks[8].y > landmarks[5].y + palmSize * 0.22 &&
    Math.abs(landmarks[8].y - landmarks[5].y) > Math.abs(landmarks[8].x - landmarks[5].x) * 1.15;

  const isBdSL = ['bdsl', 'bn', 'bangla'].includes((lang || 'asl').toLowerCase());

  if (thumbExt && indexExt && middleExt && ringExt && pinkyExt) {
    return { gesture: isBdSL ? 'বাবা' : 'HELLO', confidence: 0.95 };
  }
  if (!thumbExt && indexExt && middleExt && ringExt && pinkyExt) {
    if (isBdSL && palmDownward) {
      return { gesture: 'অসুস্থ', confidence: 0.93 };
    }
    if (isBdSL && palmHorizontal) {
      return { gesture: 'ভালো', confidence: 0.93 };
    }
    return { gesture: isBdSL ? 'মা' : 'THANK YOU', confidence: 0.94 };
  }
  if (thumbIndexRatio < 0.36 && middleExt && ringExt && pinkyExt) {
    return { gesture: isBdSL ? 'আম' : 'OK', confidence: 0.94 };
  }
  if (thumbExt && indexExt && !middleExt && !ringExt && pinkyExt) {
    return { gesture: isBdSL ? 'চিকিৎসা' : 'I LOVE YOU', confidence: 0.96 };
  }
  if (!thumbExt && indexExt && !middleExt && !ringExt && pinkyExt && isBdSL) {
    return { gesture: 'কেমন', confidence: 0.93 };
  }
  if (thumbExt && !indexExt && !middleExt && !ringExt && pinkyExt) {
    return { gesture: isBdSL ? 'চা' : 'DOCTOR', confidence: 0.94 };
  }
  if (!thumbExt && indexExt && middleExt && ringExt && !pinkyExt) {
    return { gesture: isBdSL ? 'ব্যান্ডেজ' : 'WATER', confidence: 0.93 };
  }
  if (thumbExt && indexExt && middleExt && !ringExt && !pinkyExt && thumbIndexRatio >= 0.45 && isBdSL) {
    return { gesture: 'আমি', confidence: 0.93 };
  }
  if (!isBdSL && thumbExt && indexExt && !middleExt && !ringExt && !pinkyExt && thumbIndexRatio > 0.65) {
    return { gesture: 'PLEASE', confidence: 0.92 };
  }
  if (!thumbExt && indexExt && middleExt && !ringExt && !pinkyExt && indexMiddleRatio > 0.28) {
    if (isBdSL && palmHorizontal) {
      return { gesture: 'কোথায়', confidence: 0.92 };
    }
    return { gesture: isBdSL ? 'বোন' : 'PEACE', confidence: 0.93 };
  }
  if (indexExt && middleExt && !ringExt && !pinkyExt && thumbIndexRatio < 0.42) {
    return { gesture: isBdSL ? 'বাত' : 'NO', confidence: 0.90 };
  }
  if (thumbExt && !indexExt && !middleExt && !ringExt && !pinkyExt) {
    if (thumbUpward) {
      return { gesture: isBdSL ? 'ডাক্তার' : 'HELP', confidence: 0.94 };
    }
    if (isBdSL && thumbDownward) {
      return { gesture: 'ক্ষুধা', confidence: 0.93 };
    }
  }
  if (!thumbExt && !indexExt && !middleExt && !ringExt && pinkyExt) {
    return { gesture: isBdSL ? 'বিস্কুট' : 'RESTROOM', confidence: 0.91 };
  }
  if ((isBdSL || !thumbExt) && indexExt && !middleExt && !ringExt && !pinkyExt) {
    if (isBdSL && indexDownward) {
      return { gesture: 'লাগবে', confidence: 0.93 };
    }
    if (isBdSL && indexHorizontal) {
      return { gesture: 'তুমি', confidence: 0.93 };
    }
    return { gesture: isBdSL ? 'ভাই' : 'WHERE', confidence: 0.92 };
  }
  if (!thumbExt && !indexExt && !middleExt && !ringExt && !pinkyExt) {
    return { gesture: isBdSL ? 'দুর্বল' : 'YES', confidence: 0.91 };
  }

  return { gesture: 'UNKNOWN', confidence: 0.0 };
}

export const reconstructSignSentence = async (req, res, next) => {
  try {
    const { glosses, history = [], lang = 'asl' } = req.body;

    if (!glosses) {
      return res.status(400).json({
        success: false,
        message: 'glosses array or string is required.'
      });
    }

    const result = await reconstructSentenceFromGlosses(glosses, history, lang);

    return res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const classifyLandmarksStub = async (req, res, next) => {
  try {
    const { landmarks, lang = 'asl' } = req.body;

    if (!landmarks || !Array.isArray(landmarks)) {
      return res.status(400).json({
        success: false,
        message: 'landmarks array required (21 3D hand coordinates).'
      });
    }

    // 1. Try forwarding to Python ML microservice if active
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const pyResponse = await fetch(`${PYTHON_AI_URL}?lang=${encodeURIComponent(lang)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ landmarks, lang }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (pyResponse.ok) {
        const pyData = await pyResponse.json();
        return res.json({
          success: true,
          data: {
            detected_sign: pyData.gesture,
            confidence: pyData.confidence,
            lang: pyData.lang || lang,
            alternatives: pyData.alternatives || [],
            source: 'python-fastapi-service',
            processed_at: new Date().toISOString()
          }
        });
      }
    } catch (pyErr) {
      // Python service offline or timed out; fall back gracefully
    }

    // 2. High-performance geometric fallback
    const result = classifyLandmarksGeometricFallback(landmarks, lang);

    return res.json({
      success: true,
      data: {
        detected_sign: result.gesture,
        confidence: result.confidence,
        lang,
        source: 'geometric-classifier-fallback',
        processed_at: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
};

export const synthesizeSpeech = async (req, res, next) => {
  try {
    const { text, lang = 'auto' } = req.body;

    if (!text || !String(text).trim()) {
      return res.status(400).json({
        success: false,
        message: 'text is required for speech synthesis.'
      });
    }

    const { buffer, voice, lang: resolvedLang } = await synthesizeNeuralSpeech(text, lang);

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': buffer.length,
      'X-TTS-Voice': voice,
      'X-TTS-Lang': resolvedLang,
      'Cache-Control': 'public, max-age=3600'
    });
    return res.send(buffer);
  } catch (error) {
    console.warn('[TTS Fallback Notice] Neural TTS unavailable:', error.message);
    return res.status(503).json({
      success: false,
      message: 'Neural TTS temporarily unavailable; client fallback recommended.'
    });
  }
};
