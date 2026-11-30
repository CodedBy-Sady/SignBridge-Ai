import React, { useState } from 'react';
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
  Sparkles,
  Server
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GoogleAuthButton from './GoogleAuthButton';
import ServerConfigModal from './ServerConfigModal';

export const AuthModal = ({ isOpen, onClose, initialMode = 'login', onSuccess }) => {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('deaf_user');
  
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [serverModalOpen, setServerModalOpen] = useState(false);

  const { login, register, googleLogin, continueAsGuest } = useAuth();

  if (!isOpen) return null;

  // Validation helpers
  const isGmailValid = (val) => /^[^\s@]+@gmail\.com$/i.test(val);
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isPasswordValid = hasMinLength && hasUppercase && hasLowercase && hasNumber;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Client-side validation for register mode
    if (mode === 'register') {
      if (!isGmailValid(email)) {
        setError('Only @gmail.com email addresses are allowed.');
        return;
      }
      if (!isPasswordValid) {
        setError('Password must be at least 8 characters with uppercase, lowercase, and a number.');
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
    continueAsGuest(role, fullName || 'Soliman Sady (Demo)', email || 'sady@signbridge.ai');
    if (onSuccess) onSuccess();
    onClose();
  };

  const handleToggleMode = (newMode) => {
    setError(null);
    setMode(newMode);
  };

  return (
    <>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-md transition-opacity duration-300"
        role="dialog"
        aria-modal="true"
      >
        <div className="relative w-full max-w-[560px] bg-white rounded-3xl shadow-2xl shadow-slate-950/20 border border-slate-200 overflow-hidden animate-modal-entry transition-all duration-300 max-h-[92vh] flex flex-col">
          
          {/* Header Bar */}
          <div className="flex items-center justify-between px-6 sm:px-8 pt-6 pb-4 border-b border-slate-100 bg-gradient-to-b from-slate-50/80 to-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-600 to-sky-400 text-white flex items-center justify-center shadow-md shadow-brand-500/20 shrink-0">
                <span className="text-xl">🤝</span>
              </div>
              <div className="text-left">
                <h2 className="font-black text-lg sm:text-xl text-slate-900 tracking-tight leading-snug">
                  {mode === 'login' ? 'Sign In to SignBridge' : 'Create Free Account'}
                </h2>
                <p className="text-xs text-slate-500">
                  {mode === 'login' 
                    ? 'Access your two-way sign & speech translation' 
                    : 'Start real-time accessible communication'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setServerModalOpen(true)}
                className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                title="Configure Backend Server IP"
              >
                <Server className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="px-6 sm:px-8 py-5 space-y-4 overflow-y-auto">
            
            {/* Quick Demo Mode Banner */}
            <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-sky-500/10 border border-emerald-300/60 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-left">
                <div className="p-1.5 rounded-xl bg-emerald-600 text-white shrink-0">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 leading-none">Instant Access (Demo Mode)</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Explore full camera, ASL & BdSL 60 signs without typing credentials</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleGuestAccess}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shrink-0 shadow-xs active:scale-95 transition-all"
              >
                Start Demo
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col gap-2 text-rose-700 text-xs font-semibold animate-fadeIn text-left">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={handleGuestAccess}
                  className="self-start text-[11px] font-bold text-emerald-700 hover:underline"
                >
                  👉 Continue in Offline Demo Mode instead
                </button>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
              
              {mode === 'register' && (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Full Name
                    </label>
                    <div className="relative flex items-center">
                      <User className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Soliman Hossen Sady"
                        className="w-full pl-11 pr-4 py-3 text-sm rounded-2xl border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 text-slate-900 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Primary Role
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRole('deaf_user')}
                        className={`p-2.5 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                          role === 'deaf_user'
                            ? 'border-brand-600 bg-brand-50 text-brand-900 ring-2 ring-brand-500/20 shadow-xs'
                            : 'border-slate-200 text-slate-600 bg-white'
                        }`}
                      >
                        <div className="p-1.5 rounded-xl bg-brand-100 text-brand-600 shrink-0">
                          <Hand className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900">Deaf Signer</span>
                          <span className="block text-[10px] text-slate-500">Webcam gestures</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRole('hearing_user')}
                        className={`p-2.5 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                          role === 'hearing_user'
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20 shadow-xs'
                            : 'border-slate-200 text-slate-600 bg-white'
                        }`}
                      >
                        <div className="p-1.5 rounded-xl bg-emerald-100 text-emerald-600 shrink-0">
                          <Mic className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900">Hearing Speaker</span>
                          <span className="block text-[10px] text-slate-500">Voice microphone</span>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* EMAIL */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="solimansady987@gmail.com"
                    autoComplete="email"
                    className="w-full pl-11 pr-4 py-3 text-sm rounded-2xl border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 text-slate-900 outline-none"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Password
                  </label>
                </div>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="w-full pl-11 pr-11 py-3 text-sm rounded-2xl border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 text-slate-900 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 absolute right-3.5"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-brand-600 to-sky-600 hover:from-brand-700 hover:to-sky-700 text-white font-extrabold text-sm shadow-md shadow-brand-500/25 transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 active:scale-[0.99]"
                >
                  {isLoading ? (
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Toggle Mode */}
            <div className="text-center pt-0.5">
              <p className="text-xs text-slate-600">
                {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => handleToggleMode(mode === 'login' ? 'register' : 'login')}
                  className="font-bold text-brand-600 hover:text-brand-700 hover:underline"
                >
                  {mode === 'login' ? 'Create Account' : 'Sign In'}
                </button>
              </p>
            </div>

            {/* DIVIDER */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-center">
                <span className="bg-white px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  or sign in with
                </span>
              </div>
            </div>

            {/* GOOGLE SIGN IN */}
            <div>
              <GoogleAuthButton
                mode={mode}
                role={role}
                disabled={isLoading}
                onSuccess={async (authData) => {
                  setError(null);
                  setIsLoading(true);
                  try {
                    await googleLogin(authData);
                    if (onSuccess) onSuccess();
                    onClose();
                  } catch (err) {
                    setError('Google Sign-In failed.');
                  } finally {
                    setIsLoading(false);
                  }
                }}
                onError={(errMsg) => setError(errMsg)}
              />
            </div>

          </div>

        </div>
      </div>

      {/* Server Config Modal */}
      <ServerConfigModal 
        isOpen={serverModalOpen} 
        onClose={() => setServerModalOpen(false)} 
      />
    </>
  );
};

export default AuthModal;
