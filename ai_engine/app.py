"""
SignBridge AI: Python FastAPI Dual Landmark Inference Microservice
Engines:
  1. 36-Class ASL Gesture Model (A-Z + 10 Core Signs)
  2. 60-Class BdSLW60 Bangla Sign Model (Family, Food, Daily, Household, Medical)
Port: 8000
Endpoints:
  GET  /health        - Health, Models Status & Classes Info
  GET  /classes       - ASL supported classes
  GET  /bdsl/classes  - Full list and metadata of all 60 BdSL classes
  POST /predict       - Real-time gesture prediction (supports lang="asl" or lang="bdsl")
"""

import os
import sys
import json
import joblib
import numpy as np
from typing import Any, List, Dict, Union, Optional
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# ASL Model Paths
ASL_MODEL_FILE = os.path.join(BASE_DIR, "sign_model.pkl")
ASL_ENCODER_FILE = os.path.join(BASE_DIR, "label_encoder.pkl")
GISLR_MODEL_PATH = os.path.join(BASE_DIR, "models", "gislr", "model.tflite")

# BdSL 60 Model Paths
BDSL_MODEL_FILE = os.path.join(BASE_DIR, "bdsl60_model.pkl")
BDSL_ENCODER_FILE = os.path.join(BASE_DIR, "bdsl60_encoder.pkl")
BDSL_METADATA_FILE = os.path.join(BASE_DIR, "bdsl60_metadata.json")

# State holders
asl_state = {
    "model": None,
    "classes": [],
    "is_loaded": False,
    "class_count": 0
}

bdsl_state = {
    "model": None,
    "classes": [],
    "metadata": {},
    "is_loaded": False,
    "class_count": 0
}

def load_models():
    """Loads both ASL (36 classes) and BdSL (60 classes) models."""
    # 1. Load ASL Model
    if os.path.exists(ASL_MODEL_FILE) and os.path.exists(ASL_ENCODER_FILE):
        try:
            asl_state["model"] = joblib.load(ASL_MODEL_FILE)
            asl_state["classes"] = list(joblib.load(ASL_ENCODER_FILE))
            asl_state["class_count"] = len(asl_state["classes"])
            asl_state["is_loaded"] = True
            print(f"🚀 [AI Engine] Loaded ASL 36-Class Model ({asl_state['class_count']} classes)")
        except Exception as e:
            print(f"[AI Engine Error] Failed to load ASL model: {e}", file=sys.stderr)

    # 2. Load BdSL 60 Model
    if os.path.exists(BDSL_MODEL_FILE) and os.path.exists(BDSL_ENCODER_FILE):
        try:
            bdsl_state["model"] = joblib.load(BDSL_MODEL_FILE)
            bdsl_state["classes"] = list(joblib.load(BDSL_ENCODER_FILE))
            bdsl_state["class_count"] = len(bdsl_state["classes"])
            if os.path.exists(BDSL_METADATA_FILE):
                with open(BDSL_METADATA_FILE, "r", encoding="utf-8") as f:
                    bdsl_state["metadata"] = json.load(f)
            bdsl_state["is_loaded"] = True
            print(f"🇧🇩 [AI Engine] Loaded BdSL 60-Class Model ({bdsl_state['class_count']} words)")
        except Exception as e:
            print(f"[AI Engine Error] Failed to load BdSL model: {e}", file=sys.stderr)

@asynccontextmanager
async def lifespan(app: FastAPI):
    load_models()
    yield
    asl_state.clear()
    bdsl_state.clear()

app = FastAPI(
    title="SignBridge AI - Dual ASL & BdSL Gesture Inference Service",
    description="Real-time recognition for 36-Class ASL and 60-Class Bangla Sign Language (BdSLW60)",
    version="2.5.0",
    lifespan=lifespan
)

# Enable CORS for React frontend (Vite) and Node backend (Express)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictRequest(BaseModel):
    landmarks: Union[List[Dict[str, float]], List[List[Dict[str, float]]], List[float], List[Any]]
    lang: Optional[str] = "asl"  # "asl" or "bdsl"

