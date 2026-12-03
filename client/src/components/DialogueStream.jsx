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
  const streamEndRef = useRef(null);

  useEffect(() => {
    streamEndRef.current?.scrollIntoView({ behavior: 'smooth' });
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
      className="flex flex-col h-full sb-surface rounded-[24px] overflow-hidden sb-card-shadow"
    >
      <div className="flex items-center justify-between px-5 py-4 bg-[#070816]/80 border-b border-white/10 gap-3">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="w-4 h-4 text-[#5EEAD4]" />
          <h3 className="font-display text-sm sm:text-base font-extrabold text-white">
            {t.live.transcriptTitle}
          </h3>
          <span className="px-2.5 py-0.5 rounded-full bg-[#0E1030] border border-white/15 text-[#5EEAD4] text-xs font-bold">
            {messages.length} {t.live.turns}
          </span>
        </div>

        {onEndSession && (
          <button
            type="button"
            onClick={onEndSession}
            className="px-3.5 py-1.5 rounded-xl bg-[#0E1030] hover:bg-rose-500/20 hover:text-rose-200 hover:border-rose-400/40 border border-white/15 text-[#B4B9DC] font-bold text-xs transition-colors"
          >
            {t.live.endExport}
          </button>
        )}
      </div>

      <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 text-[#B4B9DC] space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#070816] border border-white/15 flex items-center justify-center text-[#5EEAD4]">
              <MessageSquare className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-white">{t.live.transcriptEmptyTitle}</p>
            <p className="text-xs max-w-sm">{t.live.transcriptEmptySub}</p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isDeaf = msg.sender_role === 'deaf_user';
            const isSystem = msg.sender_role === 'system';

            if (isSystem) {
              return (
                <div key={msg.id || index} className="flex justify-center my-2">
                  <div className="px-3.5 py-1 rounded-full bg-[#070816] border border-white/15 text-[11px] font-medium text-[#B4B9DC] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-[#5EEAD4]" />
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
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-[#070816] shrink-0 ${
                    isDeaf ? 'bg-[#818CF8]' : 'bg-[#5EEAD4]'
                  }`}
                  title={isDeaf ? t.nav.deafUser : t.nav.hearingUser}
                >
                  {isDeaf ? <Hand className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </div>

                <div
                  className={`rounded-2xl p-4 border transition-all ${
                    isDeaf
                      ? 'bg-[#070816] border-[#818CF8]/40 text-white rounded-tl-sm'
                      : 'bg-[#070816] border-[#5EEAD4]/40 text-white rounded-tr-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 text-xs mb-1.5 pb-1.5 border-b border-white/10">
                    <div className="flex items-center gap-1.5 font-bold">
                      <span className={isDeaf ? 'text-[#818CF8]' : 'text-[#5EEAD4]'}>
                        {isDeaf ? t.nav.deafUser : t.nav.hearingUser}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#0E1030] border border-white/10 text-[#B4B9DC]">
                        {msg.input_type === 'sign_ai' ? 'ASL AI' : msg.input_type === 'voice_stt' ? 'Voice STT' : 'Text'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-[#B4B9DC]">
                      <Clock className="w-3 h-3" />
                      <span>{formatTime(msg.timestamp)}</span>
                    </div>
                  </div>

                  {msg.raw_content && msg.input_type === 'sign_ai' && (
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-mono text-[#818CF8] bg-[#818CF8]/10 px-2.5 py-1 rounded-lg">
                      <Sparkles className="w-3 h-3 text-[#5EEAD4]" />
                      <span>{msg.raw_content}</span>
                    </div>
                  )}

                  <p className="font-display text-base sm:text-lg font-bold text-white leading-relaxed">
                    {msg.final_content}
                  </p>

                  <div className="flex items-center justify-between gap-3 mt-2.5 pt-1.5 border-t border-white/10 text-xs">
                    {msg.confidence_score ? (
                      <span className="text-[10px] text-[#B4B9DC] font-mono">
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
                          className="p-1 text-[#B4B9DC] hover:text-[#5EEAD4] rounded transition-colors"
                          aria-label="Vocalize message"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id || index, msg.final_content)}
                        className="p-1 text-[#B4B9DC] hover:text-white rounded transition-colors"
                        aria-label="Copy message"
                      >
                        {copiedId === (msg.id || index) ? (
                          <Check className="w-3.5 h-3.5 text-[#5EEAD4]" />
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
        <div ref={streamEndRef} />
      </div>
    </div>
  );
};

export default DialogueStream;
