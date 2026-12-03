import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import GuidedDemo from '../components/GuidedDemo';

export const LandingPage = ({ onOpenAuth }) => {
  const { isAuthenticated, updateUserRole } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleStartLive = () => {
    if (isAuthenticated) {
      navigate('/communicate');
    } else {
      onOpenAuth('login');
    }
  };

  const handleRoleStart = (role) => {
    if (updateUserRole) {
      updateUserRole(role);
    }
    handleStartLive();
  };

  const handleTryDemo = () => {
    const demoEl = document.getElementById('demo');
    if (demoEl) {
      demoEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main id="main-content" className="flex flex-col min-h-screen bg-[#070816] text-white">
      {/* =========================================================================
          HERO SECTION
          ========================================================================= */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-18 sm:pb-24 border-b border-white/10 sb-page-bg">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center relative z-10">
          {/* 1. Pill Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-white/15 bg-[#0E1030] text-[13px] sm:text-[14px] font-semibold text-[#B4B9DC] mb-6">
            <span className="w-2 h-2 rounded-full bg-[#5EEAD4] animate-pulse" aria-hidden="true" />
            <span>{t.hero.badge}</span>
          </div>

          {/* 2. H1 */}
          <h1 className="font-display text-[36px] sm:text-[52px] lg:text-[62px] font-extrabold tracking-[-0.03em] leading-[1.1] heading-balance max-w-[960px]">
            <span className="text-white block">{t.hero.h1Line1}</span>
            <span className="sb-gradient-text block">{t.hero.h1Line2}</span>
          </h1>

          {/* 3. Subtitle */}
          <p className="mt-6 text-[17px] sm:text-[19px] text-[#B4B9DC] max-w-[680px] leading-[1.65]">
            {t.hero.subtitle}
          </p>

          {/* 4. Hero CTA Row (Task 1) */}
          <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 w-full sm:w-auto">
            {/* A) Open live conversation */}
            <button
              type="button"
              onClick={handleStartLive}
              className="w-full sm:w-auto min-h-[56px] px-6 sm:px-7 rounded-2xl sb-accent-btn font-extrabold text-[15px] sm:text-[16px] flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#070816] text-white text-[11px] font-extrabold tracking-wider uppercase">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" aria-hidden="true" />
                {t.hero.livePill}
              </span>
              <span>{t.hero.primaryCta}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-5 h-5 shrink-0">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>

            {/* B) Try the demo (dark outlined with animated waveform icon) */}
            <button
              type="button"
              onClick={handleTryDemo}
              className="w-full sm:w-auto min-h-[56px] px-7 rounded-2xl border border-white/20 bg-[#0E1030] hover:bg-[#141740] hover:border-[#5EEAD4]/60 text-white font-bold text-[15px] sm:text-[16px] flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <svg viewBox="0 0 24 20" className="w-5 h-5 text-[#5EEAD4] shrink-0" fill="currentColor" aria-hidden="true">
                <rect className="sb-wave-bar" x="1" y="6" width="3" height="8" rx="1.5" />
                <rect className="sb-wave-bar sb-wave-bar-2" x="6" y="2" width="3" height="16" rx="1.5" fill="#818CF8" />
                <rect className="sb-wave-bar sb-wave-bar-3" x="11" y="4" width="3" height="12" rx="1.5" />
                <rect className="sb-wave-bar sb-wave-bar-4" x="16" y="1" width="3" height="18" rx="1.5" fill="#C084FC" />
                <rect className="sb-wave-bar sb-wave-bar-5" x="21" y="6" width="3" height="8" rx="1.5" />
              </svg>
              <span>{t.hero.secondaryCta}</span>
            </button>
          </div>

          {/* 5. Animated Bridge Scene Frame */}
          <div className="w-full max-w-[1120px] mt-12 rounded-[24px] sb-surface p-4 sm:p-6 pb-2 sb-card-shadow sb-scene">
            <svg
              viewBox="0 0 1000 420"
              width="100%"
              role="img"
              aria-label="Animation: a person signing on the left, an AI bridge in the middle, and a listening person on the right"
              style={{ display: 'block', height: 'auto' }}
            >
              <defs>
                <linearGradient id="arc" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#5EEAD4" />
                  <stop offset="0.5" stopColor="#818CF8" />
                  <stop offset="1" stopColor="#C084FC" />
                </linearGradient>
                <linearGradient id="pa" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#4F46E5" />
                  <stop offset="1" stopColor="#818CF8" />
                </linearGradient>
                <linearGradient id="pb" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#0D9488" />
                  <stop offset="1" stopColor="#5EEAD4" />
                </linearGradient>
                <radialGradient id="floor" cx="0.5" cy="0.5" r="0.5">
                  <stop offset="0" stopColor="#818CF8" stopOpacity="0.35" />
                  <stop offset="1" stopColor="#818CF8" stopOpacity="0" />
                </radialGradient>
              </defs>

              <ellipse cx="170" cy="392" rx="130" ry="16" fill="url(#floor)" />
              <ellipse cx="830" cy="392" rx="130" ry="16" fill="url(#floor)" />

              <path d="M262 170 Q500 -30 738 170" fill="none" stroke="url(#arc)" strokeWidth="3" opacity="0.35" />
              <path className="flow" d="M262 170 Q500 -30 738 170" fill="none" stroke="url(#arc)" strokeWidth="4" strokeLinecap="round" />

              <g className="bob">
                <circle className="ring" cx="500" cy="62" r="34" fill="none" stroke="#C084FC" strokeWidth="2" />
                <circle className="ring2" cx="500" cy="62" r="34" fill="none" stroke="#5EEAD4" strokeWidth="2" />
                <circle cx="500" cy="62" r="34" fill="#070816" stroke="url(#arc)" strokeWidth="3" />
                <text x="500" y="70" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="800" fill="#FFFFFF">AI</text>
              </g>

              <g className="chipL">
                <rect x="262" y="214" width="166" height="40" rx="12" fill="#070816" stroke="#818CF8" strokeOpacity="0.55" />
                <text x="345" y="240" textAnchor="middle" fontFamily="JetBrains Mono, sans-serif" fontSize="14" fill="#B4B9DC">{t.hero.chipSign}</text>
              </g>
              <g className="chipR">
                <rect x="505" y="214" width="265" height="40" rx="12" fill="#070816" stroke="#5EEAD4" strokeOpacity="0.55" />
                <text x="637" y="240" textAnchor="middle" fontFamily="Plus Jakarta Sans, Hind Siliguri, sans-serif" fontSize="14" fill="#5EEAD4">{t.hero.chipVoice}</text>
              </g>

              {/* Signer */}
              <g>
                <rect x="100" y="215" width="140" height="170" rx="62" fill="url(#pa)" />
                <circle cx="170" cy="150" r="42" fill="#E8EEFF" />
                <path d="M130 138 Q170 96 210 138" fill="#1E1B4B" />
                <circle cx="156" cy="156" r="3.5" fill="#1E1B4B" />
                <circle cx="184" cy="156" r="3.5" fill="#1E1B4B" />
                <path d="M160 172 Q170 180 180 172" fill="none" stroke="#1E1B4B" strokeWidth="3" strokeLinecap="round" />
                <g className="wave">
                  <path d="M224 250 L276 170" stroke="#E8EEFF" strokeWidth="22" strokeLinecap="round" />
                  <circle cx="282" cy="158" r="22" fill="#E8EEFF" />
                  <path d="M268 142 L262 118M280 138 L280 112M292 140 L298 116M302 150 L316 130" stroke="#E8EEFF" strokeWidth="8" strokeLinecap="round" />
                </g>
                <g className="wave2">
                  <path d="M118 262 L96 318" stroke="#E8EEFF" strokeWidth="20" strokeLinecap="round" />
                  <circle cx="92" cy="328" r="18" fill="#E8EEFF" />
                </g>
              </g>

              {/* Listener */}
              <g>
                <rect x="760" y="215" width="140" height="170" rx="62" fill="url(#pb)" />
                <circle cx="830" cy="150" r="42" fill="#E6FAF7" />
                <path d="M790 138 Q830 96 870 138" fill="#0F4F55" />
                <circle cx="816" cy="156" r="3.5" fill="#0F4F55" />
                <circle cx="844" cy="156" r="3.5" fill="#0F4F55" />
                <path d="M820 170 Q830 180 840 170" fill="none" stroke="#0F4F55" strokeWidth="3" strokeLinecap="round" />
                <path d="M788 150 A42 42 0 0 1 872 150" fill="none" stroke="#5EEAD4" strokeWidth="5" strokeLinecap="round" opacity="0.9" />
                <rect x="780" y="146" width="12" height="30" rx="6" fill="#5EEAD4" />
                <path className="snd1" d="M760 130 Q744 150 760 170" fill="none" stroke="#5EEAD4" strokeWidth="4" strokeLinecap="round" />
                <path className="snd2" d="M744 118 Q720 150 744 182" fill="none" stroke="#5EEAD4" strokeWidth="4" strokeLinecap="round" />
                <path className="snd3" d="M728 106 Q696 150 728 194" fill="none" stroke="#5EEAD4" strokeWidth="4" strokeLinecap="round" />
              </g>

              <text x="170" y="412" textAnchor="middle" fontFamily="Plus Jakarta Sans, Hind Siliguri, sans-serif" fontSize="14" fontWeight="600" fill="#B4B9DC">{t.hero.signerLabel}</text>
              <text x="830" y="412" textAnchor="middle" fontFamily="Plus Jakarta Sans, Hind Siliguri, sans-serif" fontSize="14" fontWeight="600" fill="#5EEAD4">{t.hero.speakerLabel}</text>

              <g>
                <rect className="eq" x="472" y="300" width="8" height="40" rx="4" fill="#5EEAD4" />
                <rect className="eq" x="487" y="300" width="8" height="40" rx="4" fill="#818CF8" style={{ animationDelay: '0.2s' }} />
                <rect className="eq" x="502" y="300" width="8" height="40" rx="4" fill="#C084FC" style={{ animationDelay: '0.4s' }} />
                <rect className="eq" x="517" y="300" width="8" height="40" rx="4" fill="#5EEAD4" style={{ animationDelay: '0.6s' }} />
              </g>
            </svg>
          </div>

          {/* 6. Legend Row */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 sm:gap-9 text-[15px] font-semibold">
            <span className="flex items-center gap-2 text-[#B4B9DC]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#818CF8]" aria-hidden="true" />
              {t.hero.legendSign}
            </span>
            <span className="flex items-center gap-2 text-[#5EEAD4]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#5EEAD4]" aria-hidden="true" />
              {t.hero.legendSpeech}
            </span>
          </div>
        </div>
      </section>

      {/* BUILT WITH STRIP */}
      <section className="bg-[#0E1030] border-b border-white/10 py-8 px-6">
        <div className="mx-auto max-w-[1200px] flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          <span className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#5EEAD4]">
            {t.landing.builtWith}
          </span>
          <span className="font-display text-[16px] font-bold text-[#B4B9DC]">{t.landing.builtWithMediapipe}</span>
          <span className="font-display text-[16px] font-bold text-[#B4B9DC]">{t.landing.builtWithGemini}</span>
          <span className="font-display text-[16px] font-bold text-[#B4B9DC]">{t.landing.builtWithSpeech}</span>
          <span className="font-display text-[16px] font-bold text-[#B4B9DC]">{t.landing.builtWithWcag}</span>
        </div>
      </section>

      {/* OUR GOAL */}
      <section id="mission" className="bg-[#070816] py-16 sm:py-24 px-6 border-b border-white/10">
        <div className="mx-auto max-w-[1200px] grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          <div className="space-y-6">
            <span className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#5EEAD4]">
              {t.landing.goalEyebrow}
            </span>
            <h2 className="font-display text-[30px] sm:text-[42px] font-extrabold text-white leading-[1.14] heading-balance tracking-tight">
              {t.landing.goalHeading}
            </h2>
            <p className="text-[17px] text-[#B4B9DC] leading-[1.7]">
              {t.landing.goalBody}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <span className="px-4 py-2 rounded-full text-[14px] font-semibold bg-[#0E1030] border border-[#818CF8]/35 text-[#818CF8]">
                {t.landing.pillHeard}
              </span>
              <span className="px-4 py-2 rounded-full text-[14px] font-semibold bg-[#0E1030] border border-[#5EEAD4]/35 text-[#5EEAD4]">
                {t.landing.pillUnderstand}
              </span>
              <span className="px-4 py-2 rounded-full text-[14px] font-semibold bg-[#0E1030] border border-[#C084FC]/35 text-[#C084FC]">
                {t.landing.pillIndependent}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-5">
            <div className="sb-surface rounded-[22px] p-6 flex flex-col sm:flex-row lg:flex-row items-start gap-5">
              <div className="w-14 h-14 rounded-2xl bg-[#818CF8]/20 border border-[#818CF8]/40 text-[#818CF8] flex items-center justify-center shrink-0">
                <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-7 h-7">
                  <path d="M24 36V22a3 3 0 0 1 6 0v10M30 30V18a3 3 0 0 1 6 0v14M36 32V22a3 3 0 0 1 6 0v14M24 36a3 3 0 0 0-6 0v6c0 8 6 12 14 12s14-4 14-12v-8" />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-[20px] font-bold text-white mb-1">{t.landing.pillHeard}</h3>
                <p className="text-[15px] text-[#B4B9DC]">{t.landing.card1Desc}</p>
              </div>
            </div>

            <div className="sb-surface rounded-[22px] p-6 flex flex-col sm:flex-row lg:flex-row items-start gap-5">
              <div className="w-14 h-14 rounded-2xl bg-[#5EEAD4]/20 border border-[#5EEAD4]/40 text-[#5EEAD4] flex items-center justify-center shrink-0">
                <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-7 h-7">
                  <path d="M16 22h32M16 32h32M16 42h20" />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-[20px] font-bold text-white mb-1">{t.landing.pillUnderstand}</h3>
                <p className="text-[15px] text-[#B4B9DC]">{t.landing.card2Desc}</p>
              </div>
            </div>

            <div className="sb-surface rounded-[22px] p-6 flex flex-col sm:flex-row lg:flex-row items-start gap-5">
              <div className="w-14 h-14 rounded-2xl bg-[#C084FC]/20 border border-[#C084FC]/40 text-[#C084FC] flex items-center justify-center shrink-0">
                <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-7 h-7">
                  <circle cx="32" cy="22" r="7" />
                  <path d="M18 50c2-10 8-14 14-14s12 4 14 14" />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-[20px] font-bold text-white mb-1">{t.landing.pillIndependent}</h3>
                <p className="text-[15px] text-[#B4B9DC]">{t.landing.card3Desc}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS (3-STEP OVERVIEW) */}
      <section id="how" className="bg-[#070816] py-16 sm:py-24 px-6 border-b border-white/10">
        <div className="mx-auto max-w-[1200px] space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#818CF8]">
              {t.landing.howEyebrow}
            </span>
            <h2 className="font-display text-[28px] sm:text-[42px] font-extrabold text-white leading-[1.14] heading-balance tracking-tight">
              {t.landing.howHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="sb-surface rounded-[24px] p-8 space-y-4">
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">{t.landing.step1Tag}</span>
              <h3 className="font-display text-[22px] font-bold text-white">{t.landing.step1Title}</h3>
              <p className="text-[15px] text-[#B4B9DC] leading-relaxed">{t.landing.step1Desc}</p>
            </div>
            <div className="sb-surface rounded-[24px] p-8 space-y-4">
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#818CF8]">{t.landing.step2Tag}</span>
              <h3 className="font-display text-[22px] font-bold text-white">{t.landing.step2Title}</h3>
              <p className="text-[15px] text-[#B4B9DC] leading-relaxed">{t.landing.step2Desc}</p>
            </div>
            <div className="sb-surface rounded-[24px] p-8 space-y-4">
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#C084FC]">{t.landing.step3Tag}</span>
              <h3 className="font-display text-[22px] font-bold text-white">{t.landing.step3Title}</h3>
              <p className="text-[15px] text-[#B4B9DC] leading-relaxed">{t.landing.step3Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="bg-[#070816] py-16 sm:py-24 px-6 border-b border-white/10">
        <div className="mx-auto max-w-[1200px] space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#5EEAD4]">
              {t.landing.featuresEyebrow}
            </span>
            <h2 className="font-display text-[28px] sm:text-[42px] font-extrabold text-white leading-[1.14] heading-balance tracking-tight">
              {t.landing.featuresHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-[24px] p-8 sm:p-10 sb-surface border-[#5EEAD4]/30 flex flex-col justify-between space-y-6" style={{ background: 'radial-gradient(600px 300px at 0% 0%, rgba(94,234,212,0.12), transparent 65%), #0E1030' }}>
              <span className="text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">01</span>
              <div className="space-y-2">
                <h3 className="font-display text-[24px] sm:text-[28px] font-extrabold text-white">{t.landing.feat1Title}</h3>
                <p className="text-[16px] text-[#B4B9DC] leading-relaxed max-w-xl">{t.landing.feat1Desc}</p>
              </div>
            </div>

            <div className="rounded-[24px] p-8 sb-surface space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#818CF8]">02</span>
              <h3 className="font-display text-[22px] font-bold text-white">{t.landing.feat2Title}</h3>
              <p className="text-[15px] text-[#B4B9DC] leading-relaxed">{t.landing.feat2Desc}</p>
            </div>

            <div className="rounded-[24px] p-8 sb-surface space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#C084FC]">03</span>
              <h3 className="font-display text-[22px] font-bold text-white">{t.landing.feat3Title}</h3>
              <p className="text-[15px] text-[#B4B9DC] leading-relaxed">{t.landing.feat3Desc}</p>
            </div>

            <div className="rounded-[24px] p-8 sb-surface space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">04</span>
              <h3 className="font-display text-[22px] font-bold text-white">{t.landing.feat4Title}</h3>
              <p className="text-[15px] text-[#B4B9DC] leading-relaxed">{t.landing.feat4Desc}</p>
            </div>

            <div className="rounded-[24px] p-8 sb-surface space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#818CF8]">05</span>
              <h3 className="font-display text-[22px] font-bold text-white">{t.landing.feat5Title}</h3>
              <p className="text-[15px] text-[#B4B9DC] leading-relaxed">{t.landing.feat5Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* GUIDED INTERACTIVE DEMO (TASK 3) */}
      <GuidedDemo onOpenAuth={onOpenAuth} onStartLive={handleStartLive} />

      {/* USE CASES */}
      <section className="py-16 sm:py-24 px-6 border-t border-white/10 bg-[#070816]">
        <div className="mx-auto max-w-[1200px] space-y-12">
          <div className="max-w-[720px] space-y-3">
            <span className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#818CF8]">
              {t.landing.useCasesEyebrow}
            </span>
            <h2 className="font-display text-[28px] sm:text-[42px] font-extrabold text-white leading-[1.14] heading-balance tracking-tight">
              {t.landing.useCasesHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="sb-surface rounded-[20px] p-6 space-y-3">
              <h3 className="font-display text-[19px] font-bold text-white">{t.landing.uc1Title}</h3>
              <p className="text-[15px] text-[#B4B9DC] leading-relaxed">{t.landing.uc1Desc}</p>
            </div>
            <div className="sb-surface rounded-[20px] p-6 space-y-3">
              <h3 className="font-display text-[19px] font-bold text-white">{t.landing.uc2Title}</h3>
              <p className="text-[15px] text-[#B4B9DC] leading-relaxed">{t.landing.uc2Desc}</p>
            </div>
            <div className="sb-surface rounded-[20px] p-6 space-y-3">
              <h3 className="font-display text-[19px] font-bold text-white">{t.landing.uc3Title}</h3>
              <p className="text-[15px] text-[#B4B9DC] leading-relaxed">{t.landing.uc3Desc}</p>
            </div>
            <div className="sb-surface rounded-[20px] p-6 space-y-3">
              <h3 className="font-display text-[19px] font-bold text-white">{t.landing.uc4Title}</h3>
              <p className="text-[15px] text-[#B4B9DC] leading-relaxed">{t.landing.uc4Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ACCESSIBILITY & PRIVACY */}
      <section className="py-16 sm:py-24 px-6 border-t border-white/10 bg-[#070816]">
        <div className="mx-auto max-w-[1200px] grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="sb-surface rounded-[24px] p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <h3 className="font-display text-[24px] sm:text-[26px] font-extrabold text-white">{t.landing.a11yCardTitle}</h3>
              <p className="text-[15px] text-[#B4B9DC] leading-relaxed">{t.landing.a11yCardDesc}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="px-3.5 py-1.5 rounded-full text-[13px] font-semibold bg-[#070816] border border-white/15 text-[#5EEAD4]">{t.landing.tagTextSize}</span>
              <span className="px-3.5 py-1.5 rounded-full text-[13px] font-semibold bg-[#070816] border border-white/15 text-[#818CF8]">{t.landing.tagContrast}</span>
              <span className="px-3.5 py-1.5 rounded-full text-[13px] font-semibold bg-[#070816] border border-white/15 text-[#C084FC]">{t.landing.tagKeyboard}</span>
              <span className="px-3.5 py-1.5 rounded-full text-[13px] font-semibold bg-[#070816] border border-white/15 text-[#B4B9DC]">{t.landing.tagMotion}</span>
            </div>
          </div>

          <div className="sb-surface rounded-[24px] p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <h3 className="font-display text-[24px] sm:text-[26px] font-extrabold text-white">{t.landing.privacyCardTitle}</h3>
              <p className="text-[15px] text-[#B4B9DC] leading-relaxed">{t.landing.privacyCardDesc}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="px-3.5 py-1.5 rounded-full text-[13px] font-semibold bg-[#070816] border border-white/15 text-[#5EEAD4]">{t.landing.tagPermission}</span>
              <span className="px-3.5 py-1.5 rounded-full text-[13px] font-semibold bg-[#070816] border border-white/15 text-[#818CF8]">{t.landing.tagDelete}</span>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 sm:py-24 px-6 border-t border-white/10 bg-[#070816]">
        <div className="mx-auto max-w-[820px] space-y-8">
          <div className="text-center space-y-2">
            <span className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#5EEAD4]">{t.landing.faqEyebrow}</span>
            <h2 className="font-display text-[28px] sm:text-[40px] font-extrabold text-white">{t.landing.faqHeading}</h2>
          </div>

          <div className="space-y-4">
            <details open className="group sb-surface rounded-[18px] px-6 py-5">
              <summary className="font-display text-[17px] sm:text-[18px] font-bold text-white cursor-pointer list-none flex items-center justify-between gap-4">
                <span>{t.landing.faq1Q}</span>
                <span className="text-xl font-bold text-[#5EEAD4] group-open:rotate-45 transition-transform shrink-0" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-[15px] text-[#B4B9DC] leading-[1.7]">{t.landing.faq1A}</p>
            </details>

            <details className="group sb-surface rounded-[18px] px-6 py-5">
              <summary className="font-display text-[17px] sm:text-[18px] font-bold text-white cursor-pointer list-none flex items-center justify-between gap-4">
                <span>{t.landing.faq2Q}</span>
                <span className="text-xl font-bold text-[#5EEAD4] group-open:rotate-45 transition-transform shrink-0" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-[15px] text-[#B4B9DC] leading-[1.7]">{t.landing.faq2A}</p>
            </details>

            <details className="group sb-surface rounded-[18px] px-6 py-5">
              <summary className="font-display text-[17px] sm:text-[18px] font-bold text-white cursor-pointer list-none flex items-center justify-between gap-4">
                <span>{t.landing.faq3Q}</span>
                <span className="text-xl font-bold text-[#5EEAD4] group-open:rotate-45 transition-transform shrink-0" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-[15px] text-[#B4B9DC] leading-[1.7]">{t.landing.faq3A}</p>
            </details>

            <details className="group sb-surface rounded-[18px] px-6 py-5">
              <summary className="font-display text-[17px] sm:text-[18px] font-bold text-white cursor-pointer list-none flex items-center justify-between gap-4">
                <span>{t.landing.faq4Q}</span>
                <span className="text-xl font-bold text-[#5EEAD4] group-open:rotate-45 transition-transform shrink-0" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-[15px] text-[#B4B9DC] leading-[1.7]">{t.landing.faq4A}</p>
            </details>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-16 sm:py-24 px-6 border-t border-white/10 sb-page-bg text-center">
        <div className="mx-auto max-w-[1100px] space-y-10 flex flex-col items-center">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-display text-[30px] sm:text-[44px] font-extrabold text-white tracking-tight leading-[1.12]">
              {t.landing.finalHeading}
            </h2>
            <p className="text-[17px] text-[#B4B9DC] leading-relaxed">{t.landing.finalSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-[960px]">
            <button
              type="button"
              onClick={() => handleRoleStart('deaf_user')}
              className="rounded-[24px] p-8 text-left sb-surface hover:border-[#818CF8]/60 transition-all hover:scale-[1.01] flex flex-col justify-between space-y-6"
            >
              <div className="space-y-2.5">
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#818CF8]">{t.landing.roleCard1Tag}</span>
                <h3 className="font-display text-[22px] font-extrabold text-white leading-snug">{t.landing.roleCard1Title}</h3>
                <p className="text-[15px] text-[#B4B9DC]">{t.landing.roleCard1Desc}</p>
              </div>
              <span className="text-[14px] font-bold text-[#5EEAD4]">{t.landing.roleCard1Cta} →</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleStart('hearing_user')}
              className="rounded-[24px] p-8 text-left sb-surface hover:border-[#5EEAD4]/60 transition-all hover:scale-[1.01] flex flex-col justify-between space-y-6"
            >
              <div className="space-y-2.5">
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#5EEAD4]">{t.landing.roleCard2Tag}</span>
                <h3 className="font-display text-[22px] font-extrabold text-white leading-snug">{t.landing.roleCard2Title}</h3>
                <p className="text-[15px] text-[#B4B9DC]">{t.landing.roleCard2Desc}</p>
              </div>
              <span className="text-[14px] font-bold text-[#5EEAD4]">{t.landing.roleCard2Cta} →</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default LandingPage;
