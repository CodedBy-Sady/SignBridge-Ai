import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  History,
  Download,
  ChevronRight,
  Plus,
  Clock,
  Lock,
  LogIn,
  Search,
  Trash2,
  Pencil,
  Check,
  X,
  BarChart3,
  Activity,
  Bookmark,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { sessionAPI, analyticsAPI } from '../services/api';

export const SessionHistoryPage = ({ onOpenAuth }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionMessages, setSessionMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  const handleSelectSession = useCallback(async (session) => {
    setSelectedSession(session);
    setIsEditingTitle(false);
    setConfirmDeleteId(null);
    if (!session) {
      setSessionMessages([]);
      return;
    }
    try {
      const res = await sessionAPI.getSession(session.id);
      setSessionMessages(res.data.messages || []);
    } catch {
      setSessionMessages([]);
    }
  }, []);

  const fetchSessions = useCallback(
    async (query = '') => {
      try {
        const res = await sessionAPI.getUserSessions(query);
        const list = res.data.sessions || [];
        setSessions(list);
        if (list.length > 0) {
          handleSelectSession(list[0]);
        } else {
          handleSelectSession(null);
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
            message_count: 3,
          },
        ];
        const filtered = query.trim()
          ? sampleList.filter((s) => s.title.toLowerCase().includes(query.trim().toLowerCase()))
          : sampleList;
        setSessions(filtered);
        handleSelectSession(filtered[0] || null);
      } finally {
        setIsLoading(false);
      }
    },
    [handleSelectSession]
  );

  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(() => {
      fetchSessions(searchQuery);
    }, 220);
    return () => clearTimeout(timer);
  }, [isAuthenticated, searchQuery, fetchSessions]);

  useEffect(() => {
    if (!isAuthenticated) return;
    analyticsAPI
      .getSummary()
      .then((res) => {
        if (res.data?.summary) setAnalytics(res.data.summary);
      })
      .catch(() => {});
  }, [isAuthenticated, sessions.length]);

  const handleStartRename = () => {
    if (!selectedSession) return;
    setDraftTitle(selectedSession.title || '');
    setIsEditingTitle(true);
  };

  const handleSaveRename = async () => {
    const clean = draftTitle.trim();
    if (!clean || !selectedSession) return;
    try {
      const res = await sessionAPI.renameSession(selectedSession.id, clean);
      const updated = res.data.session || { ...selectedSession, title: clean };
      setSelectedSession(updated);
      setSessions((prev) => prev.map((s) => (s.id === updated.id ? { ...s, title: updated.title } : s)));
    } catch {
      setSelectedSession((prev) => (prev ? { ...prev, title: clean } : prev));
      setSessions((prev) => prev.map((s) => (s.id === selectedSession.id ? { ...s, title: clean } : s)));
    } finally {
      setIsEditingTitle(false);
    }
  };

  const handleDeleteSession = async (id) => {
    try {
      await sessionAPI.deleteSession(id);
    } catch {
      // Allow local list removal when offline/demo
    }
    const remaining = sessions.filter((s) => s.id !== id);
    setSessions(remaining);
    setConfirmDeleteId(null);
    if (selectedSession?.id === id) {
      handleSelectSession(remaining[0] || null);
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
      <main id="main-content" className="min-h-[calc(100vh-78px)] sb-light-page-bg flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#E1E7FB] shadow-xl text-center space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-[#EEF0FF] text-[#2F55E6] mx-auto flex items-center justify-center shadow-xs">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-2xl font-black text-[#0F172A] tracking-tight">
              Sign In to View Archives
            </h2>
            <p className="text-xs text-[#475569] leading-relaxed max-w-sm mx-auto">
              Please sign in with your email or Google account to access your saved transcripts and session history.
            </p>
          </div>

          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              onClick={() => (onOpenAuth ? onOpenAuth('login') : navigate('/login'))}
              className="w-full py-3.5 px-4 rounded-2xl sb-accent-btn font-extrabold text-sm transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In to Your Account</span>
            </button>

            <Link
              to="/"
              className="block pt-2 text-xs font-semibold text-slate-400 hover:text-slate-600"
            >
              ← Back to Interactive Preview
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" className="min-h-[calc(100vh-78px)] bg-[#F5F7FF] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] flex items-center gap-2.5">
              <History className="w-7 h-7 text-[#2F55E6]" />
              <span>Session History &amp; Transcripts</span>
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              Archived dialogues, two-way speech transcripts, and sign language translations.
            </p>
          </div>

          <Link
            to="/communicate"
            className="px-4 py-2.5 rounded-xl sb-accent-btn font-bold text-sm transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Live Dialogue</span>
          </Link>
        </div>

        {/* Communication & Sign Analytics Dashboard */}
        {analytics && (
          <section aria-label="Sign Communication Analytics" className="space-y-3">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-[#E1E7FB] shadow-2xs flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#EEF0FF] text-[#2F55E6] shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Conversations</p>
                  <p className="text-xl font-black text-slate-900">{analytics.total_sessions}</p>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-[#E1E7FB] shadow-2xs flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Signs Logged</p>
                  <p className="text-xl font-black text-slate-900">
                    {analytics.total_signs_logged}
                    <span className="text-[11px] font-semibold text-slate-500 ml-1.5">
                      ({analytics.language_breakdown?.bdsl || 0} BdSL / {analytics.language_breakdown?.asl || 0} ASL)
                    </span>
                  </p>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-[#E1E7FB] shadow-2xs flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600 shrink-0">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Avg Confidence</p>
                  <p className="text-xl font-black text-slate-900">
                    {Math.round((analytics.avg_confidence || 0) * 100)}%
                  </p>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-[#E1E7FB] shadow-2xs flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 shrink-0">
                  <Bookmark className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Saved Phrases</p>
                  <p className="text-xl font-black text-slate-900">{analytics.total_saved_phrases}</p>
                </div>
              </div>
            </div>

            {analytics.top_gestures && analytics.top_gestures.length > 0 && (
              <div className="bg-white px-4 py-3 rounded-2xl border border-[#E1E7FB] flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-slate-600 mr-1">Top Recognized Signs:</span>
                {analytics.top_gestures.map((g, idx) => (
                  <span
                    key={`${g.gesture_label}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5F7FF] border border-[#E1E7FB] font-bold text-slate-800"
                  >
                    <span>{g.gesture_label}</span>
                    <span className="text-[10px] uppercase text-[#2F55E6]">{g.lang}</span>
                    <span className="text-[10px] text-slate-500">×{g.count}</span>
                  </span>
                ))}
              </div>
            )}
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-[#E1E7FB] shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-[#E1E7FB] bg-[#F5F7FF] space-y-2.5">
              <div className="font-bold text-xs text-slate-700 uppercase tracking-wider flex items-center justify-between">
                <span>Recorded Dialogues ({sessions.length})</span>
                {isLoading && <span className="text-[10px] text-slate-400">Loading...</span>}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search titles or transcripts..."
                  aria-label="Search session history"
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#D9DDFB] bg-white text-slate-800 placeholder:text-slate-400 focus:border-[#2F55E6] outline-none"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-100 overflow-y-auto max-h-[560px]">
              {sessions.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  {searchQuery
                    ? 'No matching dialogues found for your search.'
                    : 'No sessions recorded yet. Start a new live dialogue above!'}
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
                          ? 'bg-[#EEF0FF] border-l-4 border-[#2F55E6]'
                          : 'hover:bg-[#F5F7FF]'
                      }`}
                    >
                      <div className="space-y-1 min-w-0 pr-2">
                        <h4 className="text-sm font-bold text-slate-900 line-clamp-1">
                          {sess.title || 'Conversation Session'}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>{new Date(sess.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                          <span>•</span>
                          <span>{sess.message_count || 0} messages</span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E1E7FB] shadow-sm overflow-hidden flex flex-col">
            {selectedSession ? (
              <>
                <div className="p-4 sm:p-5 border-b border-[#E1E7FB] flex flex-wrap items-center justify-between bg-[#F5F7FF] gap-3">
                  <div className="min-w-0 flex-1">
                    {isEditingTitle ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveRename();
                            if (e.key === 'Escape') setIsEditingTitle(false);
                          }}
                          className="px-2.5 py-1 text-sm font-bold rounded-lg border border-[#2F55E6] bg-white text-slate-900 outline-none w-full max-w-xs"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={handleSaveRename}
                          className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                          aria-label="Save title"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingTitle(false)}
                          className="p-1.5 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300"
                          aria-label="Cancel rename"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-extrabold text-slate-900 truncate">
                          {selectedSession.title}
                        </h3>
                        <button
                          type="button"
                          onClick={handleStartRename}
                          className="p-1 rounded-lg text-slate-400 hover:text-[#2F55E6] hover:bg-white transition-colors"
                          title="Rename session"
                          aria-label="Rename session"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      Recorded on {new Date(selectedSession.created_at).toLocaleString()} • ID: {selectedSession.id}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleExportText}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download TXT</span>
                    </button>

                    {confirmDeleteId === selectedSession.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDeleteSession(selectedSession.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(selectedSession.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors flex items-center gap-1"
                        title="Delete session"
                        aria-label="Delete session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-6 overflow-y-auto max-h-[540px] space-y-4">
                  {sessionMessages.map((msg, i) => {
                    const isDeaf = msg.sender_role === 'deaf_user';
                    const isHearing = msg.sender_role === 'hearing_user';

                    return (
                      <div
                        key={msg.id || i}
                        className={`p-4 rounded-xl border ${
                          isDeaf
                            ? 'bg-[#EEF0FF]/60 border-[#D9DDFB]'
                            : isHearing
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold mb-1">
                          <div className="flex items-center gap-2">
                            <span className={isDeaf ? 'text-brand-800' : 'text-emerald-800'}>
                              {isDeaf ? 'Deaf Signer (Sign-to-Speech)' : isHearing ? 'Hearing Speaker (Voice STT)' : 'System'}
                            </span>
                            {msg.lang && msg.sender_role !== 'system' && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 uppercase">
                                {msg.lang}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-normal text-slate-400">
                            {new Date(msg.timestamp).toLocaleTimeString()}
                          </span>
                        </div>

                        {msg.raw_content && msg.input_type === 'sign_ai' && (
                          <div className="text-[11px] font-mono text-brand-600 mb-1">
                            Extracted Glosses: [{msg.raw_content}]
                          </div>
                        )}

                        <p className="text-sm font-semibold text-slate-800">
                          {msg.final_content}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="h-full flex items-center justify-center p-12 text-slate-400 text-sm">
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
