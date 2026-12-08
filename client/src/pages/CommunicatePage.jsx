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
  const [activeTab, setActiveTab] = useState('split');
  const [isSignerExpanded, setIsSignerExpanded] = useState(false);

  // Always land at the top of the conversation workspace on open / auth unlock
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [isAuthenticated]);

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
      <main id="main-content" className="min-h-[calc(100vh-78px)] sb-light-page-bg flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#E1E7FB] shadow-xl text-center space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-[#EEF0FF] text-[#2F55E6] mx-auto flex items-center justify-center shadow-xs">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-2xl font-black text-[#0F172A] tracking-tight">
              {t.live.lockTitle}
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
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
              className="w-full py-3 px-4 rounded-2xl bg-[#F5F7FF] hover:bg-[#EEF0FF] border border-[#E1E7FB] text-[#0F172A] font-bold text-sm transition-all"
            >
              {t.live.lockRegister}
            </button>

            <Link
              to="/"
              className="block pt-2 text-xs font-semibold text-slate-400 hover:text-slate-600"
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
    <div id="main-content" className="min-h-[calc(100vh-78px)] bg-[#F5F7FF] flex flex-col">
      {/* Top Session Status Ribbon */}
      <section
        aria-label="Active Dialogue Controls and Session Status"
        className="bg-white border-b border-[#E1E7FB] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs"
      >
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
            <span>{t.live.activeSession}</span>
          </div>

          <h1 className="font-display text-sm sm:text-base font-black text-[#0F172A] hidden sm:inline">
            {sessionData?.title || 'Live Two-Way Conversation'}
          </h1>
          <span className="text-slate-300 hidden md:inline">|</span>
          <span className="text-xs text-[#475569] font-mono hidden md:inline">
            {t.live.participant}: {user?.full_name} ({user?.role === 'deaf_user' ? t.nav.deafUser : t.nav.hearingUser})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex lg:hidden bg-[#F5F7FF] p-1 rounded-xl border border-[#E1E7FB] text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('split')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeTab === 'split' ? 'bg-white shadow-2xs text-[#2F55E6]' : 'text-[#475569]'
              }`}
            >
              {t.live.splitView}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('deaf')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeTab === 'deaf' ? 'bg-white shadow-2xs text-[#2F55E6]' : 'text-[#475569]'
              }`}
            >
              {t.live.signerTab}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('hearing')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeTab === 'hearing' ? 'bg-white shadow-2xs text-[#0EA5A0]' : 'text-[#475569]'
              }`}
            >
              {t.live.speakerTab}
            </button>
          </div>

          <button
            type="button"
            onClick={handleEndSession}
            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition-colors flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.live.endSession}</span>
          </button>
        </div>
      </section>

      {/* Main Dual-Panel Workspace */}
      <main className="flex-1 p-3 sm:p-5 lg:p-6 max-w-7xl w-full mx-auto flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 min-h-[580px] items-stretch">
          <div
            className={`${activeTab === 'hearing' ? 'hidden lg:flex' : 'flex'} ${
              isSignerExpanded ? 'lg:col-span-12' : 'lg:col-span-6'
            } h-full flex-col transition-all duration-500 ease-out`}
          >
            <DeafSignPanel
              onSendMessage={handleSendMessage}
              sessionHistory={messages}
              isExpanded={isSignerExpanded}
              onToggleExpand={setIsSignerExpanded}
            />
          </div>

          <div
            className={`${activeTab === 'deaf' ? 'hidden lg:flex' : 'flex'} ${
              isSignerExpanded ? 'lg:col-span-12' : 'lg:col-span-6'
            } h-full flex-col transition-all duration-500 ease-out`}
          >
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
