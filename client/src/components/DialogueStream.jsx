import React, { useEffect, useRef } from 'react';
import {
  Volume2,
  Hand,
  Mic,
  Sparkles,
  Copy,
  Check,
  MessageSquare,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { useLanguage } from '../context/LanguageContext';

export const DialogueStream = ({ messages = [], onEndSession }) => {
  const { speak } = useTextToSpeech();
  const { t } = useLanguage();
  const [copiedId, setCopiedId] = React.useState(null);
  const scrollContainerRef = useRef(null);
  const prevCountRef = useRef(messages.length);
  const hasSeededSessionRef = useRef(messages.length > 0);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    // Skip scrolling on initial mount and initial async session hydration
    if (!hasSeededSessionRef.current) {
      if (messages.length > 0) {
        hasSeededSessionRef.current = true;
      }
      prevCountRef.current = messages.length;
      return;
    }

    if (messages.length > prevCountRef.current) {
      const latest = messages[messages.length - 1];
      if (latest && latest.sender_role !== 'system') {
        container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
      }
    }

    prevCountRef.current = messages.length;
  }, [messages]);

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div
      aria-label={t.live.transcriptTitle}
      className="flex flex-col h-full bg-white rounded-3xl border border-[#E1E7FB] shadow-sm overflow-hidden"
    >
      <div className="flex items-center justify-between px-5 py-3.5 bg-[#F5F7FF] border-b border-[#E1E7FB] gap-3">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="w-4 h-4 text-[#2F55E6]" />
          <h3 className="font-display text-sm sm:text-base font-bold text-[#0F172A]">
            {t.live.transcriptTitle}
          </h3>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#D9DDFB] text-[#4338CA] text-xs font-bold">
            {messages.length} {t.live.turns}
          </span>
        </div>

        {onEndSession && (
          <button
            type="button"
            onClick={onEndSession}
            className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 border border-[#E1E7FB] text-slate-700 font-bold text-xs transition-colors"
          >
            {t.live.endExport}
          </button>
        )}
      </div>

      <div ref={scrollContainerRef} className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400 space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#F5F7FF] flex items-center justify-center text-[#2F55E6]">
              <MessageSquare className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700">{t.live.transcriptEmptyTitle}</p>
            <p className="text-xs max-w-sm">{t.live.transcriptEmptySub}</p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isDeaf = msg.sender_role === 'deaf_user';
            const isSystem = msg.sender_role === 'system';

            if (isSystem) {
              return (
                <div key={msg.id || index} className="flex justify-center my-2">
                  <div className="px-3.5 py-1 rounded-full bg-[#F5F7FF] border border-[#E1E7FB] text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    <span>{msg.final_content}</span>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={msg.id || index}
                className={`flex gap-3 max-w-[90%] ${isDeaf ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm ${
                    isDeaf
                      ? 'bg-gradient-to-tr from-brand-600 to-sky-500'
                      : 'bg-gradient-to-tr from-emerald-600 to-teal-400'
                  }`}
                  title={isDeaf ? t.nav.deafUser : t.nav.hearingUser}
                >
                  {isDeaf ? <Hand className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </div>

                <div
                  className={`rounded-2xl p-4 shadow-xs border transition-all ${
                    isDeaf
                      ? 'bg-[#EEF0FF]/70 border-[#D9DDFB] text-slate-900 rounded-tl-sm'
                      : 'bg-emerald-50/70 border-emerald-200 text-slate-900 rounded-tr-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 text-xs mb-1.5 pb-1 border-b border-black/5">
                    <div className="flex items-center gap-1.5 font-bold">
                      <span className={isDeaf ? 'text-brand-800' : 'text-emerald-800'}>
                        {isDeaf ? t.nav.deafUser : t.nav.hearingUser}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-normal bg-white border border-black/5">
                        {msg.input_type === 'sign_ai' ? 'ASL AI' : msg.input_type === 'voice_stt' ? 'Voice STT' : 'Text'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="w-3 h-3" />
                      <span>{formatTime(msg.timestamp)}</span>
                    </div>
                  </div>

                  {msg.raw_content && msg.input_type === 'sign_ai' && (
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-mono text-brand-700 bg-white/80 px-2 py-0.5 rounded-md">
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      <span>{msg.raw_content}</span>
                    </div>
                  )}

                  <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                    {msg.final_content}
                  </p>

                  <div className="flex items-center justify-between gap-3 mt-2.5 pt-1.5 border-t border-black/5 text-xs">
                    {msg.confidence_score ? (
                      <span className="text-[10px] text-slate-500 font-mono">
                        {t.live.confidence}: {Math.round(msg.confidence_score * 100)}%
                      </span>
                    ) : (
                      <span />
                    )}

                    <div className="flex items-center gap-1.5">
                      {isDeaf && (
                        <button
                          type="button"
                          onClick={() => speak(msg.final_content)}
                          className="p-1 text-slate-500 hover:text-brand-600 rounded transition-colors"
                          aria-label="Vocalize message"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id || index, msg.final_content)}
                        className="p-1 text-slate-500 hover:text-slate-700 rounded transition-colors"
                        aria-label="Copy message"
                      >
                        {copiedId === (msg.id || index) ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default DialogueStream;
