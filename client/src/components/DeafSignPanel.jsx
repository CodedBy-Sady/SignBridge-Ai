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
  Maximize2,
  Minimize2,
  Bookmark,
} from 'lucide-react';
import { useWebcam } from '../hooks/useWebcam';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { useMediaPipe } from '../hooks/useMediaPipe';
import { SIGN_DICTIONARY, BDSL_DICTIONARY, aiService } from '../services/aiService';
import { phraseAPI } from '../services/api';
import { useAccessibility } from '../context/AccessibilityContext';
import { useLanguage } from '../context/LanguageContext';

export const DeafSignPanel = ({
  onSendMessage,
  sessionHistory = [],
  isExpanded = false,
  onToggleExpand,
}) => {
  const { videoRef, isActive, isSimulated, error: camError, statusText, setStatusText, toggleCamera } = useWebcam();

  // Auto-expand Signer panel when camera activates for clear signing + visible tokens
  useEffect(() => {
    if (onToggleExpand) {
      onToggleExpand(isActive);
    }
  }, [isActive, onToggleExpand]);
  const { speak, isSpeaking } = useTextToSpeech();
  const { triggerVisualAlert } = useAccessibility();
  const { t } = useLanguage();

  // Language Mode: 'bdsl' (Bangla 60 Words) or 'asl' (American Sign Language)
  const [signMode, setSignMode] = useState('bdsl');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [capturedTokens, setCapturedTokens] = useState([]);
  const [reconstructedSentence, setReconstructedSentence] = useState('');
  const [isReconstructing, setIsReconstructing] = useState(false);
  const [confidenceScore, setConfidenceScore] = useState(0.95);
  const [showDictionary, setShowDictionary] = useState(false);
  const [showSignGuide, setShowSignGuide] = useState(false);
  const [savedPhrases, setSavedPhrases] = useState([]);
  const [isSavingPhrase, setIsSavingPhrase] = useState(false);

  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    phraseAPI
      .getPhrases(signMode)
      .then((res) => {
        if (!cancelled) {
          setSavedPhrases(res.data?.phrases || []);
        }
      })
      .catch(() => {
        if (!cancelled) setSavedPhrases([]);
      });
    return () => {
      cancelled = true;
    };
  }, [signMode]);

  const { activeGesture, confidence: liveConfidence, handCount } = useMediaPipe({
    videoRef,
    canvasRef,
    enabled: isActive && !isSimulated,
    lang: signMode,
    onGestureDetected: (gesture, confidence) => {
      setStatusText(`Recognized: ${gesture} (${Math.round(confidence * 100)}%)`);
      handleAddToken(gesture);
    },
  });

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

      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0284c7';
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
          ctx.fillStyle = j === 3 ? '#10b981' : '#38bdf8';
          ctx.fill();
          ctx.stroke();
        }
      });

      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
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
      if (prev.length > 0 && prev[prev.length - 1] === glossId) {
        return prev;
      }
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

  // Switch between BdSL and ASL modes
  const handleModeSwitch = (mode) => {
    if (mode === signMode) return;
    setSignMode(mode);
    setCapturedTokens([]);
    setReconstructedSentence('');
    setSelectedCategory('all');
    setStatusText(`Switched to ${mode === 'bdsl' ? 'BdSL (Bangla 60 Words)' : 'ASL (36 Signs)'} mode`);
  };

  // Trigger Gemini sentence reconstruction
  const handleReconstruct = async () => {
    if (capturedTokens.length === 0) return;
    setIsReconstructing(true);
    setStatusText(
      signMode === 'bdsl'
        ? 'পূর্ণাঙ্গ বাংলা বাক্য তৈরি হচ্ছে...'
        : 'Reconstructing natural sentence...'
    );

    try {
      const result = await aiService.reconstructSentence(capturedTokens, sessionHistory, signMode);
      setReconstructedSentence(result.sentence);
      setConfidenceScore(result.confidence || 0.95);
      setStatusText(signMode === 'bdsl' ? 'বাংলা বাক্য সফলভাবে প্রস্তুত' : 'Natural sentence synthesized');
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
      lang: signMode,
    });

    speak(reconstructedSentence);
    triggerVisualAlert();

    setCapturedTokens([]);
    setReconstructedSentence('');
    setStatusText('Message sent. Ready for next gesture.');
  };

  const handleSavePhrase = async () => {
    if (!reconstructedSentence || isSavingPhrase) return;
    setIsSavingPhrase(true);
    try {
      const title = capturedTokens.slice(0, 3).join(' + ') || reconstructedSentence.slice(0, 32);
      const res = await phraseAPI.createPhrase({
        title,
        tokens: capturedTokens,
        sentence_text: reconstructedSentence,
        lang: signMode,
        category: 'custom',
      });
      if (res.data?.phrase) {
        setSavedPhrases((prev) => [res.data.phrase, ...prev]);
        setStatusText(signMode === 'bdsl' ? 'বাক্যটি প্রিয় তালিকায় সেভ হয়েছে' : 'Phrase saved to bookmarks');
      }
    } catch {
      const localPhrase = {
        id: `local-phr-${Date.now()}`,
        title: capturedTokens.slice(0, 3).join(' + ') || reconstructedSentence.slice(0, 32),
        tokens_json: capturedTokens,
        sentence_text: reconstructedSentence,
        lang: signMode,
        use_count: 0,
      };
      setSavedPhrases((prev) => [localPhrase, ...prev]);
    } finally {
      setIsSavingPhrase(false);
    }
  };

  const handleUseSavedPhrase = async (phrase) => {
    const tokens = Array.isArray(phrase.tokens_json) ? phrase.tokens_json : [];
    setCapturedTokens(tokens);
    setReconstructedSentence(phrase.sentence_text);
    setConfidenceScore(0.98);
    speak(phrase.sentence_text);
    if (!String(phrase.id).startsWith('local-')) {
      try {
        const res = await phraseAPI.markPhraseUsed(phrase.id);
        if (res.data?.phrase) {
          setSavedPhrases((prev) => prev.map((p) => (p.id === phrase.id ? res.data.phrase : p)));
        }
      } catch {}
    }
  };

  const handleDeleteSavedPhrase = async (id) => {
    setSavedPhrases((prev) => prev.filter((p) => p.id !== id));
    if (!String(id).startsWith('local-')) {
      try {
        await phraseAPI.deletePhrase(id);
      } catch {}
    }
  };

  const isRequestingCam = statusText === 'Requesting camera access...';

  // Filtered dictionary items based on active mode & category
  const activeDictionary = signMode === 'bdsl' ? BDSL_DICTIONARY : SIGN_DICTIONARY;
  const filteredDictionary =
    selectedCategory === 'all'
      ? activeDictionary
      : activeDictionary.filter((item) => item.category === selectedCategory);

  // Quick preset signs for immediate testing
  const quickSigns =
    signMode === 'bdsl'
      ? [
          'আমি', 'তুমি', 'হ্যাঁ', 'না', 'ধন্যবাদ', 'দুঃখিত', 'ভালো', 'কেমন',
          'কোথায়', 'থাকা', 'যাওয়া', 'ক্ষুধা', 'খাওয়া', 'লাগবে', 'অসুস্থ',
          'ওষুধ', 'টয়লেট', 'সাহায্য', 'বিপদ', 'ডাক্তার', 'মা', 'বাবা', 'চা',
        ]
      : ['HELLO', 'HELP', 'DOCTOR', 'WATER', 'WHERE', 'RESTROOM', 'THANK YOU', 'PLEASE', 'YES', 'NO', 'I LOVE YOU'];

  const cameraSignGuide =
    signMode === 'bdsl'
      ? [
          { pose: '👍+👍 দুই হাতে থাম্বস-আপ', sign: 'হ্যাঁ' },
          { pose: '❌ দুই তর্জনী ক্রস', sign: 'না' },
          { pose: '🙏 দুই হাত একসাথে জোড়', sign: 'ধন্যবাদ' },
          { pose: '✋+✊ খোলা তালু ও বন্ধ মুষ্টি', sign: 'দুঃখিত' },
          { pose: '👇✋ ৪ আঙুল নিচের দিকে', sign: 'অসুস্থ' },
          { pose: '🤙+🤙 দুই হাতের কনিষ্ঠা', sign: 'টয়লেট' },
          { pose: '✋+👍 খোলা তালু ও থাম্বস-আপ', sign: 'সাহায্য' },
          { pose: '🤘+🤘 দুই হাতে রক/সতর্ক সাইন', sign: 'বিপদ' },
          { pose: '✋+👌 খোলা তালু ও ওকে পিঞ্চ', sign: 'খাওয়া' },
          { pose: '👇 শুধু তর্জনী নিচের দিকে', sign: 'লাগবে' },
          { pose: '✋+☝️ খোলা তালু ও তর্জনী', sign: 'ওষুধ' },
          { pose: '🔫 ৩ আঙুল (বৃদ্ধা+তর্জনী+মধ্যমা)', sign: 'আমি' },
          { pose: '👉 শুধু তর্জনী পাশে নির্দেশ', sign: 'তুমি' },
          { pose: '🫱 ৪ আঙুল পাশে/আড়াআড়ি', sign: 'ভালো' },
          { pose: '🤘 রক সাইন (তর্জনী+কনিষ্ঠা)', sign: 'কেমন' },
          { pose: '✌️ ২ আঙুল পাশে/আড়াআড়ি', sign: 'কোথায়' },
          { pose: '👎 থাম্বস-ডাউন', sign: 'ক্ষুধা' },
          { pose: '✋+✋ দুই হাত দূরে খোলা', sign: 'থাকা' },
          { pose: '☝️+☝️ দুই তর্জনী/ভি-সাইন', sign: 'যাওয়া' },
          { pose: '🖐️ ৫ আঙুল খোলা', sign: 'বাবা' },
          { pose: '✋ ৪ আঙুল সোজা উপরে', sign: 'মা' },
          { pose: '👍 থাম্বস-আপ', sign: 'ডাক্তার' },
          { pose: '🤟 থাম্ব + তর্জনী + কনিষ্ঠা', sign: 'চিকিৎসা' },
          { pose: '✊ বন্ধ মুষ্টি', sign: 'দুর্বল' },
          { pose: '☝️ শুধু তর্জনী সোজা উপরে', sign: 'ভাই' },
          { pose: '✌️ ভি-সাইন সোজা উপরে', sign: 'বোন' },
          { pose: '🤙 থাম্ব + কনিষ্ঠা', sign: 'চা' },
          { pose: '👌 ওকে পিঞ্চ', sign: 'আম' },
          { pose: '🖖 ৩ আঙুল (W)', sign: 'ব্যান্ডেজ' },
          { pose: '👆 এল-আকৃতি', sign: 'ক্যাপসুল' },
          { pose: '🤙 শুধু কনিষ্ঠা', sign: 'বিস্কুট' },
        ]
      : [
          { pose: '🖐️ 5 Fingers Open', sign: 'HELLO' },
          { pose: '✋ 4 Fingers (Thumb Tucked)', sign: 'THANK YOU' },
          { pose: '👍 Thumbs Up', sign: 'HELP' },
          { pose: '✊ Closed Fist', sign: 'YES' },
          { pose: '☝️ Index Finger Up', sign: 'WHERE' },
          { pose: '🤟 Thumb + Index + Pinky', sign: 'I LOVE YOU' },
          { pose: '🤙 Thumb + Pinky', sign: 'DOCTOR' },
          { pose: '👆 L-Shape (Thumb + Index)', sign: 'PLEASE' },
          { pose: '🖖 3 Fingers (W-Shape)', sign: 'WATER' },
          { pose: '✌️ V-Shape Spread', sign: 'PEACE' },
          { pose: '🤏 Index+Middle Pinch Thumb', sign: 'NO' },
          { pose: '👌 OK Pinch', sign: 'OK' },
          { pose: '🤙 Pinky Only', sign: 'RESTROOM' },
        ];

  return (
    <section
      aria-label={t.live.signerPanelTitle}
      className="flex flex-col h-full bg-white rounded-3xl border border-[#E1E7FB] shadow-sm overflow-hidden"
    >
      {/* Panel Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-slate-900 text-white border-b border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-brand-500/20 text-brand-400 shrink-0">
            <Hand className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-sm font-bold tracking-tight text-white">
                {t.live.signerPanelTitle}
              </h2>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide ${
                  signMode === 'bdsl'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                }`}
              >
                {signMode === 'bdsl' ? '🇧🇩 BdSL 60 Words' : '🇺🇸 ASL 36 Signs'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              Dual Inference Engine • 3D Hand Landmarks • Gemini LLM
            </p>
          </div>
        </div>

        {/* Right Header Controls: Mode Selector & Camera Toggle */}
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button
              type="button"
              onClick={() => handleModeSwitch('bdsl')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                signMode === 'bdsl' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'
              }`}
              title="Bangla Sign Language - BdSLW60 Dataset (60 Words)"
            >
              🇧🇩 বাংলা সাইন
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('asl')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                signMode === 'asl' ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'
              }`}
              title="American Sign Language (36 Classes)"
            >
              🇺🇸 ASL
            </button>
          </div>

          {isActive && onToggleExpand && (
            <button
              type="button"
              onClick={() => onToggleExpand((prev) => !prev)}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all"
              title={isExpanded ? 'Return to split view' : 'Expand camera workspace'}
            >
              {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span>{isExpanded ? 'Split View' : 'Expand'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleCamera}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs shrink-0 ${
              isActive ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-brand-600 hover:bg-brand-700 text-white'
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
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col gap-4 overflow-y-auto transition-all duration-500 ease-out">
        {camError && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2" role="status">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            <span>{t.live.camPermDenied}</span>
          </div>
        )}

        <div
          className={`transition-all duration-500 ease-out ${
            isExpanded
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch animate-camera-focus'
              : 'flex flex-col gap-4'
          }`}
        >
          {/* Video / Landmark Viewport */}
          <div
            className={`relative w-full bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center transition-all duration-500 ease-out ${
              isExpanded
                ? 'lg:col-span-7 aspect-video min-h-[320px] lg:min-h-[420px] shadow-lg'
                : 'aspect-video sm:aspect-[16/10]'
            }`}
          >
          <div className="absolute top-3 left-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md text-[11px] font-semibold text-white border border-white/10 shadow-sm">
            <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
            <span>{isRequestingCam ? t.live.camLoading : statusText}</span>
          </div>

          {/* Active Engine Badge */}
          <div className="absolute bottom-3 left-3 z-20 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-mono text-slate-300 border border-white/10">
            Engine: {signMode === 'bdsl' ? 'BdSL-60 Hybrid (95.8%)' : 'ASL-36 Hybrid (96.8%)'}
            {isActive && !isSimulated && (
              <span className="ml-2 text-emerald-300">• {handCount > 0 ? `${handCount} hand` : 'No hand'}</span>
            )}
          </div>

          {activeGesture && (
            <div
              className={`absolute top-3 right-3 z-20 px-3.5 py-1.5 rounded-xl font-bold text-sm shadow-lg border transition-all duration-150 ${
                signMode === 'bdsl'
                  ? 'bg-emerald-600/95 text-white border-emerald-400/40'
                  : 'bg-brand-600/95 text-white border-brand-400/40'
              }`}
            >
              {signMode === 'bdsl' ? 'চিহ্নিত:' : 'Detected:'} {activeGesture}{' '}
              {liveConfidence > 0 && (
                <span className="text-xs opacity-90 font-mono">({Math.round(liveConfidence * 100)}%)</span>
              )}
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
            className={`absolute inset-0 w-full h-full pointer-events-none z-10 ${!isSimulated ? 'transform -scale-x-100' : ''} ${isActive ? 'block' : 'hidden'}`}
          />

          {!isActive && (
            <div className="text-center p-6 space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
                <Camera className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-300">
                  {signMode === 'bdsl' ? 'বাংলা সাইন ক্যামেরা স্ট্যান্ডবাই মোডে আছে' : t.live.camStandby}
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {signMode === 'bdsl'
                    ? 'ক্যামেরা চালু করে হাতের অঙ্গভঙ্গি করুন অথবা নিচের ৬০টি বাংলা সাইন থেকে যেকোনো শব্দে ক্লিক করুন।'
                    : t.live.camStandbyDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={toggleCamera}
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md transition-all"
              >
                {t.live.startCam}
              </button>
            </div>
          )}

          {isSimulated && isActive && (
            <div className="absolute bottom-3 right-3 z-20 p-2 rounded-xl bg-brand-950/80 backdrop-blur-md border border-brand-800 text-brand-200 text-xs flex items-center gap-2">
              <span className="font-bold text-[10px] uppercase bg-brand-800 px-2 py-0.5 rounded">Demo Engine</span>
            </div>
          )}
          </div>

          {/* Live Tokens & Sentence Column (side-by-side when camera is expanded, stacked when compact) */}
          <div
            className={`flex flex-col gap-4 transition-all duration-500 ease-out ${
              isExpanded ? 'lg:col-span-5 justify-between' : ''
            }`}
          >
            {/* Captured Sign Tokens Box */}
            <div
              className={`p-4 rounded-2xl border transition-all duration-300 ${
                capturedTokens.length > 0
                  ? signMode === 'bdsl'
                    ? 'bg-emerald-50/60 border-emerald-300 ring-2 ring-emerald-400/30 shadow-md'
                    : 'bg-[#EEF0FF]/70 border-brand-300 ring-2 ring-brand-400/30 shadow-md'
                  : 'bg-[#F5F7FF] border-[#E1E7FB]'
              }`}
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-2">
                  {isActive && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  )}
                  <span>{signMode === 'bdsl' ? 'সংগৃহীত সাইন শব্দসমূহ' : t.live.capturedSigns}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-[#D9DDFB] text-slate-700 text-[11px] font-extrabold">
                    {capturedTokens.length}
                  </span>
                </span>
                {capturedTokens.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearTokens}
                    className="text-[11px] font-semibold text-rose-600 hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{signMode === 'bdsl' ? 'মুছে ফেলুন' : t.live.clear}</span>
                  </button>
                )}
              </div>

              <div
                className={`flex flex-wrap items-center gap-2 p-2.5 bg-white rounded-xl border border-[#E1E7FB] transition-all ${
                  isExpanded ? 'min-h-[82px] max-h-[150px] overflow-y-auto content-start' : 'min-h-[48px]'
                }`}
              >
                {capturedTokens.length === 0 ? (
                  <span className="text-xs text-slate-400 italic">
                    {signMode === 'bdsl'
                      ? 'কোনো সাইন টোকেন এখনো যুক্ত হয়নি। ক্যামেরার সামনে সাইন করুন অথবা নিচের শব্দগুলোতে ক্লিক করুন।'
                      : t.live.noTokens}
                  </span>
                ) : (
                  capturedTokens.map((token, idx) => (
                    <span
                      key={`${token}-${idx}`}
                      className={`animate-token-pop inline-flex items-center gap-1.5 rounded-xl font-extrabold border shadow-2xs ${
                        isExpanded ? 'px-3.5 py-1.5 text-sm' : 'px-3 py-1 text-xs'
                      } ${
                        signMode === 'bdsl'
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                          : 'bg-brand-100 text-brand-800 border-brand-200'
                      }`}
                    >
                      <span>{token}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveToken(idx)}
                        className="hover:text-rose-600 focus:outline-none text-sm font-black leading-none ml-0.5"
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
                className={`relative overflow-hidden group w-full mt-3 py-3 px-4 rounded-xl text-white text-xs sm:text-[13px] font-extrabold tracking-wide shadow-md transition-all duration-300 flex items-center justify-center gap-2 enabled:hover:-translate-y-0.5 enabled:hover:shadow-lg enabled:active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed ${
                  signMode === 'bdsl'
                    ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 enabled:hover:shadow-emerald-500/30 border border-emerald-400/30'
                    : 'bg-gradient-to-r from-slate-800 via-brand-700 to-slate-900 enabled:hover:shadow-brand-500/25 border border-brand-400/20'
                }`}
              >
                {capturedTokens.length > 0 && !isReconstructing && (
                  <span
                    aria-hidden="true"
                    className="animate-btn-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                  />
                )}
                {isReconstructing ? (
                  <>
                    <Loader2 className="relative z-10 w-4 h-4 animate-spin" />
                    <span className="relative z-10">
                      {signMode === 'bdsl' ? 'পূর্ণাঙ্গ বাংলা বাক্য তৈরি হচ্ছে...' : t.live.reconstructingBtn}
                    </span>
                  </>
                ) : (
                  <>
                    <Sparkles className="relative z-10 w-4 h-4 text-amber-300 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
                    <span className="relative z-10">
                      {signMode === 'bdsl' ? 'পূর্ণাঙ্গ বাংলা বাক্য তৈরি করুন' : t.live.reconstructBtn}
                    </span>
                  </>
                )}
              </button>
            </div>

            {/* Reconstructed Sentence Display */}
            <div
              className={`p-4 rounded-2xl border shadow-xs space-y-3 flex-1 flex flex-col justify-between ${
                signMode === 'bdsl'
                  ? 'bg-gradient-to-br from-emerald-50/80 to-teal-50/80 border-emerald-200'
                  : 'bg-gradient-to-br from-brand-50 to-sky-50 border-brand-200'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span className="flex items-center gap-1.5">
                  <CheckCircle className={`w-4 h-4 ${signMode === 'bdsl' ? 'text-emerald-600' : 'text-brand-600'}`} />
                  <span>{signMode === 'bdsl' ? 'পুনর্গঠিত অর্থবহ বাংলা বাক্য:' : t.live.sentenceLabel}</span>
                </span>
                <span
                  className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                    signMode === 'bdsl' ? 'bg-emerald-100 text-emerald-800' : 'bg-brand-100 text-brand-700'
                  }`}
                >
                  {t.live.confidence}: {Math.round(confidenceScore * 100)}%
                </span>
              </div>

              <div className="min-h-[48px] flex items-center">
                {reconstructedSentence ? (
                  <p className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    “{reconstructedSentence}”
                  </p>
                ) : (
                  <p className="text-xs text-slate-400 italic">
                    {signMode === 'bdsl'
                      ? 'উপরে শব্দ যুক্ত করে বোতামে চাপ দিলে এখানে ব্যাকরণসম্মত প্রাকৃতিক বাংলা বাক্য আসবে।'
                      : t.live.sentencePlaceholder}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleVocalizeTTS}
                  disabled={!reconstructedSentence || isSpeaking}
                  className={`flex-1 py-2 px-3 rounded-xl border font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                    isSpeaking
                      ? 'bg-amber-100 border-amber-300 text-amber-900 animate-pulse'
                      : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800'
                  } disabled:opacity-40`}
                >
                  <Volume2 className="w-4 h-4 text-emerald-600" />
                  <span>
                    {isSpeaking
                      ? 'উচ্চারণ করা হচ্ছে...'
                      : signMode === 'bdsl'
                      ? 'বাংলায় পড়ে শুনুন (TTS)'
                      : t.live.speakBtn}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSavePhrase}
                  disabled={!reconstructedSentence || isSavingPhrase}
                  title={signMode === 'bdsl' ? 'বাক্যটি সেভ করে রাখুন' : 'Save phrase to DB'}
                  className="py-2 px-3 rounded-xl border border-slate-300 bg-white hover:bg-[#EEF0FF] hover:border-[#2F55E6] text-slate-700 font-bold text-xs transition-all flex items-center justify-center gap-1.5 disabled:opacity-40"
                >
                  <Bookmark className="w-3.5 h-3.5 text-[#2F55E6]" />
                  <span>{signMode === 'bdsl' ? 'সেভ' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCommitTurn}
                  disabled={!reconstructedSentence}
                  className={`py-2.5 px-5 rounded-xl text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 disabled:opacity-40 ${
                    signMode === 'bdsl'
                      ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
                      : 'bg-brand-600 hover:bg-brand-700 shadow-brand-500/20'
                  }`}
                >
                  <span>{signMode === 'bdsl' ? 'বার্তা পাঠান' : t.live.sendTurn}</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Saved Phrases Quick Bookmark Bar */}
        {savedPhrases.length > 0 && (
          <div className="bg-white p-3.5 rounded-2xl border border-[#D9DDFB] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-[#2F55E6]" />
                <span>{signMode === 'bdsl' ? 'সেভ করা দ্রুত বাক্যসমূহ (১-ক্লিক প্লে)' : 'Saved Quick Phrases (1-Tap Speak)'}</span>
              </span>
              <span className="text-[10px] font-bold text-slate-500">{savedPhrases.length} saved</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {savedPhrases.map((phrase) => (
                <div
                  key={phrase.id}
                  className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-xl bg-[#F5F7FF] border border-[#E1E7FB] hover:border-[#2F55E6] transition-all"
                >
                  <button
                    type="button"
                    onClick={() => handleUseSavedPhrase(phrase)}
                    className="text-xs font-bold text-slate-800 hover:text-[#2F55E6] flex items-center gap-1.5 text-left"
                    title={phrase.sentence_text}
                  >
                    <Volume2 className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span className="truncate max-w-[180px]">{phrase.title}</span>
                    {phrase.use_count > 0 && (
                      <span className="text-[10px] font-mono text-slate-400">({phrase.use_count})</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSavedPhrase(phrase.id)}
                    className="p-0.5 text-slate-400 hover:text-rose-600 text-xs font-bold"
                    aria-label={`Delete saved phrase ${phrase.title}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Sign Vocabulary Trigger Bar */}
        <div className="bg-[#F5F7FF] p-3.5 rounded-2xl border border-[#E1E7FB] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <span>⚡ {signMode === 'bdsl' ? 'জনপ্রিয় বাংলা সাইন টোকেন' : t.live.clickTokens}</span>
              <span className="text-[10px] font-normal text-slate-500">
                ({signMode === 'bdsl' ? 'ক্লিক করলেই বাক্যে যুক্ত হবে' : t.live.tapInsert})
              </span>
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowSignGuide((prev) => !prev)}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-900 hover:underline flex items-center gap-1"
              >
                <span>
                  {showSignGuide
                    ? signMode === 'bdsl'
                      ? 'গাইড লুকান'
                      : 'Hide Guide'
                    : signMode === 'bdsl'
                    ? '✋ হাতের ইশারা গাইড'
                    : '✋ Hand Sign Guide'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowDictionary(!showDictionary)}
                className="text-xs font-bold text-brand-600 hover:text-brand-800 hover:underline flex items-center gap-1"
              >
                <span>
                  {showDictionary
                    ? signMode === 'bdsl'
                      ? 'ক্যাটালগ লুকান'
                      : t.live.hideVocab
                    : signMode === 'bdsl'
                    ? `সব শব্দ দেখুন (${activeDictionary.length})`
                    : `${t.live.viewVocab} (${activeDictionary.length})`}
                </span>
              </button>
            </div>
          </div>

          {showSignGuide && (
            <div className="p-2.5 rounded-xl bg-white border border-emerald-200 grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
              {cameraSignGuide.map((item) => (
                <div
                  key={item.sign}
                  className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <span className="text-slate-600 truncate mr-1">{item.pose}</span>
                  <span className="font-bold text-emerald-700 shrink-0">{item.sign}</span>
                </div>
              ))}
            </div>
          )}

          {/* Quick preset buttons */}
          <div className="flex flex-wrap gap-1.5">
            {quickSigns.map((sign) => (
              <button
                key={sign}
                type="button"
                onClick={() => handleAddToken(sign)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-2xs flex items-center gap-1 active:scale-95 ${
                  signMode === 'bdsl'
                    ? 'bg-white border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800'
                    : 'bg-white border-slate-200 hover:border-brand-500 hover:bg-brand-50 text-slate-800 hover:text-brand-800'
                }`}
              >
                <Plus className="w-3 h-3 text-slate-400" />
                <span>{sign}</span>
              </button>
            ))}
          </div>

          {/* Expanded Full Vocabulary Catalog */}
          {showDictionary && (
            <div className="pt-3 border-t border-[#E1E7FB] space-y-2">
              {signMode === 'bdsl' && (
                <div className="flex flex-wrap gap-1 pb-1">
                  {[
                    { id: 'all', label: `সকল শব্দ (${activeDictionary.length})` },
                    { id: 'everyday', label: 'দৈনন্দিন কথা (১৯)' },
                    { id: 'family', label: 'পরিবার (১৪)' },
                    { id: 'food', label: 'খাবার (১৪)' },
                    { id: 'items', label: 'দৈনন্দিন সামগ্রী (১২)' },
                    { id: 'household', label: 'গৃহস্থালি (১০)' },
                    { id: 'medical', label: 'চিকিৎসা (১০)' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedCategory(tab.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                        selectedCategory === tab.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 max-h-48 overflow-y-auto pr-1">
                {filteredDictionary.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleAddToken(item.id)}
                    className="p-2 text-left rounded-xl bg-white border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 text-xs transition-colors flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between w-full">
                      <p className="font-bold text-slate-900">{item.id}</p>
                      {item.wId && (
                        <span className="text-[9px] font-mono font-bold text-emerald-600 bg-emerald-100 px-1 py-0.5 rounded">
                          {item.wId}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">
                      {item.label || item.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default DeafSignPanel;