def normalize_landmarks(raw_landmarks: Any):
    """Parses 21 (x, y, z) MediaPipe hand landmarks, centers at wrist, aligns handedness, and unit-scales."""
    if not raw_landmarks:
        raise ValueError("Landmarks payload is empty.")

    if isinstance(raw_landmarks, list) and len(raw_landmarks) > 0 and isinstance(raw_landmarks[0], list):
        hand = raw_landmarks[0]
    else:
        hand = raw_landmarks

    if isinstance(hand, list) and len(hand) >= 21 and isinstance(hand[0], dict):
        points = [
            [
                float(pt.get("x", 0.0)),
                float(pt.get("y", 0.0)),
                float(pt.get("z", 0.0))
            ]
            for pt in hand[:21]
        ]
        pts_arr = np.array(points, dtype=np.float32)
    elif isinstance(hand, list) and len(hand) == 63 and isinstance(hand[0], (int, float)):
        pts_arr = np.array(hand, dtype=np.float32).reshape(21, 3)
    else:
        raise ValueError(f"Expected at least 21 3D landmark points, got {len(hand)} items.")

    # Preserve raw centered points for y-axis checks (like thumbs-up) before scaling
    raw_centered = pts_arr - pts_arr[0]
    centered = raw_centered.copy()

    # Canonicalize handedness horizontally (index MCP 5 vs pinky MCP 17)
    if centered[17][0] < centered[5][0]:
        centered[:, 0] = -centered[:, 0]

    max_dist = float(np.max(np.linalg.norm(centered, axis=1)))
    if max_dist > 1e-6:
        centered = centered / max_dist

    return centered.flatten().reshape(1, -1), raw_centered


