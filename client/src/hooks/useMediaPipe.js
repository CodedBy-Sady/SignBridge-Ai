import { useState, useEffect, useRef } from 'react';
import { classifyLandmarks, GestureStabilizer } from '../services/gestureClassifier';
import { aiService } from '../services/aiService';

/**
 * useMediaPipe: Real-Time Hand Tracking and Dual (BdSL / ASL) Gesture Recognition Hook
 * Connects HTML5 video to Google MediaPipe Hands, renders 3D joint skeleton on canvas,
 * and routes landmarks cleanly to the active language classifier without overlay lockouts.
 */
export const useMediaPipe = ({ videoRef, canvasRef, onGestureDetected, enabled = true, lang = 'asl' } = {}) => {
  const [isReady, setIsReady] = useState(false);
  const [handCount, setHandCount] = useState(0);
  const [activeGesture, setActiveGesture] = useState(null);
  const [confidence, setConfidence] = useState(0);

  const langRef = useRef(lang);
  const onGestureDetectedRef = useRef(onGestureDetected);
  const handsRef = useRef(null);
  const animFrameIdRef = useRef(null);
  const stabilizerRef = useRef(new GestureStabilizer(1350, 2400, 950));
  const isSendingFrameRef = useRef(false);
  const lastAiCheckRef = useRef(0);
  const isAiInFlightRef = useRef(false);
  const backendOnlineRef = useRef(true);
  const lastBackendProbeRef = useRef(0);

  useEffect(() => {
    onGestureDetectedRef.current = onGestureDetected;
  }, [onGestureDetected]);

  // Reset overlay and stabilizer cleanly whenever language mode switches
  useEffect(() => {
    langRef.current = lang;
    stabilizerRef.current.reset();
    setActiveGesture(null);
    setConfidence(0);
    lastAiCheckRef.current = 0;
  }, [lang]);

  useEffect(() => {
    if (!enabled) {
      setIsReady(false);
      setHandCount(0);
      setActiveGesture(null);
      setConfidence(0);
      stabilizerRef.current.reset();
      return;
    }

    let isMounted = true;
    let checkInterval = null;

    const processVideoLoop = async () => {
      if (!isMounted) return;

      const video = videoRef.current;
      const hands = handsRef.current;

      if (video && hands && video.readyState >= 2 && !isSendingFrameRef.current) {
        try {
          isSendingFrameRef.current = true;
          await hands.send({ image: video });
        } catch {
          // Ignore occasional dropped frames
        } finally {
          isSendingFrameRef.current = false;
        }
      }

      if (isMounted) {
        animFrameIdRef.current = requestAnimationFrame(processVideoLoop);
      }
    };

    const handleDetectedPrediction = (gesture, conf) => {
      if (!isMounted) return;

      if (!gesture || gesture === 'UNKNOWN') {
        setActiveGesture((prev) => (prev === null ? prev : null));
        setConfidence((prev) => (prev === 0 ? prev : 0));
        stabilizerRef.current.feed(null);
        return;
      }

      // Always update overlay pill dynamically when gesture changes (never lock on first word)
      setActiveGesture((prev) => (prev === gesture ? prev : gesture));
      setConfidence((prev) => (prev === conf ? prev : conf));

      const confirmed = stabilizerRef.current.feed(gesture);
      if (confirmed && onGestureDetectedRef.current) {
        onGestureDetectedRef.current(confirmed, conf);
      }
    };

    const initMediaPipe = () => {
      if (typeof window === 'undefined' || !window.Hands) {
        return false;
      }

      try {
        const hands = new window.Hands({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });

        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.6,
        });

        hands.onResults((results) => {
          if (!isMounted) return;

          const canvas = canvasRef.current;
          if (!canvas) return;

          const ctx = canvas.getContext('2d');
          ctx.save();
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          const multiHands = results.multiHandLandmarks;
          if (multiHands && multiHands.length > 0) {
            setHandCount(multiHands.length);

            for (const landmarks of multiHands) {
              if (window.drawConnectors && window.HAND_CONNECTIONS) {
                window.drawConnectors(ctx, landmarks, window.HAND_CONNECTIONS, {
                  color: '#0284c7',
                  lineWidth: 3,
                });
              } else {
                drawManualSkeleton(ctx, landmarks, canvas.width, canvas.height);
              }

              if (window.drawLandmarks) {
                window.drawLandmarks(ctx, landmarks, {
                  color: '#10b981',
                  lineWidth: 1,
                  radius: 3.5,
                });
              } else {
                drawManualNodes(ctx, landmarks, canvas.width, canvas.height);
              }
            }

            const currentLang = langRef.current;
            const now = performance.now();

            // Local client classifier for instant zero-lag preview & offline resilience
            const clientPred = classifyLandmarks(multiHands, currentLang);

            // Two-hand combinations (e.g., থাকা, যাওয়া, জুতা) are detected directly across both hands
            if (clientPred?.isTwoHand) {
              handleDetectedPrediction(clientPred.gesture, clientPred.confidence);
            } else {
              // Periodically query backend/Python AI microservice (every 240ms)
              const shouldProbeBackend =
                backendOnlineRef.current || now - lastBackendProbeRef.current > 6000;

              if (!isAiInFlightRef.current && shouldProbeBackend && now - lastAiCheckRef.current > 240) {
                lastAiCheckRef.current = now;
                lastBackendProbeRef.current = now;
                isAiInFlightRef.current = true;

                aiService
                  .classifyCurrentGesture(multiHands[0], currentLang)
                  .then((mlResult) => {
                    if (!isMounted || langRef.current !== currentLang) return;

                    if (mlResult && mlResult.gloss && mlResult.confidence >= 0.55) {
                      backendOnlineRef.current = true;
                      handleDetectedPrediction(mlResult.gloss, mlResult.confidence);
                    } else {
                      if (mlResult === null) {
                        backendOnlineRef.current = false;
                      }
                      if (clientPred) {
                        handleDetectedPrediction(clientPred.gesture, clientPred.confidence);
                      } else {
                        handleDetectedPrediction(null, 0);
                      }
                    }
                  })
                  .catch(() => {
                    backendOnlineRef.current = false;
                  })
                  .finally(() => {
                    isAiInFlightRef.current = false;
                  });
              } else if (!backendOnlineRef.current || clientPred) {
                // Instant live tracking via unified client classifier (respecting currentLang!)
                if (clientPred) {
                  handleDetectedPrediction(clientPred.gesture, clientPred.confidence);
                } else if (!backendOnlineRef.current) {
                  handleDetectedPrediction(null, 0);
                }
              }
            }
          } else {
            // No hands visible: clear overlay pill immediately and reset stabilizer
            setHandCount(0);
            setActiveGesture(null);
            setConfidence(0);
            stabilizerRef.current.reset();
          }

          ctx.restore();
        });

        handsRef.current = hands;
        setIsReady(true);

        animFrameIdRef.current = requestAnimationFrame(processVideoLoop);
        return true;
      } catch (err) {
        console.warn('[useMediaPipe] MediaPipe initialization error:', err);
        return false;
      }
    };

    if (!initMediaPipe()) {
      checkInterval = setInterval(() => {
        if (initMediaPipe()) {
          clearInterval(checkInterval);
        }
      }, 500);
    }

    return () => {
      isMounted = false;
      if (checkInterval) clearInterval(checkInterval);
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
      if (handsRef.current) {
        try {
          handsRef.current.close();
        } catch {}
        handsRef.current = null;
      }
    };
  }, [enabled, videoRef, canvasRef]);

  return {
    isReady,
    handCount,
    activeGesture,
    confidence,
  };
};

function drawManualSkeleton(ctx, landmarks, width, height) {
  const connections = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16],
    [13, 17], [17, 18], [18, 19], [19, 20],
    [0, 17]
  ];

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;

  connections.forEach(([i, j]) => {
    const p1 = landmarks[i];
    const p2 = landmarks[j];
    ctx.beginPath();
    ctx.moveTo(p1.x * width, p1.y * height);
    ctx.lineTo(p2.x * width, p2.y * height);
    ctx.stroke();
  });
}

function drawManualNodes(ctx, landmarks, width, height) {
  landmarks.forEach((p, idx) => {
    ctx.beginPath();
    ctx.arc(p.x * width, p.y * height, idx % 4 === 0 ? 5 : 3, 0, Math.PI * 2);
    ctx.fillStyle = [4, 8, 12, 16, 20].includes(idx) ? '#10b981' : '#38bdf8';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();
  });
}

export default useMediaPipe;
