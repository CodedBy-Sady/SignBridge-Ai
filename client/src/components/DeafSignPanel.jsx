import React, { useState, useEffect, useRef } from 'react';
import {
  Camera,
  CameraOff,
  Sparkles,
  Volume2,
  Send,
  CheckCircle,
  Hand,
  Plus,
  Trash2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useWebcam } from '../hooks/useWebcam';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { useMediaPipe } from '../hooks/useMediaPipe';
import { SIGN_DICTIONARY, aiService } from '../services/aiService';
import { useAccessibility } from '../context/AccessibilityContext';
import { useLanguage } from '../context/LanguageContext';

export const DeafSignPanel = ({ onSendMessage, sessionHistory = [] }) => {
  const { videoRef, isActive, isSimulated, error: camError, statusText, setStatusText, toggleCamera } = useWebcam();
  const { speak, isSpeaking } = useTextToSpeech();
  const { triggerVisualAlert } = useAccessibility();
  const { t } = useLanguage();

  const [capturedTokens, setCapturedTokens] = useState([]);
  const [reconstructedSentence, setReconstructedSentence] = useState('');
  const [isReconstructing, setIsReconstructing] = useState(false);
  const [confidenceScore, setConfidenceScore] = useState(0.95);
  const [showDictionary, setShowDictionary] = useState(false);

  const canvasRef = useRef(null);

  const { activeGesture } = useMediaPipe({
    videoRef,
    canvasRef,
    enabled: isActive,
    onGestureDetected: (gesture, confidence) => {
      setStatusText(`Recognized Gesture: ${gesture} (${Math.round(confidence * 100)}%)`);
      handleAddToken(gesture);
    },
  });

  // Animated landmark skeleton fallback overlay when camera runs in simulation fallback
  useEffect(() => {
    if (!isActive || !isSimulated) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let angle = 0;

    const renderSimulationLandmarks = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2 + Math.sin(angle) * 15;
      const cy = canvas.height / 2 + Math.cos(angle * 0.7) * 10;

      ctx.fillStyle = '#5EEAD4';
      ctx.strokeStyle = '#818CF8';
      ctx.lineWidth = 2;

      const fingers = [
        { angle: -0.8, length: 70 },
        { angle: -0.4, length: 90 },
        { angle: 0.0, length: 100 },
        { angle: 0.4, length: 85 },
        { angle: 0.8, length: 65 },
      ];

      fingers.forEach((finger) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        for (let j = 1; j <= 3; j++) {
          const segDist = (finger.length / 3) * j;
          ctx.lineTo(cx + Math.sin(finger.angle) * segDist, cy - Math.cos(finger.angle) * segDist);
        }
        ctx.stroke();

        for (let j = 1; j <= 3; j++) {
          const segDist = (finger.length / 3) * j;
          const jointX = cx + Math.sin(finger.angle) * segDist;
          const jointY = cy - Math.cos(finger.angle) * segDist;
          ctx.beginPath();
          ctx.arc(jointX, jointY, 4, 0, Math.PI * 2);
          ctx.fillStyle = j === 3 ? '#5EEAD4' : '#818CF8';
          ctx.fill();
          ctx.stroke();
        }
      });

      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#C084FC';
      ctx.fill();
      ctx.stroke();

      angle += 0.03;
      animationFrameId = requestAnimationFrame(renderSimulationLandmarks);
    };

    renderSimulationLandmarks();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isActive, isSimulated]);

  const handleAddToken = (glossId) => {
    setCapturedTokens((prev) => {
      if (prev.length > 0 && prev[prev.length - 1] === glossId) return prev;
      return [...prev, glossId];
    });
    setStatusText(`Added Sign Token: ${glossId}`);
  };

  const handleRemoveToken = (indexToRemove) => {
    setCapturedTokens((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleClearTokens = () => {
    setCapturedTokens([]);
    setReconstructedSentence('');
    setStatusText('Tokens cleared');
  };

  const handleReconstruct = async () => {
    if (capturedTokens.length === 0) return;
    setIsReconstructing(true);
    setStatusText('Reconstructing natural sentence via Gemini AI...');

    try {
      const result = await aiService.reconstructSentence(capturedTokens, sessionHistory);
      setReconstructedSentence(result.sentence);
      setConfidenceScore(result.confidence || 0.95);
      setStatusText('Natural sentence synthesized');
    } catch (err) {
      console.error(err);
      setStatusText('Reconstruction failed');
    } finally {
      setIsReconstructing(false);
    }
  };

  const handleVocalizeTTS = () => {
    if (!reconstructedSentence) return;
    speak(reconstructedSentence);
  };

  const handleCommitTurn = () => {
    if (!reconstructedSentence) return;

    onSendMessage({
      sender_role: 'deaf_user',
      input_type: 'sign_ai',
      raw_content: capturedTokens.join(' '),
      final_content: reconstructedSentence,
      confidence_score: confidenceScore,
    });

    speak(reconstructedSentence);
    triggerVisualAlert();

    setCapturedTokens([]);
    setReconstructedSentence('');
    setStatusText('Message sent. Ready for next gesture.');
  };

  const isRequestingCam = statusText === 'Requesting camera access...';

  return (
    <section
      aria-label={t.live.signerPanelTitle}
      className="flex flex-col h-full sb-surface rounded-[24px] overflow-hidden sb-card-shadow"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between px-5 py-4 bg-[#070816]/80 text-white border-b border-white/10 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 rounded-xl bg-[#818CF8]/20 border border-[#818CF8]/40 text-[#818CF8] shrink-0">
            <Hand className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-base font-extrabold tracking-tight text-white truncate">
              {t.live.signerPanelTitle}
            </h2>
            <p className="text-[11px] text-[#B4B9DC] truncate">{t.live.signerPanelSub}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleCamera}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all shrink-0 ${
            isActive
              ? 'bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200'
              : 'sb-accent-btn'
          }`}
          aria-label={isActive ? t.live.stopCam : t.live.startCam}
        >
          {isRequestingCam ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : isActive ? (
            <CameraOff className="w-4 h-4" />
          ) : (
            <Camera className="w-4 h-4" />
          )}
          <span>{isActive ? t.live.stopCam : t.live.startCam}</span>
        </button>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col gap-4 overflow-y-auto">
        {/* Honest capability badge for BdSL */}
        <div className="px-3.5 py-2 rounded-xl bg-[#070816] border border-white/10 flex items-center justify-between gap-2 text-[11px] text-[#B4B9DC]">
          <span>{t.live.bdslComingSoon}</span>
          <span className="px-2 py-0.5 rounded-full bg-[#818CF8]/15 border border-[#818CF8]/35 text-[#818CF8] font-bold shrink-0">
            {t.footer.comingSoon}
          </span>
        </div>

        {/* Camera Permission / Error State */}
        {camError && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/35 text-amber-200 text-xs flex items-start gap-2" role="status">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
            <span>{t.live.camPermDenied}</span>
          </div>
        )}

        {/* Video / Landmark Viewport */}
        <div className="relative w-full aspect-video sm:aspect-[16/10] bg-[#070816] rounded-2xl overflow-hidden border border-white/15 flex items-center justify-center">
          <div className="absolute top-3 left-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#070816]/85 backdrop-blur-md text-[11px] font-semibold text-white border border-white/15">
            <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-[#5EEAD4] animate-pulse' : 'bg-[#B4B9DC]/40'}`} />
            <span>{isRequestingCam ? t.live.camLoading : statusText}</span>
          </div>

          {activeGesture && (
            <div className="absolute top-3 right-3 z-20 px-3 py-1 rounded-xl bg-[#818CF8] text-[#070816] font-mono font-extrabold text-xs">
              {activeGesture}
            </div>
          )}

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover transform -scale-x-100 ${isActive && !isSimulated ? 'block' : 'hidden'}`}
          />

          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            className={`absolute inset-0 w-full h-full pointer-events-none z-10 ${isActive ? 'block' : 'hidden'}`}
          />

          {!isActive && (
            <div className="text-center p-6 space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#0E1030] border border-white/15 flex items-center justify-center text-[#5EEAD4]">
                <Camera className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-white">{t.live.camStandby}</p>
                <p className="text-xs text-[#B4B9DC] max-w-xs mx-auto">{t.live.camStandbyDesc}</p>
              </div>
              <button
                type="button"
                onClick={toggleCamera}
                className="px-4 py-2 rounded-xl sb-accent-btn font-extrabold text-xs transition-all"
              >
                {t.live.startCam}
              </button>
            </div>
          )}

          {isSimulated && isActive && (
            <div className="absolute bottom-3 left-3 right-3 z-20 p-2.5 rounded-xl bg-[#0E1030]/90 backdrop-blur-md border border-[#818CF8]/40 text-[#B4B9DC] text-xs flex items-center justify-between">
              <span>Simulation fallback: Landmark preview active</span>
              <span className="font-bold text-[10px] uppercase bg-[#818CF8]/25 text-[#818CF8] px-2 py-0.5 rounded">Fallback</span>
            </div>
          )}
        </div>

        {/* Quick Sign Vocabulary Trigger Bar */}
        <div className="bg-[#070816] p-3.5 rounded-2xl border border-white/10 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>{t.live.clickTokens}</span>
              <span className="text-[11px] font-normal text-[#B4B9DC]">{t.live.tapInsert}</span>
            </span>
            <button
              type="button"
              onClick={() => setShowDictionary(!showDictionary)}
              className="text-xs font-semibold text-[#5EEAD4] hover:underline"
            >
              {showDictionary ? t.live.hideVocab : t.live.viewVocab}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['HELLO', 'HELP', 'DOCTOR', 'WHERE', 'RESTROOM', 'THANK YOU', 'PLEASE', 'YES', 'NO'].map((sign) => (
              <button
                key={sign}
                type="button"
                onClick={() => handleAddToken(sign)}
                className="px-2.5 py-1 rounded-xl bg-[#0E1030] border border-white/15 hover:border-[#5EEAD4]/60 text-white text-xs font-bold transition-all flex items-center gap-1 active:scale-95"
              >
                <Plus className="w-3 h-3 text-[#5EEAD4]" />
                <span>{sign}</span>
              </button>
            ))}
          </div>

          {showDictionary && (
            <div className="pt-2 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto">
              {SIGN_DICTIONARY.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleAddToken(item.id)}
                  className="p-2 text-left rounded-xl bg-[#0E1030] border border-white/10 hover:border-[#5EEAD4]/50 text-xs transition-colors"
                >
                  <p className="font-bold text-white">{item.id}</p>
                  <p className="text-[10px] text-[#B4B9DC] truncate">{item.description}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Captured Sign Tokens */}
        <div className="bg-[#070816] p-3.5 rounded-2xl border border-white/10 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>{t.live.capturedSigns}</span>
              <span className="px-2 py-0.5 rounded-full bg-[#0E1030] border border-white/15 text-[#5EEAD4] text-[10px] font-bold">
                {capturedTokens.length}
              </span>
            </span>
            {capturedTokens.length > 0 && (
              <button
                type="button"
                onClick={handleClearTokens}
                className="text-[11px] font-semibold text-rose-400 hover:underline flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                {t.live.clear}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 min-h-[44px] p-2 bg-[#0E1030] rounded-xl border border-white/10">
            {capturedTokens.length === 0 ? (
              <span className="text-xs text-[#B4B9DC]/70 italic">{t.live.noTokens}</span>
            ) : (
              capturedTokens.map((token, idx) => (
                <span
                  key={`${token}-${idx}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#818CF8]/20 text-white font-mono-token font-bold text-xs border border-[#818CF8]/40"
                >
                  <span>{token}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveToken(idx)}
                    className="hover:text-rose-400 text-sm font-black ml-0.5"
                    aria-label={`Remove token ${token}`}
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={handleReconstruct}
            disabled={capturedTokens.length === 0 || isReconstructing}
            className="w-full py-2.5 px-3 rounded-xl bg-[#0E1030] hover:bg-[#141740] border border-[#818CF8]/45 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-40"
          >
            {isReconstructing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5EEAD4]" />
                <span>{t.live.reconstructingBtn}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[#5EEAD4]" />
                <span>{t.live.reconstructBtn}</span>
              </>
            )}
          </button>
        </div>

        {/* Reconstructed Sentence + Speak Button */}
        <div className="p-4 rounded-2xl bg-[#070816] border border-[#5EEAD4]/35 space-y-3">
          <div className="flex items-center justify-between text-xs text-white font-bold">
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-[#5EEAD4]" />
              {t.live.sentenceLabel}
            </span>
            <span className="text-[11px] font-mono text-[#5EEAD4] bg-[#0E1030] border border-[#5EEAD4]/30 px-2.5 py-0.5 rounded-full">
              {t.live.confidence}: {Math.round(confidenceScore * 100)}%
            </span>
          </div>

          <div className="min-h-[48px] flex items-center">
            {reconstructedSentence ? (
              <p className="font-display text-base sm:text-lg font-extrabold text-white leading-snug">
                “{reconstructedSentence}”
              </p>
            ) : (
              <p className="text-xs text-[#B4B9DC]/70 italic">{t.live.sentencePlaceholder}</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleVocalizeTTS}
              disabled={!reconstructedSentence || isSpeaking}
              className={`flex-1 py-2.5 px-3 rounded-xl border font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                isSpeaking
                  ? 'bg-[#5EEAD4]/20 border-[#5EEAD4] text-[#5EEAD4]'
                  : 'bg-[#0E1030] hover:bg-[#141740] border-white/20 text-white'
              } disabled:opacity-40`}
            >
              <Volume2 className="w-4 h-4 text-[#5EEAD4]" />
              <span>{isSpeaking ? t.live.speakingBtn : t.live.speakBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleCommitTurn}
              disabled={!reconstructedSentence}
              className="py-2.5 px-5 rounded-xl sb-accent-btn font-extrabold text-xs transition-all flex items-center justify-center gap-1.5 disabled:opacity-40"
            >
              <span>{t.live.sendTurn}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DeafSignPanel;
