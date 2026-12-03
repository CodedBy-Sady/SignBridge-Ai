import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, Lock, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { sessionAPI } from '../services/api';
import DeafSignPanel from '../components/DeafSignPanel';
import HearingVoicePanel from '../components/HearingVoicePanel';
import DialogueStream from '../components/DialogueStream';
import SessionSummaryModal from '../components/SessionSummaryModal';

export const CommunicatePage = ({ onOpenAuth }) => {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [sessionId, setSessionId] = useState(null);
  const [sessionData, setSessionData] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('split'); // 'split' | 'deaf' | 'hearing'

  useEffect(() => {
    if (!isAuthenticated) return;

    const initSession = async () => {
      try {
        const res = await sessionAPI.createSession({
          title: `Dialogue: ${new Date().toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`,
        });
        setSessionId(res.data.session.id);
        setSessionData(res.data.session);

        const details = await sessionAPI.getSession(res.data.session.id);
        if (details.data.messages) {
          setMessages(details.data.messages);
        }
      } catch (err) {
        console.warn('[CommunicatePage] Backend session API fallback:', err.message);
        const localId = `local-sess-${Date.now()}`;
        setSessionId(localId);
        setSessionData({ id: localId, title: 'Live Assistive Session (Local)', status: 'active' });
        setMessages([
          {
            id: 'msg-init-0',
            sender_role: 'system',
            input_type: 'text',
            final_content: 'SignBridge AI session initialized. Ready for two-way communication.',
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    };

    initSession();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <main id="main-content" className="min-h-[calc(100vh-78px)] sb-page-bg flex items-center justify-center p-6">
        <div className="max-w-md w-full sb-surface rounded-[24px] p-8 sb-card-shadow text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[#5EEAD4]/15 border border-[#5EEAD4]/35 text-[#5EEAD4] mx-auto flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-2xl font-extrabold text-white tracking-tight">
              {t.live.lockTitle}
            </h1>
            <p className="text-sm text-[#B4B9DC] leading-relaxed">
              {t.live.lockDesc}
            </p>
          </div>

          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              onClick={() => (onOpenAuth ? onOpenAuth('login') : navigate('/login'))}
              className="w-full py-3.5 px-4 rounded-2xl sb-accent-btn font-extrabold text-sm transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.live.lockSignIn}</span>
            </button>

            <button
              type="button"
              onClick={() => (onOpenAuth ? onOpenAuth('register') : navigate('/register'))}
              className="w-full py-3 px-4 rounded-2xl bg-[#070816] hover:bg-white/5 border border-white/15 text-white font-bold text-sm transition-all"
            >
              {t.live.lockRegister}
            </button>

            <Link
              to="/"
              className="block pt-2 text-xs font-semibold text-[#B4B9DC] hover:text-[#5EEAD4]"
            >
              {t.live.lockBack}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const handleSendMessage = async (turnData) => {
    const tempId = `temp-msg-${Date.now()}`;
    const newTurn = {
      id: tempId,
      session_id: sessionId,
      ...turnData,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newTurn]);

    if (sessionId && !sessionId.startsWith('local-')) {
      try {
        await sessionAPI.postMessage(sessionId, turnData);
      } catch (err) {
        console.warn('[CommunicatePage] Message dispatch warning:', err.message);
      }
    }
  };

  const handleEndSession = async () => {
    if (sessionId && !sessionId.startsWith('local-')) {
      try {
        await sessionAPI.endSession(sessionId);
      } catch (err) {
        console.warn('Failed to end session on server:', err);
      }
    }
    setIsSummaryOpen(true);
  };

  const handleRestartNewSession = () => {
    setIsSummaryOpen(false);
    window.location.reload();
  };

  return (
    <div id="main-content" className="min-h-[calc(100vh-78px)] sb-page-bg flex flex-col">
      {/* Top Session Status Ribbon */}
      <section
        aria-label="Active Dialogue Controls and Session Status"
        className="bg-[#0E1030]/90 border-b border-white/10 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5EEAD4]/15 text-[#5EEAD4] text-xs font-bold border border-[#5EEAD4]/35">
            <span className="w-2 h-2 rounded-full bg-[#5EEAD4] animate-pulse" aria-hidden="true" />
            <span>{t.live.activeSession}</span>
          </div>

          <h1 className="font-display text-sm sm:text-base font-extrabold text-white hidden sm:inline">
            {sessionData?.title || 'Live Two-Way Conversation'}
          </h1>
          <span className="text-white/20 hidden md:inline">|</span>
          <span className="text-xs text-[#B4B9DC] font-mono hidden md:inline">
            {t.live.participant}: {user?.full_name} ({user?.role === 'deaf_user' ? t.nav.deafUser : t.nav.hearingUser})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex lg:hidden bg-[#070816] p-1 rounded-xl border border-white/15 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('split')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeTab === 'split' ? 'bg-[#0E1030] text-[#5EEAD4] border border-[#5EEAD4]/40' : 'text-[#B4B9DC]'
              }`}
            >
              {t.live.splitView}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('deaf')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeTab === 'deaf' ? 'bg-[#0E1030] text-[#818CF8] border border-[#818CF8]/40' : 'text-[#B4B9DC]'
              }`}
            >
              {t.live.signerTab}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('hearing')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeTab === 'hearing' ? 'bg-[#0E1030] text-[#5EEAD4] border border-[#5EEAD4]/40' : 'text-[#B4B9DC]'
              }`}
            >
              {t.live.speakerTab}
            </button>
          </div>

          <button
            type="button"
            onClick={handleEndSession}
            className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-400/35 font-bold text-xs transition-colors flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.live.endSession}</span>
          </button>
        </div>
      </section>

      {/* Main Dual-Panel Workspace */}
      <main className="flex-1 p-3 sm:p-5 lg:p-6 max-w-7xl w-full mx-auto flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6 min-h-[580px]">
          <div className={`${activeTab === 'hearing' ? 'hidden lg:flex' : 'flex'} h-full flex-col`}>
            <DeafSignPanel onSendMessage={handleSendMessage} sessionHistory={messages} />
          </div>

          <div className={`${activeTab === 'deaf' ? 'hidden lg:flex' : 'flex'} h-full flex-col`}>
            <HearingVoicePanel onSendMessage={handleSendMessage} />
          </div>
        </div>

        <div className="w-full min-h-[360px] flex flex-col">
          <DialogueStream messages={messages} onEndSession={handleEndSession} />
        </div>
      </main>

      <SessionSummaryModal
        isOpen={isSummaryOpen}
        onClose={() => setIsSummaryOpen(false)}
        session={sessionData}
        messages={messages}
        onRestartSession={handleRestartNewSession}
      />
    </div>
  );
};

export default CommunicatePage;
