import React, { useState } from 'react';
import {
  Hand,
  Mic,
  Camera,
  Volume2,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  SkipForward,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { AbstractHandLandmarkSvg } from './AuthBackdropArt';

export const GuidedDemo = ({ onOpenAuth, onStartLive }) => {
  const { t } = useLanguage();
  const { speak, isSpeaking } = useTextToSpeech();

  const [step, setStep] = useState(0); // 0..5 (6 steps)
  const [selectedRole, setSelectedRole] = useState('deaf_user'); // 'deaf_user' | 'hearing_user'
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [selectedPhraseIdx, setSelectedPhraseIdx] = useState(0);
  const [replySimulated, setReplySimulated] = useState(false);

  const phrases = t.demo.phrases;
  const activePhrase = phrases[selectedPhraseIdx] || phrases[0];
  const steps = t.demo.steps;
  const currentStep = steps[step];
  const totalSteps = steps.length;
  const progressPct = Math.round(((step + 1) / totalSteps) * 100);

  const handleReplay = () => {
    setStep(0);
    setSelectedRole('deaf_user');
    setPermissionGranted(false);
    setSelectedPhraseIdx(0);
    setReplySimulated(false);
  };

  const handleSkip = () => {
    setPermissionGranted(true);
    setReplySimulated(true);
    setStep(totalSteps - 1);
  };

  const handleNext = () => {
    if (step < totalSteps - 1) {
      setStep((s) => s + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep((s) => s - 1);
    }
  };

  return (
    <section
      id="demo"
      className="py-16 sm:py-24 px-4 sm:px-6 border-t border-white/10 sb-page-bg"
    >
      <div className="mx-auto max-w-[1120px] space-y-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0E1030] border border-[#5EEAD4]/35 text-[12px] font-bold uppercase tracking-wider text-[#5EEAD4]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.demo.sampleBadge}</span>
          </div>
          <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#818CF8]">
            {t.demo.eyebrow}
          </p>
          <h2 className="font-display text-[28px] sm:text-[42px] font-extrabold text-white leading-[1.15] heading-balance tracking-tight">
            {t.demo.heading}
          </h2>
          <p className="text-[16px] sm:text-[18px] text-[#B4B9DC]">
            {t.demo.subheading}
          </p>
        </div>

        {/* Main Walkthrough Card */}
        <div className="sb-surface rounded-[24px] p-5 sm:p-8 sb-card-shadow space-y-6">
          {/* Progress Header */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-[#5EEAD4]/15 border border-[#5EEAD4]/35 text-[#5EEAD4] font-bold font-mono">
                  {t.demo.stepLabel} {step + 1} {t.demo.ofLabel} {totalSteps}
                </span>
                <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
                  {currentStep.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {step < totalSteps - 1 && (
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#B4B9DC] hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <span>{t.demo.skip}</span>
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#B4B9DC] hover:text-[#5EEAD4] hover:bg-white/5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.demo.replay}</span>
                </button>
              </div>
            </div>

            {/* Step Dots & Progress Bar */}
            <div className="w-full h-2 rounded-full bg-[#070816] border border-white/10 overflow-hidden" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={totalSteps}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPct}%`,
                  background: 'linear-gradient(90deg, #5EEAD4 0%, #818CF8 55%, #C084FC 100%)',
                }}
              />
            </div>

            <div className="grid grid-cols-6 gap-1.5 pt-1">
              {steps.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`${t.demo.stepLabel} ${idx + 1}: ${s.title}`}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold truncate border transition-all ${
                    idx === step
                      ? 'border-[#5EEAD4]/60 bg-[#5EEAD4]/15 text-[#5EEAD4]'
                      : idx < step
                      ? 'border-[#818CF8]/30 bg-[#818CF8]/10 text-white'
                      : 'border-white/10 bg-[#070816]/60 text-[#B4B9DC]/65 hover:text-[#B4B9DC]'
                  }`}
                >
                  {idx + 1}. {s.title}
                </button>
              ))}
            </div>
          </div>

          {/* Instruction Banner */}
          <div className="rounded-2xl bg-[#070816] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm sm:text-[15px] text-white font-medium leading-relaxed">
              {currentStep.instruction}
            </p>
            <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#818CF8]/15 border border-[#818CF8]/35 text-[12px] font-semibold text-[#818CF8]">
              <span className="w-2 h-2 rounded-full bg-[#5EEAD4] animate-pulse" aria-hidden="true" />
              {currentStep.hint}
            </span>
          </div>

          {/* Visual Mock Stage */}
          <div className="rounded-[20px] bg-[#070816] border border-white/15 p-5 sm:p-7 min-h-[300px] flex flex-col justify-between space-y-6">
            {/* STEP 1: CHOOSE ROLE */}
            {step === 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-auto">
                <button
                  type="button"
                  onClick={() => setSelectedRole('deaf_user')}
                  aria-pressed={selectedRole === 'deaf_user'}
                  className={`p-5 rounded-2xl border text-left transition-all flex items-start gap-4 ${
                    selectedRole === 'deaf_user'
                      ? 'border-[#5EEAD4] bg-[#0E1030] ring-2 ring-[#5EEAD4]/40'
                      : 'border-white/15 bg-[#0E1030]/60 hover:border-white/30'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#818CF8]/20 text-[#818CF8] flex items-center justify-center shrink-0">
                    <Hand className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-extrabold text-white">{t.demo.roleDeafTitle}</span>
                      {selectedRole === 'deaf_user' && (
                        <CheckCircle2 className="w-4 h-4 text-[#5EEAD4]" />
                      )}
                    </div>
                    <p className="text-sm text-[#B4B9DC]">{t.demo.roleDeafDesc}</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole('hearing_user')}
                  aria-pressed={selectedRole === 'hearing_user'}
                  className={`p-5 rounded-2xl border text-left transition-all flex items-start gap-4 ${
                    selectedRole === 'hearing_user'
                      ? 'border-[#5EEAD4] bg-[#0E1030] ring-2 ring-[#5EEAD4]/40'
                      : 'border-white/15 bg-[#0E1030]/60 hover:border-white/30'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#5EEAD4]/20 text-[#5EEAD4] flex items-center justify-center shrink-0">
                    <Mic className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-extrabold text-white">{t.demo.roleSpeakerTitle}</span>
                      {selectedRole === 'hearing_user' && (
                        <CheckCircle2 className="w-4 h-4 text-[#5EEAD4]" />
                      )}
                    </div>
                    <p className="text-sm text-[#B4B9DC]">{t.demo.roleSpeakerDesc}</p>
                  </div>
                </button>
              </div>
            )}

            {/* STEP 2: PERMISSION EXPLANATION */}
            {step === 1 && (
              <div className="max-w-xl mx-auto w-full rounded-2xl bg-[#0E1030] border border-white/15 p-6 text-center space-y-4 my-auto">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#5EEAD4]/15 border border-[#5EEAD4]/35 text-[#5EEAD4] flex items-center justify-center">
                  {selectedRole === 'deaf_user' ? <Camera className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
                </div>
                <p className="text-sm sm:text-base text-[#B4B9DC] leading-relaxed">
                  {selectedRole === 'deaf_user' ? t.demo.whyCam : t.demo.whyMic}
                </p>
                <div className="flex items-center justify-center gap-2 text-xs text-[#5EEAD4]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t.landing.tagPermission}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPermissionGranted(true)}
                  className={`px-6 py-3 rounded-xl font-extrabold text-sm transition-all ${
                    permissionGranted
                      ? 'bg-[#5EEAD4]/20 border border-[#5EEAD4] text-[#5EEAD4]'
                      : 'sb-accent-btn ring-4 ring-[#5EEAD4]/25'
                  }`}
                >
                  {permissionGranted ? `✓ ${t.demo.allowedBadge}` : t.demo.allowBtn}
                </button>
              </div>
            )}

            {/* STEP 3: COMMUNICATE (SIGNER + SPEAKER MOCK WITH SAMPLE PHRASES) */}
            {step === 2 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#B4B9DC]">
                    {t.demo.phrasesLabel}
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {phrases.map((phrase, idx) => (
                      <button
                        key={phrase.id}
                        type="button"
                        onClick={() => setSelectedPhraseIdx(idx)}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border transition-all ${
                          idx === selectedPhraseIdx
                            ? 'border-[#5EEAD4] bg-[#5EEAD4]/15 text-[#5EEAD4] ring-2 ring-[#5EEAD4]/30'
                            : 'border-white/15 bg-[#0E1030] text-[#B4B9DC] hover:text-white hover:border-white/30'
                        }`}
                      >
                        {phrase.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Signer Mock */}
                  <div className="rounded-2xl bg-[#0E1030] border border-[#818CF8]/30 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#818CF8] flex items-center gap-1.5">
                        <Hand className="w-4 h-4" />
                        {t.demo.roleDeafTitle}
                      </span>
                      <span className="text-[11px] font-mono text-[#5EEAD4]">MediaPipe</span>
                    </div>

                    <div className="flex items-center gap-4 bg-[#070816] rounded-xl p-3 border border-white/10">
                      <div className="w-16 h-16 shrink-0 flex items-center justify-center sb-float-slow">
                        <AbstractHandLandmarkSvg className="w-14 h-16" accent="#5EEAD4" secondary="#818CF8" />
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activePhrase.tokens.map((tok) => (
                          <span
                            key={tok}
                            className="font-mono-token text-xs sm:text-sm font-bold px-2.5 py-1 rounded-lg bg-[#818CF8]/20 border border-[#818CF8]/40 text-white"
                          >
                            {tok}
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="text-base sm:text-lg font-bold text-white">
                      “{activePhrase.sentence}”
                    </p>
                  </div>

                  {/* Speaker Mock */}
                  <div className="rounded-2xl bg-[#0E1030] border border-[#5EEAD4]/30 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#5EEAD4] flex items-center gap-1.5">
                        <Mic className="w-4 h-4" />
                        {t.demo.roleSpeakerTitle}
                      </span>
                      <div className="flex items-end gap-1 h-4" aria-hidden="true">
                        <span className="w-1 h-2.5 rounded-full bg-[#5EEAD4] sb-wave-bar" />
                        <span className="w-1 h-4 rounded-full bg-[#818CF8] sb-wave-bar sb-wave-bar-2" />
                        <span className="w-1 h-3 rounded-full bg-[#C084FC] sb-wave-bar sb-wave-bar-3" />
                        <span className="w-1 h-4 rounded-full bg-[#5EEAD4] sb-wave-bar sb-wave-bar-4" />
                      </div>
                    </div>

                    <div className="bg-[#070816] rounded-xl p-4 border border-white/10 min-h-[104px] flex items-center">
                      <p className="font-display text-lg sm:text-xl font-extrabold text-white leading-snug">
                        “{activePhrase.reply}”
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: DELIVER (VOICE ALOUD + LARGE TEXT) */}
            {step === 3 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-auto">
                <div className="rounded-2xl bg-[#0E1030] border border-[#818CF8]/35 p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#818CF8]">
                      {t.demo.signerView}
                    </span>
                    <p className="font-display text-xl sm:text-2xl font-extrabold text-white leading-snug">
                      “{activePhrase.sentence}”
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speak(activePhrase.sentence)}
                    className="w-full py-3 px-4 rounded-xl sb-accent-btn font-extrabold text-sm flex items-center justify-center gap-2 ring-4 ring-[#5EEAD4]/20"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{isSpeaking ? t.demo.speakingBtn : t.demo.speakBtn}</span>
                  </button>
                </div>

                <div className="rounded-2xl bg-[#0E1030] border border-[#5EEAD4]/35 p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">
                      {t.demo.speakerView}
                    </span>
                    <p className="font-display text-xl sm:text-2xl font-extrabold text-white leading-snug">
                      “{activePhrase.reply}”
                    </p>
                  </div>
                  <div className="text-xs text-[#B4B9DC] flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#5EEAD4]" aria-hidden="true" />
                    <span>{t.hero.legendSpeech}</span>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: TWO-WAY REPLY LOOP */}
            {step === 4 && (
              <div className="space-y-4 my-auto">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#5EEAD4] flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" />
                    {t.live.transcriptTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => setReplySimulated(true)}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
                      replySimulated
                        ? 'bg-[#5EEAD4]/15 border border-[#5EEAD4] text-[#5EEAD4]'
                        : 'sb-accent-btn ring-4 ring-[#5EEAD4]/20'
                    }`}
                  >
                    {replySimulated ? `✓ ${t.demo.replyDelivered}` : t.demo.simulateReplyBtn}
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[#0E1030] border border-[#818CF8]/40 p-4 space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#818CF8]">
                      {t.demo.roleDeafTitle} · {activePhrase.tokens.join(' · ')}
                    </span>
                    <p className="text-base sm:text-lg font-bold text-white">“{activePhrase.sentence}”</p>
                  </div>

                  {replySimulated && (
                    <div className="max-w-[85%] ml-auto rounded-2xl rounded-tr-sm bg-[#0E1030] border border-[#5EEAD4]/40 p-4 space-y-1.5 animate-smooth-expand">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#5EEAD4]">
                        {t.demo.roleSpeakerTitle}
                      </span>
                      <p className="text-base sm:text-lg font-bold text-white">“{activePhrase.reply}”</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 6: FINISH CTAS */}
            {step === 5 && (
              <div className="max-w-xl mx-auto w-full text-center space-y-5 my-auto py-4">
                <div className="w-14 h-14 mx-auto rounded-2xl sb-accent-btn flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7 text-[#070816]" />
                </div>
                <div className="space-y-2">
                  <h4 className="font-display text-2xl font-extrabold text-white">
                    {currentStep.title}
                  </h4>
                  <p className="text-sm sm:text-base text-[#B4B9DC]">
                    {currentStep.instruction}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-2xl sb-accent-btn font-extrabold text-sm transition-all"
                  >
                    {t.demo.ctaCreateAccount}
                  </button>
                  <button
                    type="button"
                    onClick={onStartLive}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border border-white/20 bg-[#0E1030] hover:border-[#5EEAD4]/60 text-white font-bold text-sm transition-all flex items-center justify-center gap-2"
                  >
                    <span>{t.demo.ctaOpenLive}</span>
                    <ArrowRight className="w-4 h-4 text-[#5EEAD4]" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Step Navigation Bar */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-[#070816] text-white font-bold text-sm hover:border-white/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.demo.back}</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={step === totalSteps - 1}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl sb-accent-btn font-extrabold text-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <span>{t.demo.next}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GuidedDemo;
