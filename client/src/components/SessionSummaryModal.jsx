import React, { useEffect } from 'react';
import { X, Download, FileText, CheckCircle, RotateCcw } from 'lucide-react';

export const SessionSummaryModal = ({ isOpen, onClose, session, messages = [], onRestartSession }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const deafCount = messages.filter((m) => m.sender_role === 'deaf_user').length;
  const hearingCount = messages.filter((m) => m.sender_role === 'hearing_user').length;

  const handleExportText = () => {
    const header = `=======================================================\nSIGNBRIDGE AI — ACCESSIBLE DIALOGUE TRANSCRIPT\nSession ID: ${session?.id || 'session-current'}\nDate: ${new Date().toLocaleString()}\n=======================================================\n\n`;

    const body = messages
      .map((m) => {
        const time = new Date(m.timestamp).toLocaleTimeString();
        const role = m.sender_role === 'deaf_user' ? 'DEAF USER (Sign-to-Speech)' : m.sender_role === 'hearing_user' ? 'HEARING USER (Voice STT)' : 'SYSTEM';
        const gloss = m.raw_content && m.input_type === 'sign_ai' ? ` [Glosses: ${m.raw_content}]` : '';
        return `[${time}] ${role}${gloss}:\n"${m.final_content}"\n`;
      })
      .join('\n');

    const blob = new Blob([header + body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `signbridge-transcript-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const data = {
      session,
      exportedAt: new Date().toISOString(),
      messages,
      metrics: {
        totalTurns: messages.length,
        deafTurns: deafCount,
        hearingTurns: hearingCount,
      },
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `signbridge-session-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070816]/65 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg sb-surface rounded-[24px] shadow-2xl overflow-hidden animate-modal-entry">
        <div className="flex items-center justify-between p-6 bg-[#070816] text-white border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <CheckCircle className="w-6 h-6 text-[#5EEAD4]" />
            <div>
              <h3 id="summary-modal-title" className="font-display text-base font-extrabold text-white">
                Session Completed & Saved
              </h3>
              <p className="text-xs text-[#B4B9DC]">Two-way conversation transcript is archived.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#0E1030] border border-white/10 text-[#B4B9DC] hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-2xl bg-[#070816] border border-white/10 text-center">
              <span className="block text-2xl font-black text-white">{messages.length}</span>
              <span className="text-[11px] font-semibold text-[#B4B9DC] uppercase">Total Turns</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#070816] border border-[#818CF8]/35 text-center">
              <span className="block text-2xl font-black text-[#818CF8]">{deafCount}</span>
              <span className="text-[11px] font-semibold text-[#B4B9DC] uppercase">Sign Turns</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#070816] border border-[#5EEAD4]/35 text-center">
              <span className="block text-2xl font-black text-[#5EEAD4]">{hearingCount}</span>
              <span className="text-[11px] font-semibold text-[#B4B9DC] uppercase">Voice Turns</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 p-4 bg-[#070816] space-y-2.5">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Export Accessible Transcript
            </h4>
            <p className="text-xs text-[#B4B9DC] leading-relaxed">
              Export this verified conversation dialogue for clinical, legal, or personal records in plaintext or JSON.
            </p>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={handleExportText}
                className="flex-1 py-2.5 px-3 rounded-xl bg-[#0E1030] hover:bg-[#141740] border border-white/15 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <FileText className="w-4 h-4 text-[#818CF8]" />
                <span>Download (.txt)</span>
              </button>

              <button
                type="button"
                onClick={handleExportJSON}
                className="flex-1 py-2.5 px-3 rounded-xl bg-[#0E1030] hover:bg-[#141740] border border-white/15 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4 text-[#5EEAD4]" />
                <span>Export (.json)</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#B4B9DC] hover:text-white"
            >
              Close Window
            </button>

            <button
              type="button"
              onClick={onRestartSession}
              className="py-2.5 px-5 rounded-xl sb-accent-btn font-extrabold text-xs transition-all flex items-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Start New Session</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionSummaryModal;
