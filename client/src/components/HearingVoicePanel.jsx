import React, { useState } from 'react';
import {
  Mic,
  Send,
  RotateCcw,
  AlertCircle,
  Keyboard,
  Radio,
  Square,
  Sparkles,
} from 'lucide-react';
import { useSpeechToText } from '../hooks/useSpeechToText';
import { useAccessibility } from '../context/AccessibilityContext';
import { useLanguage } from '../context/LanguageContext';

export const HearingVoicePanel = ({ onSendMessage }) => {
  const [inputText, setInputText] = useState('');
  const [completedLines, setCompletedLines] = useState([]);
  const { triggerVisualAlert } = useAccessibility();
  const { t } = useLanguage();

  const {
    isListening,
    isSupported,
    interimText,
    finalText,
    language,
    setLanguage,
    error,
    toggleListening,
    stopListening,
    resetTranscript,
  } = useSpeechToText({ defaultLanguage: 'en-US' });

  const handleMicToggle = () => {
    if (isListening) {
      const liveText = (finalText + (interimText ? ' ' + interimText : '')).trim();
      if (liveText) {
        setCompletedLines((prev) => [
          ...prev,
          {
            id: `line-${Date.now()}`,
            text: liveText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
      stopListening();
    } else {
      toggleListening();
    }
  };

  const handleSendVoiceMessage = () => {
    const liveText = (finalText + (interimText ? ' ' + interimText : '')).trim();
    const allTextList = completedLines.map((l) => l.text);
    if (liveText && isListening) {
      allTextList.push(liveText);
    }

    const textToSend = allTextList.join(' ').trim();
    if (!textToSend) return;

    onSendMessage({
      sender_role: 'hearing_user',
      input_type: 'voice_stt',
      raw_content: textToSend,
      final_content: textToSend,
      confidence_score: 0.98,
    });

    triggerVisualAlert();
    setCompletedLines([]);
    resetTranscript();
    if (isListening) stopListening();
  };

  const handleSendTextMessage = (e) => {
    e?.preventDefault();
    const textToSend = inputText.trim();
    if (!textToSend) return;

    onSendMessage({
      sender_role: 'hearing_user',
      input_type: 'text',
      raw_content: textToSend,
      final_content: textToSend,
      confidence_score: 1.0,
    });

    triggerVisualAlert();
    setInputText('');
  };

  const handleQuickReply = (text) => {
    onSendMessage({
      sender_role: 'hearing_user',
      input_type: 'text',
      raw_content: text,
      final_content: text,
      confidence_score: 1.0,
    });
    triggerVisualAlert();
  };

  const handleClearAll = () => {
    setCompletedLines([]);
    resetTranscript();
    if (isListening) stopListening();
  };

  const hasContent =
    completedLines.length > 0 || finalText.trim() || interimText.trim();

  return (
    <section
      aria-label={t.live.speakerPanelTitle}
      className="flex flex-col h-full sb-surface rounded-[24px] overflow-hidden sb-card-shadow"
    >
      {/* Panel Header */}
      <div className="flex flex-wrap items-center justify-between px-5 py-4 bg-[#070816]/80 text-white border-b border-white/10 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 rounded-xl bg-[#5EEAD4]/20 border border-[#5EEAD4]/40 text-[#5EEAD4] shrink-0">
            <Radio className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-base font-extrabold tracking-tight text-white truncate">
              {t.live.speakerPanelTitle}
            </h2>
            <p className="text-[11px] text-[#B4B9DC] truncate">{t.live.speakerPanelSub}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-[#0E1030] p-1 rounded-xl border border-white/15 text-xs">
            <button
              type="button"
              onClick={() => setLanguage('en-US')}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all ${
                language === 'en-US' ? 'bg-[#5EEAD4] text-[#070816]' : 'text-[#B4B9DC] hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('bn-BD')}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all ${
                language === 'bn-BD' ? 'bg-[#5EEAD4] text-[#070816]' : 'text-[#B4B9DC] hover:text-white'
              }`}
            >
              বাংলা
            </button>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0E1030] border border-white/15 text-[11px] font-semibold text-[#B4B9DC]">
            <span className={`w-2 h-2 rounded-full ${isListening ? 'bg-rose-500 animate-ping' : 'bg-[#B4B9DC]/40'}`} />
            <span>{isListening ? t.live.micOn : t.live.micOff}</span>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col gap-4 overflow-y-auto">
        {/* Big Microphone Action Center */}
        <div className="p-6 rounded-2xl bg-[#070816] border border-white/15 flex flex-col items-center justify-center text-center relative overflow-hidden">
          {isListening && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="w-36 h-36 rounded-full bg-rose-500/15 animate-ping" />
              <span className="w-48 h-48 rounded-full bg-rose-500/10 animate-pulse absolute" />
            </div>
          )}

          <button
            type="button"
            onClick={handleMicToggle}
            disabled={!isSupported}
            className={`relative z-10 w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-500 text-white ring-4 ring-rose-500/30 scale-105'
                : 'sb-accent-btn hover:scale-105 active:scale-95'
            }`}
            aria-label={isListening ? t.live.stopMic : t.live.tapSpeak}
          >
            {isListening ? <Square className="w-7 h-7" /> : <Mic className="w-9 h-9" />}
            <span className="text-[10px] font-extrabold uppercase mt-1 tracking-wider">
              {isListening ? t.live.stopMic : t.live.tapSpeak}
            </span>
          </button>

          <p className="mt-4 text-xs font-semibold text-[#B4B9DC] max-w-xs">
            {isListening
              ? t.live.micHintOn
              : isSupported
              ? `${t.live.micHintOff} ${language === 'bn-BD' ? 'বাংলা' : 'English'}`
              : t.live.micUnsupported}
          </p>

          {error && (
            <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-400/35 text-amber-200 text-xs flex items-center gap-2 max-w-sm text-left" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Large Live Speech Transcription Box */}
        <div className="flex-1 min-h-[220px] p-4 rounded-2xl bg-[#070816] text-white border border-[#5EEAD4]/30 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="text-xs font-bold text-[#5EEAD4] uppercase tracking-wider flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isListening ? 'bg-rose-500 animate-ping' : 'bg-[#5EEAD4]'}`} />
              {t.live.liveCaptions} ({language === 'bn-BD' ? 'বাংলা' : 'EN'})
            </span>
            {hasContent && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-[11px] text-[#B4B9DC] hover:text-white flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                {t.live.clearAll}
              </button>
            )}
          </div>

          <div className="min-h-[120px] flex-1 overflow-y-auto pr-1 space-y-3">
            {hasContent ? (
              <>
                {completedLines.map((line) => (
                  <div
                    key={line.id}
                    className="p-3.5 rounded-xl bg-[#0E1030] border border-white/10 flex items-start justify-between gap-3"
                  >
                    <p className="font-display text-lg sm:text-xl font-extrabold text-[#5EEAD4] leading-relaxed">
                      {line.text}
                    </p>
                    <span className="text-[10px] font-mono text-[#B4B9DC] shrink-0 mt-1">
                      {line.timestamp}
                    </span>
                  </div>
                ))}

                {(finalText || interimText) && (
                  <div className="p-3.5 rounded-xl bg-[#0E1030] border border-[#5EEAD4]/40">
                    <p className="font-display text-xl sm:text-2xl font-extrabold text-white leading-relaxed">
                      {finalText}
                      {interimText && (
                        <span className="text-[#5EEAD4]/85 font-medium italic ml-1.5">
                          {interimText}...
                        </span>
                      )}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center py-6">
                <Sparkles className="w-6 h-6 text-[#5EEAD4]/60 mb-2" />
                <p className="text-sm text-[#B4B9DC]/80 italic max-w-sm">
                  {t.live.captionsPlaceholder}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2.5 border-t border-white/10">
            <span className="text-[11px] text-[#B4B9DC] font-medium">
              {completedLines.length > 0 && `${completedLines.length} line${completedLines.length > 1 ? 's' : ''}`}
            </span>

            <button
              type="button"
              onClick={handleSendVoiceMessage}
              disabled={!hasContent}
              className="py-2.5 px-5 rounded-xl sb-accent-btn font-extrabold text-xs transition-all flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>{t.live.transmitVoice}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Fallback Keyboard Input */}
        <div className="space-y-2.5">
          <form onSubmit={handleSendTextMessage} className="flex gap-2">
            <div className="relative flex-1">
              <Keyboard className="w-4 h-4 text-[#B4B9DC] absolute left-3.5 top-3" />
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={t.live.typePlaceholder}
                className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-white/15 focus:border-[#5EEAD4] bg-[#070816] text-white placeholder:text-[#B4B9DC]/50 outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="px-4 py-2.5 rounded-xl bg-[#070816] hover:bg-[#141740] border border-white/20 text-white font-bold text-xs transition-all flex items-center gap-1.5 disabled:opacity-40"
            >
              <span>{t.live.send}</span>
              <Send className="w-3.5 h-3.5 text-[#5EEAD4]" />
            </button>
          </form>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 text-xs">
            <span className="text-[11px] font-bold text-[#B4B9DC] shrink-0">
              {t.live.quickReplies}
            </span>
            {(language === 'bn-BD'
              ? [
                  'আমি সম্পূর্ণ বুঝতে পেরেছি।',
                  'আপনি কি আবার ইশারা করতে পারবেন?',
                  'আমি এখনই সাহায্য করছি।',
                  'একটু অপেক্ষা করুন দয়া করে।',
                ]
              : [
                  'I understand completely.',
                  'Could you repeat that gesture?',
                  'I will help you right now.',
                  'Wait a minute please.',
                ]
            ).map((reply) => (
              <button
                key={reply}
                type="button"
                onClick={() => handleQuickReply(reply)}
                className="px-3 py-1 rounded-full bg-[#070816] hover:border-[#5EEAD4]/50 text-[#B4B9DC] hover:text-white text-[11px] font-medium whitespace-nowrap transition-colors border border-white/15"
              >
                {reply}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HearingVoicePanel;
