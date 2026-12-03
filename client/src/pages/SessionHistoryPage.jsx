import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  History, 
  MessageSquare, 
  Calendar, 
  Download, 
  ChevronRight, 
  Plus, 
  Clock, 
  Hand, 
  Mic, 
  CheckCircle2,
  FileText,
  Lock,
  LogIn
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { sessionAPI } from '../services/api';

export const SessionHistoryPage = ({ onOpenAuth }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionMessages, setSessionMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchSessions = async () => {
      try {
        const res = await sessionAPI.getUserSessions();
        const list = res.data.sessions || [];
        setSessions(list);
        if (list.length > 0) {
          handleSelectSession(list[0]);
        }
      } catch (err) {
        console.warn('Could not fetch sessions from server, using sample archive:', err);
        const sampleList = [
          {
            id: 'sess-demo-welcome-001',
            title: 'Welcome Demonstration Dialogue',
            status: 'ended',
            created_at: new Date(Date.now() - 86400000).toISOString(),
            ended_at: new Date(Date.now() - 85200000).toISOString(),
            message_count: 4,
          }
        ];
        setSessions(sampleList);
        handleSelectSession(sampleList[0]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSessions();
  }, [isAuthenticated]);

  const handleSelectSession = async (session) => {
    setSelectedSession(session);
    try {
      const res = await sessionAPI.getSession(session.id);
      setSessionMessages(res.data.messages || []);
    } catch (err) {
      setSessionMessages([]);
    }
  };

  const handleExportText = () => {
    if (!selectedSession) return;
    const header = `=======================================================\nSIGNBRIDGE AI SESSION ARCHIVE\nSession ID: ${selectedSession.id}\nTitle: ${selectedSession.title}\nDate: ${new Date(selectedSession.created_at).toLocaleString()}\n=======================================================\n\n`;

    const body = sessionMessages
      .map((m) => {
        const time = new Date(m.timestamp).toLocaleTimeString();
        const role = m.sender_role === 'deaf_user' ? 'DEAF USER' : m.sender_role === 'hearing_user' ? 'HEARING USER' : 'SYSTEM';
        return `[${time}] ${role}:\n"${m.final_content}"\n`;
      })
      .join('\n');

    const blob = new Blob([header + body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `archive-${selectedSession.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!isAuthenticated) {
    return (
      <main id="main-content" className="min-h-[calc(100vh-78px)] sb-page-bg flex items-center justify-center p-6">
        <div className="max-w-md w-full sb-surface rounded-[24px] p-8 sb-card-shadow text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[#818CF8]/15 border border-[#818CF8]/35 text-[#818CF8] mx-auto flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-extrabold text-white tracking-tight">
              Sign In to View Archives
            </h2>
            <p className="text-sm text-[#B4B9DC] leading-relaxed max-w-sm mx-auto">
              Please sign in with your email or Google account to access your saved transcripts and session history.
            </p>
          </div>

          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              onClick={() => onOpenAuth ? onOpenAuth('login') : navigate('/login')}
              className="w-full py-3.5 px-4 rounded-2xl sb-accent-btn font-extrabold text-sm transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In to Your Account</span>
            </button>

            <Link
              to="/"
              className="block pt-2 text-xs font-semibold text-[#B4B9DC] hover:text-[#5EEAD4]"
            >
              ← Back to Interactive Preview
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" className="min-h-[calc(100vh-78px)] sb-page-bg py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2.5">
              <History className="w-7 h-7 text-[#5EEAD4]" />
              <span>Session History & Transcripts</span>
            </h1>
            <p className="text-sm text-[#B4B9DC] mt-1">
              Archived dialogues, two-way speech transcripts, and sign language translations.
            </p>
          </div>

          <Link
            to="/communicate"
            className="px-4 py-2.5 rounded-xl sb-accent-btn font-extrabold text-sm transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Live Dialogue</span>
          </Link>
        </div>

        {/* Master-Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sessions List */}
          <div className="sb-surface rounded-[24px] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-white/10 bg-[#070816]/60 font-bold text-xs text-[#5EEAD4] uppercase tracking-wider">
              Recorded Dialogues ({sessions.length})
            </div>

            <div className="divide-y divide-white/10 overflow-y-auto max-h-[600px]">
              {sessions.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#B4B9DC]">
                  No sessions recorded yet. Start a new live dialogue above!
                </div>
              ) : (
                sessions.map((sess) => {
                  const isSelected = selectedSession?.id === sess.id;
                  return (
                    <button
                      key={sess.id}
                      type="button"
                      onClick={() => handleSelectSession(sess)}
                      className={`w-full p-4 text-left transition-colors flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#070816] border-l-4 border-[#5EEAD4]'
                          : 'hover:bg-white/5'
                      }`}
                    >
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-white line-clamp-1">
                          {sess.title || 'Conversation Session'}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-[#B4B9DC]">
                          <Clock className="w-3.5 h-3.5 text-[#818CF8]" />
                          <span>{new Date(sess.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                          <span>•</span>
                          <span>{sess.message_count || 0} messages</span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#B4B9DC]" />
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Transcript Detail View */}
          <div className="lg:col-span-2 sb-surface rounded-[24px] overflow-hidden flex flex-col">
            {selectedSession ? (
              <>
                <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-[#070816]/60 gap-3">
                  <div>
                    <h3 className="font-display text-base font-extrabold text-white">
                      {selectedSession.title}
                    </h3>
                    <p className="text-xs text-[#B4B9DC] mt-0.5">
                      Recorded on {new Date(selectedSession.created_at).toLocaleString()} • ID: {selectedSession.id}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportText}
                    className="px-3 py-1.5 rounded-xl border border-white/15 bg-[#0E1030] hover:border-[#5EEAD4]/50 text-white text-xs font-bold transition-all flex items-center gap-1.5 shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 text-[#5EEAD4]" />
                    <span>Download TXT</span>
                  </button>
                </div>

                <div className="p-6 overflow-y-auto max-h-[540px] space-y-4">
                  {sessionMessages.map((msg, i) => {
                    const isDeaf = msg.sender_role === 'deaf_user';
                    const isHearing = msg.sender_role === 'hearing_user';

                    return (
                      <div
                        key={msg.id || i}
                        className={`p-4 rounded-2xl border bg-[#070816] ${
                          isDeaf
                            ? 'border-[#818CF8]/40'
                            : isHearing
                            ? 'border-[#5EEAD4]/40'
                            : 'border-white/10 text-[#B4B9DC]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold mb-1">
                          <span className={isDeaf ? 'text-[#818CF8]' : 'text-[#5EEAD4]'}>
                            {isDeaf ? 'Deaf Signer (Sign-to-Speech)' : isHearing ? 'Hearing Speaker (Voice STT)' : 'System'}
                          </span>
                          <span className="text-[11px] font-normal text-[#B4B9DC]">
                            {new Date(msg.timestamp).toLocaleTimeString()}
                          </span>
                        </div>

                        {msg.raw_content && msg.input_type === 'sign_ai' && (
                          <div className="text-[11px] font-mono text-[#818CF8] mb-1">
                            Extracted Glosses: [{msg.raw_content}]
                          </div>
                        )}

                        <p className="text-sm font-semibold text-white">
                          {msg.final_content}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="h-full flex items-center justify-center p-12 text-[#B4B9DC] text-sm">
                Select a session on the left to inspect its conversation transcript.
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default SessionHistoryPage;