def classify_geometric(raw_centered: np.ndarray, is_bdsl: bool) -> Optional[Dict[str, Any]]:
    """
    Scale-invariant & orientation-robust geometric classifier for real webcam hands.
    Matches the exact same conversational gesture map as client/server JS classifiers.
    """
    pts = raw_centered
    palm_size = float(np.linalg.norm(pts[9][:2] - pts[0][:2]))
    if palm_size < 1e-5:
        palm_size = float(np.max(np.linalg.norm(pts[:, :2], axis=1))) or 1.0

    def dist2d(i: int, j: int) -> float:
        return float(np.linalg.norm(pts[i][:2] - pts[j][:2]))

    def is_ext(tip: int, pip: int, mcp: int) -> bool:
        return dist2d(tip, 0) > dist2d(pip, 0) * 1.12 and dist2d(tip, mcp) > dist2d(pip, mcp) * 1.05

    index_ext = is_ext(8, 6, 5)
    middle_ext = is_ext(12, 10, 9)
    ring_ext = is_ext(16, 14, 13)
    pinky_ext = is_ext(20, 18, 17)

    # Thumb extended if tip is clearly further from index MCP & pinky MCP than thumb IP
    thumb_ext = (
        dist2d(4, 5) > dist2d(3, 5) * 1.15
        and dist2d(4, 17) > dist2d(2, 17) * 1.08
    )

    thumb_index_ratio = dist2d(4, 8) / palm_size
    index_middle_ratio = dist2d(8, 12) / palm_size
    thumb_upward = pts[4][1] < pts[0][1] - palm_size * 0.25
    thumb_downward = pts[4][1] > pts[0][1] + palm_size * 0.18
    palm_horizontal = abs(pts[12][0]) > abs(pts[12][1]) * 1.18
    palm_downward = pts[12][1] > palm_size * 0.45 and abs(pts[12][1]) > abs(pts[12][0]) * 1.15
    index_horizontal = abs(pts[8][0] - pts[5][0]) > abs(pts[8][1] - pts[5][1]) * 1.18
    index_downward = (pts[8][1] - pts[5][1]) > palm_size * 0.22 and abs(pts[8][1] - pts[5][1]) > abs(pts[8][0] - pts[5][0]) * 1.15

    # 1. All 5 fingers open
    if thumb_ext and index_ext and middle_ext and ring_ext and pinky_ext:
        return {"gesture": "বাবা" if is_bdsl else "HELLO", "confidence": 0.95}

    # 2. 4 fingers straight, thumb tucked (down -> অসুস্থ, horizontal -> ভালো, upright -> মা / THANK YOU)
    if not thumb_ext and index_ext and middle_ext and ring_ext and pinky_ext:
        if is_bdsl and palm_downward:
            return {"gesture": "অসুস্থ", "confidence": 0.93}
        if is_bdsl and palm_horizontal:
            return {"gesture": "ভালো", "confidence": 0.93}
        return {"gesture": "মা" if is_bdsl else "THANK YOU", "confidence": 0.94}

    # 3. OK / Pinch (Thumb + Index circle, middle/ring/pinky extended)
    if thumb_index_ratio < 0.36 and middle_ext and ring_ext and pinky_ext:
        return {"gesture": "আম" if is_bdsl else "OK", "confidence": 0.94}

    # 4. Thumb + Index + Pinky (I Love You handshape)
    if thumb_ext and index_ext and not middle_ext and not ring_ext and pinky_ext:
        return {"gesture": "চিকিৎসা" if is_bdsl else "I LOVE YOU", "confidence": 0.96}

    # 4b. Rock-on / Horns (Index + Pinky up, thumb tucked) -> কেমন
    if is_bdsl and not thumb_ext and index_ext and not middle_ext and not ring_ext and pinky_ext:
        return {"gesture": "কেমন", "confidence": 0.93}

    # 5. Shaka / Hang Loose (Thumb + Pinky extended)
    if thumb_ext and not index_ext and not middle_ext and not ring_ext and pinky_ext:
        return {"gesture": "চা" if is_bdsl else "DOCTOR", "confidence": 0.94}

    # 6. 3-Finger W-shape (Index + Middle + Ring extended)
    if not thumb_ext and index_ext and middle_ext and ring_ext and not pinky_ext:
        return {"gesture": "ব্যান্ডেজ" if is_bdsl else "WATER", "confidence": 0.93}

    # 7. 3-Finger Gun / Spread (Thumb + Index + Middle wide) -> আমি
    if is_bdsl and thumb_ext and index_ext and middle_ext and not ring_ext and not pinky_ext and thumb_index_ratio >= 0.45:
        return {"gesture": "আমি", "confidence": 0.93}

    # 8. L-shape (Thumb + Index extended wide) -> ASL PLEASE only
    if not is_bdsl and thumb_ext and index_ext and not middle_ext and not ring_ext and not pinky_ext and thumb_index_ratio > 0.65:
        return {"gesture": "PLEASE", "confidence": 0.92}

    # 9. Peace / V-sign (horizontal -> কোথায়, upright -> বোন / PEACE)
    if not thumb_ext and index_ext and middle_ext and not ring_ext and not pinky_ext and index_middle_ratio > 0.28:
        if is_bdsl and palm_horizontal:
            return {"gesture": "কোথায়", "confidence": 0.92}
        return {"gesture": "বোন" if is_bdsl else "PEACE", "confidence": 0.93}

    # 10. No / Index + Middle pinched with Thumb
    if index_ext and middle_ext and not ring_ext and not pinky_ext and thumb_index_ratio < 0.42:
        return {"gesture": "বাত" if is_bdsl else "NO", "confidence": 0.90}

    # 11. Thumbs Up / Thumbs Down (Thumb only extended)
    if thumb_ext and not index_ext and not middle_ext and not ring_ext and not pinky_ext:
        if thumb_upward:
            return {"gesture": "ডাক্তার" if is_bdsl else "HELP", "confidence": 0.94}
        if is_bdsl and thumb_downward:
            return {"gesture": "ক্ষুধা", "confidence": 0.93}

    # 12. Pinky Only Extended
    if not thumb_ext and not index_ext and not middle_ext and not ring_ext and pinky_ext:
        return {"gesture": "বিস্কুট" if is_bdsl else "RESTROOM", "confidence": 0.91}

    # 13. Index Only Extended (down -> লাগবে, horizontal -> তুমি, upright -> ভাই / WHERE)
    if (is_bdsl or not thumb_ext) and index_ext and not middle_ext and not ring_ext and not pinky_ext:
        if is_bdsl and index_downward:
            return {"gesture": "লাগবে", "confidence": 0.93}
        if is_bdsl and index_horizontal:
            return {"gesture": "তুমি", "confidence": 0.93}
        return {"gesture": "ভাই" if is_bdsl else "WHERE", "confidence": 0.92}

    # 14. Closed Fist (All 5 fingers curled)
    if not thumb_ext and not index_ext and not middle_ext and not ring_ext and not pinky_ext:
        return {"gesture": "দুর্বল" if is_bdsl else "YES", "confidence": 0.91}

    return None

