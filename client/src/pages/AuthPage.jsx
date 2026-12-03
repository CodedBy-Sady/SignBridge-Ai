import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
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
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import GoogleAuthButton from '../components/GoogleAuthButton';
import { BrandLogo } from '../components/BrandLogo';
import { AuthBackdropScene, AuthPanelIllustration } from '../components/AuthBackdropArt';

export const AuthPage = ({ initialMode = 'login' }) => {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('deaf_user');
  const [error, setError] = useState(null);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { login, register, googleLogin } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMode(initialMode);
    setError(null);
    setForgotNotice(false);
  }, [initialMode]);

  const redirectPath = location.state?.from?.pathname || '/communicate';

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
      navigate(redirectPath);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Authentication error. Please check your credentials.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleMode = (newMode) => {
    setError(null);
    setForgotNotice(false);
    setMode(newMode);
  };

  return (
    <main id="main-content" className="relative min-h-[calc(100vh-78px)] sb-page-bg flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <AuthBackdropScene />

      <div className="relative z-10 w-full max-w-[960px] bg-[#0E1030] rounded-[24px] border border-white/15 shadow-2xl overflow-hidden flex flex-col md:flex-row animate-modal-entry">
        {/* Left 40%: Brand Panel */}
        <div
          className="hidden md:flex md:w-[40%] shrink-0 flex-col justify-between p-8 border-r border-white/10"
          style={{
            background:
              'radial-gradient(420px 320px at 15% 10%, rgba(94, 234, 212, 0.14), transparent 65%), radial-gradient(420px 320px at 90% 95%, rgba(192, 132, 252, 0.16), transparent 65%), #090B22',
          }}
        >
          <div className="space-y-4">
            <Link to="/" className="inline-flex rounded-xl">
              <BrandLogo variant="horizontal" theme="dark" size="sm" />
            </Link>
            <p className="text-[15px] text-[#B4B9DC] leading-relaxed">
              {t.auth.brandLine}
            </p>
          </div>

          <div className="my-6">
            <AuthPanelIllustration />
          </div>

          <div className="px-3.5 py-2.5 rounded-xl bg-[#0E1030]/90 border border-white/10 text-[12px] font-semibold text-[#5EEAD4] text-center">
            {t.auth.brandBadge}
          </div>
        </div>

        {/* Right 60%: Form */}
        <div className="w-full md:w-[60%] p-6 sm:p-8 lg:p-10 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="md:hidden">
              <BrandLogo variant="horizontal" theme="dark" size="sm" />
            </div>
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B4B9DC] hover:text-[#5EEAD4] ml-auto">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.auth.backHome}</span>
            </Link>
          </div>

          <div>
            <h1 className="font-display text-2xl sm:text-[26px] font-extrabold text-white tracking-tight">
              {mode === 'login' ? t.auth.loginTitle : t.auth.registerTitle}
            </h1>
            <p className="text-sm text-[#B4B9DC] mt-1 leading-relaxed">
              {mode === 'login' ? t.auth.loginSubtitle : t.auth.registerSubtitle}
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-400/40 flex items-start gap-3 text-rose-200 text-xs font-semibold" role="alert">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {forgotNotice && (
            <div className="p-3.5 rounded-2xl bg-[#818CF8]/15 border border-[#818CF8]/40 flex items-start gap-3 text-[#E2E8F0] text-xs font-medium" role="status">
              <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#5EEAD4]" />
              <span>{t.auth.forgotNotice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            {mode === 'register' && (
              <div className="space-y-4 animate-smooth-expand">
                <div>
                  <label htmlFor="page-fullname" className="block text-xs font-bold text-[#B4B9DC] uppercase tracking-wider mb-1.5">
                    {t.auth.fullName}
                  </label>
                  <div className="relative flex items-center">
                    <User className="w-4 h-4 text-[#B4B9DC] absolute left-4 pointer-events-none" />
                    <input
                      id="page-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.auth.fullNamePlaceholder}
                      className="w-full pl-11 pr-4 py-3 text-sm rounded-2xl border border-white/15 focus:border-[#5EEAD4] text-white bg-[#070816] placeholder:text-[#B4B9DC]/50 transition-all outline-none"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold text-[#B4B9DC] uppercase tracking-wider mb-1.5">
                    {t.auth.primaryRole}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('deaf_user')}
                      aria-pressed={role === 'deaf_user'}
                      className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                        role === 'deaf_user'
                          ? 'border-[#818CF8] bg-[#818CF8]/15 text-white'
                          : 'border-white/15 bg-[#070816] text-[#B4B9DC] hover:border-white/30'
                      }`}
                    >
                      <div className="p-2 rounded-xl bg-[#818CF8]/20 text-[#818CF8] shrink-0">
                        <Hand className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-xs font-bold text-white">{t.auth.deafSigner}</span>
                        <span className="block text-[11px] text-[#B4B9DC] truncate">{t.auth.deafSignerDesc}</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRole('hearing_user')}
                      aria-pressed={role === 'hearing_user'}
                      className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                        role === 'hearing_user'
                          ? 'border-[#5EEAD4] bg-[#5EEAD4]/15 text-white'
                          : 'border-white/15 bg-[#070816] text-[#B4B9DC] hover:border-white/30'
                      }`}
                    >
                      <div className="p-2 rounded-xl bg-[#5EEAD4]/20 text-[#5EEAD4] shrink-0">
                        <Mic className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-xs font-bold text-white">{t.auth.hearingSpeaker}</span>
                        <span className="block text-[11px] text-[#B4B9DC] truncate">{t.auth.hearingSpeakerDesc}</span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="page-email" className="block text-xs font-bold text-[#B4B9DC] uppercase tracking-wider mb-1.5">
                {t.auth.email}
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-[#B4B9DC] absolute left-4 pointer-events-none" />
                <input
                  id="page-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  autoComplete="email"
                  className="w-full pl-11 pr-4 py-3 text-sm rounded-2xl border border-white/15 focus:border-[#5EEAD4] text-white bg-[#070816] placeholder:text-[#B4B9DC]/50 transition-all outline-none"
                />
              </div>
              {mode === 'register' && email && !isGmailValid(email) && (
                <p className="text-[11px] text-rose-400 mt-1.5 ml-1 font-semibold">✕ {t.auth.gmailOnlyErr}</p>
              )}
              {mode === 'register' && email && isGmailValid(email) && (
                <p className="text-[11px] text-[#5EEAD4] mt-1.5 ml-1 font-semibold">✓ {t.auth.gmailOnlyOk}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="page-password" className="block text-xs font-bold text-[#B4B9DC] uppercase tracking-wider">
                  {t.auth.password}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setForgotNotice(true)}
                    className="text-xs font-semibold text-[#5EEAD4] hover:underline transition-colors"
                  >
                    {t.auth.forgotPassword}
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-[#B4B9DC] absolute left-4 pointer-events-none" />
                <input
                  id="page-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className="w-full pl-11 pr-11 py-3 text-sm rounded-2xl border border-white/15 focus:border-[#5EEAD4] text-white bg-[#070816] placeholder:text-[#B4B9DC]/50 transition-all outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1.5 text-[#B4B9DC] hover:text-white absolute right-3 transition-colors"
                  aria-label={showPassword ? t.auth.hidePass : t.auth.showPass}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {mode === 'register' && password && (
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1 ml-1">
                  <p className={`text-[11px] font-semibold ${hasMinLength ? 'text-[#5EEAD4]' : 'text-[#B4B9DC]/60'}`}>
                    {hasMinLength ? '✓' : '✕'} {t.auth.passMin}
                  </p>
                  <p className={`text-[11px] font-semibold ${hasUppercase ? 'text-[#5EEAD4]' : 'text-[#B4B9DC]/60'}`}>
                    {hasUppercase ? '✓' : '✕'} {t.auth.passUpper}
                  </p>
                  <p className={`text-[11px] font-semibold ${hasLowercase ? 'text-[#5EEAD4]' : 'text-[#B4B9DC]/60'}`}>
                    {hasLowercase ? '✓' : '✕'} {t.auth.passLower}
                  </p>
                  <p className={`text-[11px] font-semibold ${hasNumber ? 'text-[#5EEAD4]' : 'text-[#B4B9DC]/60'}`}>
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
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-[#070816] border-t-transparent" />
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
              <p className="text-xs sm:text-sm text-[#B4B9DC]">
                {t.auth.noAccount}{' '}
                <button
                  type="button"
                  onClick={() => handleToggleMode('register')}
                  className="font-bold text-[#5EEAD4] hover:underline ml-1"
                >
                  {t.auth.submitRegister}
                </button>
              </p>
            ) : (
              <p className="text-xs sm:text-sm text-[#B4B9DC]">
                {t.auth.hasAccount}{' '}
                <button
                  type="button"
                  onClick={() => handleToggleMode('login')}
                  className="font-bold text-[#5EEAD4] hover:underline ml-1"
                >
                  {t.auth.submitLogin}
                </button>
              </p>
            )}
          </div>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[#0E1030] px-4 text-xs font-semibold text-[#B4B9DC] uppercase tracking-wider">
                {t.auth.orContinue}
              </span>
            </div>
          </div>

          <GoogleAuthButton
            mode={mode}
            role={role}
            theme="dark"
            disabled={isLoading}
            onSuccess={async (authData) => {
              setError(null);
              setIsLoading(true);
              try {
                await googleLogin(authData);
                navigate(redirectPath);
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
    </main>
  );
};

export default AuthPage;
