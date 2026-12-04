import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Hand,
  Mic,
  Info,
  Sparkles,
  Server
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import GoogleAuthButton from './GoogleAuthButton';
import ServerConfigModal from './ServerConfigModal';
import { BrandLogo } from './BrandLogo';
import { AuthBackdropScene, AuthPanelIllustration } from './AuthBackdropArt';

export const AuthModal = ({ isOpen, onClose, initialMode = 'login', onSuccess }) => {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('deaf_user');
  const [error, setError] = useState(null);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverModalOpen, setServerModalOpen] = useState(false);

  const { login, register, googleLogin, continueAsGuest } = useAuth();
  const { t } = useLanguage();

  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError(null);
      setForgotNotice(false);
    }
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      const firstInput = dialogRef.current?.querySelector('input, button:not([data-close-btn])');
      if (firstInput) firstInput.focus();
    }, 30);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        try {
          previousFocusRef.current.focus({ preventScroll: true });
        } catch {
          previousFocusRef.current.focus();
        }
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isGmailValid = (val) => /^[^\s@]+@gmail\.com$/i.test(val);
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isPasswordValid = hasMinLength && hasUppercase && hasLowercase && hasNumber;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setForgotNotice(false);

    if (mode === 'register') {
      if (!isGmailValid(email)) {
        setError(t.auth.gmailOnlyErr);
        return;
      }
      if (!isPasswordValid) {
        setError(`${t.auth.passMin}, ${t.auth.passUpper}, ${t.auth.passLower}, ${t.auth.passNum}`);
        return;
      }
    }

    setIsLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ full_name: fullName, email, password, role });
      }
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Authentication error. Please check your credentials.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestAccess = () => {
    continueAsGuest(role, fullName || 'Demo User', email || 'demo@signbridge.ai');
    if (onSuccess) onSuccess();
    onClose();
  };

  const handleToggleMode = (newMode) => {
    setError(null);
    setForgotNotice(false);
    setMode(newMode);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#070B1A]/55 backdrop-blur-md transition-opacity duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <AuthBackdropScene />

        <div
          ref={dialogRef}
          className="relative z-10 w-full max-w-[960px] max-h-[90vh] bg-white rounded-[24px] border border-[#E1E7FB] shadow-2xl overflow-hidden flex flex-col md:flex-row animate-modal-entry"
        >
          <div className="absolute top-4 right-4 z-30 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setServerModalOpen(true)}
              className="w-9 h-9 rounded-xl bg-[#F5F7FF] border border-[#E1E7FB] text-[#475569] hover:text-[#2F55E6] hover:bg-[#EEF0FF] flex items-center justify-center transition-colors"
              title="Configure Backend Server URL"
              aria-label="Configure Backend Server URL"
            >
              <Server className="w-4 h-4" />
            </button>
            <button
              type="button"
              data-close-btn="true"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-[#F5F7FF] border border-[#E1E7FB] text-[#475569] hover:text-[#0F172A] hover:bg-[#EEF0FF] flex items-center justify-center transition-colors"
              aria-label={t.auth.closeModal}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Left 40%: Brand Panel */}
          <div
            className="hidden md:flex md:w-[40%] shrink-0 flex-col justify-between p-8 text-white relative overflow-hidden"
            style={{
              background: 'linear-gradient(155deg, #0F172A 0%, #1B2A8F 55%, #2F55E6 100%)',
            }}
          >
            <div className="space-y-4">
              <BrandLogo variant="horizontal" theme="dark" size="sm" />
              <p className="text-[15px] text-[#E0E7FF] leading-relaxed">
                {t.auth.brandLine}
              </p>
            </div>

            <div className="my-6">
              <AuthPanelIllustration />
            </div>

            <div className="px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-[12px] font-semibold text-[#CCFBF1] text-center">
              {t.auth.brandBadge}
            </div>
          </div>

          {/* Right 60%: Clean White & Light Blue Form */}
          <div className="w-full md:w-[60%] max-h-[90vh] overflow-y-auto p-6 sm:p-8 lg:p-10 space-y-5 bg-white text-[#0F172A]">
            <div className="md:hidden pr-20">
              <BrandLogo variant="horizontal" theme="light" size="sm" />
            </div>

            <div className="pr-20">
              <h2 id="auth-modal-title" className="font-display text-2xl sm:text-[26px] font-extrabold text-[#0F172A] tracking-tight">
                {mode === 'login' ? t.auth.loginTitle : t.auth.registerTitle}
              </h2>
              <p className="text-sm text-[#475569] mt-1 leading-relaxed">
                {mode === 'login' ? t.auth.loginSubtitle : t.auth.registerSubtitle}
              </p>
            </div>

            {/* Quick Demo Mode Banner */}
            <div className="p-3 rounded-2xl bg-[#E6FAF7]/70 border border-[#0EA5A0]/30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-left">
                <div className="p-1.5 rounded-xl bg-[#0EA5A0] text-white shrink-0">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0F172A] leading-none">Instant Access (Demo Mode)</p>
                  <p className="text-[11px] text-[#475569] mt-0.5">Try camera, ASL &amp; BdSL signs immediately</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleGuestAccess}
                className="px-3.5 py-2 rounded-xl bg-[#0EA5A0] hover:bg-[#0D9488] text-white font-extrabold text-xs shrink-0 shadow-xs active:scale-95 transition-all"
              >
                Start Demo
              </button>
            </div>

            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col gap-2 text-rose-700 text-xs font-semibold" role="alert">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={handleGuestAccess}
                  className="self-start text-[11px] font-bold text-[#0F766E] hover:underline"
                >
                  Continue in Demo Mode instead →
                </button>
              </div>
            )}

            {forgotNotice && (
              <div className="p-3.5 rounded-2xl bg-[#EEF0FF] border border-[#D9DDFB] flex items-start gap-3 text-[#3730A3] text-xs font-medium" role="status">
                <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#4F46E5]" />
                <span>{t.auth.forgotNotice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              {mode === 'register' && (
                <div className="space-y-4 animate-smooth-expand">
                  <div>
                    <label htmlFor="modal-fullname" className="block text-xs font-bold text-[#334155] uppercase tracking-wider mb-1.5">
                      {t.auth.fullName}
                    </label>
                    <div className="relative flex items-center">
                      <User className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                      <input
                        id="modal-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={t.auth.fullNamePlaceholder}
                        className="w-full pl-11 pr-4 py-3 text-sm rounded-2xl border border-[#CBD5E1] focus:border-[#2F55E6] text-[#0F172A] bg-[#F5F7FF] placeholder:text-slate-400 transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-bold text-[#334155] uppercase tracking-wider mb-1.5">
                      {t.auth.primaryRole}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setRole('deaf_user')}
                        aria-pressed={role === 'deaf_user'}
                        className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                          role === 'deaf_user'
                            ? 'border-[#2F55E6] bg-[#EEF0FF] text-[#0F172A] ring-2 ring-[#2F55E6]/20'
                            : 'border-[#E1E7FB] bg-[#F5F7FF] text-[#475569] hover:border-[#818CF8]'
                        }`}
                      >
                        <div className="p-2 rounded-xl bg-white text-[#2F55E6] shrink-0 shadow-2xs">
                          <Hand className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-[#0F172A]">{t.auth.deafSigner}</span>
                          <span className="block text-[11px] text-[#475569] truncate">{t.auth.deafSignerDesc}</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRole('hearing_user')}
                        aria-pressed={role === 'hearing_user'}
                        className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                          role === 'hearing_user'
                            ? 'border-[#0EA5A0] bg-[#E6FAF7] text-[#0F172A] ring-2 ring-[#0EA5A0]/20'
                            : 'border-[#E1E7FB] bg-[#F5F7FF] text-[#475569] hover:border-[#0EA5A0]/60'
                        }`}
                      >
                        <div className="p-2 rounded-xl bg-white text-[#0F766E] shrink-0 shadow-2xs">
                          <Mic className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-[#0F172A]">{t.auth.hearingSpeaker}</span>
                          <span className="block text-[11px] text-[#475569] truncate">{t.auth.hearingSpeakerDesc}</span>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="modal-email" className="block text-xs font-bold text-[#334155] uppercase tracking-wider mb-1.5">
                  {t.auth.email}
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                  <input
                    id="modal-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.auth.emailPlaceholder}
                    autoComplete="email"
                    className="w-full pl-11 pr-4 py-3 text-sm rounded-2xl border border-[#CBD5E1] focus:border-[#2F55E6] text-[#0F172A] bg-[#F5F7FF] placeholder:text-slate-400 transition-all outline-none"
                  />
                </div>
                {mode === 'register' && email && !isGmailValid(email) && (
                  <p className="text-[11px] text-rose-600 mt-1.5 ml-1 font-semibold">✕ {t.auth.gmailOnlyErr}</p>
                )}
                {mode === 'register' && email && isGmailValid(email) && (
                  <p className="text-[11px] text-emerald-700 mt-1.5 ml-1 font-semibold">✓ {t.auth.gmailOnlyOk}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="modal-password" className="block text-xs font-bold text-[#334155] uppercase tracking-wider">
                    {t.auth.password}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setForgotNotice(true)}
                      className="text-xs font-semibold text-[#2F55E6] hover:underline transition-colors"
                    >
                      {t.auth.forgotPassword}
                    </button>
                  )}
                </div>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                  <input
                    id="modal-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="w-full pl-11 pr-11 py-3 text-sm rounded-2xl border border-[#CBD5E1] focus:border-[#2F55E6] text-[#0F172A] bg-[#F5F7FF] placeholder:text-slate-400 transition-all outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 absolute right-3 transition-colors"
                    aria-label={showPassword ? t.auth.hidePass : t.auth.showPass}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {mode === 'register' && password && (
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1 ml-1">
                    <p className={`text-[11px] font-semibold ${hasMinLength ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {hasMinLength ? '✓' : '✕'} {t.auth.passMin}
                    </p>
                    <p className={`text-[11px] font-semibold ${hasUppercase ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {hasUppercase ? '✓' : '✕'} {t.auth.passUpper}
                    </p>
                    <p className={`text-[11px] font-semibold ${hasLowercase ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {hasLowercase ? '✓' : '✕'} {t.auth.passLower}
                    </p>
                    <p className={`text-[11px] font-semibold ${hasNumber ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {hasNumber ? '✓' : '✕'} {t.auth.passNum}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 px-4 rounded-2xl sb-accent-btn font-extrabold text-sm sm:text-base transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 active:scale-[0.99]"
                >
                  {isLoading ? (
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <span>{mode === 'login' ? t.auth.submitLogin : t.auth.submitRegister}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="text-center">
              {mode === 'login' ? (
                <p className="text-xs sm:text-sm text-[#475569]">
                  {t.auth.noAccount}{' '}
                  <button
                    type="button"
                    onClick={() => handleToggleMode('register')}
                    className="font-bold text-[#2F55E6] hover:underline ml-1"
                  >
                    {t.auth.submitRegister}
                  </button>
                </p>
              ) : (
                <p className="text-xs sm:text-sm text-[#475569]">
                  {t.auth.hasAccount}{' '}
                  <button
                    type="button"
                    onClick={() => handleToggleMode('login')}
                    className="font-bold text-[#2F55E6] hover:underline ml-1"
                  >
                    {t.auth.submitLogin}
                  </button>
                </p>
              )}
            </div>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-[#E1E7FB]" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {t.auth.orContinue}
                </span>
              </div>
            </div>

            <GoogleAuthButton
              mode={mode}
              role={role}
              theme="light"
              disabled={isLoading}
              onSuccess={async (authData) => {
                setError(null);
                setIsLoading(true);
                try {
                  await googleLogin(authData);
                  if (onSuccess) onSuccess();
                  onClose();
                } catch (err) {
                  setError(err.response?.data?.message || err.message || 'Google Sign-In failed.');
                } finally {
                  setIsLoading(false);
                }
              }}
              onError={(errMsg) => setError(errMsg)}
            />
          </div>
        </div>
      </div>

      <ServerConfigModal
        isOpen={serverModalOpen}
        onClose={() => setServerModalOpen(false)}
      />
    </>
  );
};

export default AuthModal;