@app.get("/")
@app.get("/health")
def health_check():
    return {
        "status": "online",
        "service": "SignBridge AI Dual ASL & BdSL Inference Microservice",
        "asl": {
            "loaded": asl_state["is_loaded"],
            "classes": asl_state["class_count"]
        },
        "bdsl": {
            "loaded": bdsl_state["is_loaded"],
            "classes": bdsl_state["class_count"],
            "dataset": "BdSLW60 (arXiv:2402.08635)"
        },
        "gislr_ready": os.path.exists(GISLR_MODEL_PATH)
    }

@app.get("/classes")
def get_asl_classes():
    return {
        "count": asl_state["class_count"],
        "classes": asl_state["classes"]
    }

@app.get("/bdsl/classes")
def get_bdsl_classes():
    return {
        "count": bdsl_state["class_count"],
        "classes": bdsl_state["classes"],
        "metadata": bdsl_state.get("metadata", {})
    }

@app.post("/predict")
def predict_gesture(payload: PredictRequest, lang: Optional[str] = Query(None)):
    """
    Predicts signs across ASL (36 classes) or BdSL (60 classes)
    based on requested language parameter.
    """
    # Check language target: "bdsl" / "bn" / "bangla" vs "asl" / "en"
    req_lang = lang if isinstance(lang, str) else getattr(payload, "lang", "asl")
    target_lang = (req_lang or "asl").lower()
    is_bdsl = target_lang in ["bdsl", "bn", "bangla"]

    if is_bdsl:
        if not bdsl_state["is_loaded"] or bdsl_state["model"] is None:
            load_models()
            if not bdsl_state["is_loaded"]:
                raise HTTPException(status_code=503, detail="BdSL 60-Class model is not loaded. Run train_bdsl60.py first.")
        active_model = bdsl_state["model"]
        active_classes = bdsl_state["classes"]
        engine_tag = "signbridge-bdsl-60-rf"
    else:
        if not asl_state["is_loaded"] or asl_state["model"] is None:
            load_models()
            if not asl_state["is_loaded"]:
                raise HTTPException(status_code=503, detail="ASL 36-Class model is not loaded.")
        active_model = asl_state["model"]
        active_classes = asl_state["classes"]
        engine_tag = "signbridge-asl-36-rf"

    try:
        features, raw_centered = normalize_landmarks(payload.landmarks)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))

    probs = active_model.predict_proba(features)[0]
    top_idx = int(np.argmax(probs))
    rf_gesture = str(active_classes[top_idx])
    rf_confidence = float(probs[top_idx])

    # Top 3 alternatives from trained RF model
    top_3_indices = np.argsort(probs)[-3:][::-1]
    alternatives = [
        {"gesture": str(active_classes[idx]), "confidence": round(float(probs[idx]), 4)}
        for idx in top_3_indices
    ]

    # Hybrid geometric verification for real-world webcam hands:
    # Prioritize scale-invariant geometry for the 13 core conversational poses so
    # webcam predictions never get overridden by synthetic coordinate overfitting.
    geo = classify_geometric(raw_centered, is_bdsl)
    if geo is not None:
        predicted_gesture = geo["gesture"]
        confidence = max(rf_confidence, geo["confidence"]) if rf_gesture == geo["gesture"] else geo["confidence"]
        if rf_gesture != geo["gesture"]:
            engine_tag = f"{engine_tag}-hybrid"
    else:
        predicted_gesture = rf_gesture
        confidence = rf_confidence

    return {
        "gesture": predicted_gesture,
        "confidence": round(confidence, 4),
        "status": "success",
        "lang": "bdsl" if is_bdsl else "asl",
        "engine": engine_tag,
        "alternatives": alternatives
    }

if __name__ == "__main__":
    import uvicorn
    print("==================================================")
    print("🧠 Starting SignBridge AI Dual Inference Microservice")
    print("🚀 URL: http://localhost:8000")
    print("📖 Docs: http://localhost:8000/docs")
    print("==================================================")
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=False)
