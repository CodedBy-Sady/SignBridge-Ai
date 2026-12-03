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

  const [step, setStep] = useState(0); // 0..5
  const [selectedRole, setSelectedRole] = useState('deaf_user');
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

  return (
    <section
      id="demo"
      className="bg-[#F5F7FF] py-16 sm:py-24 px-4 sm:px-6 border-t border-[#E1E7FB]"
    >
      <div className="mx-auto max-w-[1120px] space-y-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#D9DDFB] text-[12px] font-bold uppercase tracking-wider text-[#4338CA] shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-[#4F46E5]" aria-hidden="true" />
            <span>{t.demo.sampleBadge}</span>
          </div>
          <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#4F46E5]">
            {t.demo.eyebrow}
          </p>
          <h2 className="font-display text-[28px] sm:text-[42px] font-extrabold text-[#0F172A] leading-[1.15] heading-balance tracking-tight">
            {t.demo.heading}
          </h2>
          <p className="text-[16px] sm:text-[18px] text-[#475569]">
            {t.demo.subheading}
          </p>
        </div>

        {/* Main Walkthrough Card */}
        <div className="bg-white rounded-[28px] border border-[#E1E7FB] p-5 sm:p-8 sb-card-shadow space-y-6">
          {/* Progress Header */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-[#EEF0FF] border border-[#D9DDFB] text-[#4338CA] font-bold font-mono">
                  {t.demo.stepLabel} {step + 1} {t.demo.ofLabel} {totalSteps}
                </span>
                <h3 className="font-display text-base sm:text-lg font-extrabold text-[#0F172A]">
                  {currentStep.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {step < totalSteps - 1 && (
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#F5F7FF] transition-colors"
                  >
                    <span>{t.demo.skip}</span>
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#475569] hover:text-[#4F46E5] hover:bg-[#F5F7FF] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.demo.replay}</span>
                </button>
              </div>
            </div>

            <div className="w-full h-2 rounded-full bg-[#EEF0FF] overflow-hidden" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={totalSteps}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPct}%`,
                  background: 'linear-gradient(90deg, #2F55E6 0%, #6B3FE0 60%, #0EA5A0 100%)',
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
                      ? 'border-[#4F46E5] bg-[#EEF0FF] text-[#3730A3]'
                      : idx < step
                      ? 'border-[#D9DDFB] bg-[#F5F7FF] text-[#0F172A]'
                      : 'border-slate-200 bg-white text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {idx + 1}. {s.title}
                </button>
              ))}
            </div>
          </div>

          {/* Instruction Banner */}
          <div className="rounded-2xl bg-[#F5F7FF] border border-[#E1E7FB] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm sm:text-[15px] text-[#0F172A] font-medium leading-relaxed">
              {currentStep.instruction}
            </p>
            <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#D9DDFB] text-[12px] font-semibold text-[#4338CA]">
              <span className="w-2 h-2 rounded-full bg-[#0EA5A0] animate-pulse" aria-hidden="true" />
              {currentStep.hint}
            </span>
          </div>

          {/* Visual Mock Stage */}
          <div className="rounded-[22px] bg-[#F5F7FF] border border-[#E1E7FB] p-5 sm:p-7 min-h-[300px] flex flex-col justify-between space-y-6">
            {step === 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-auto">
                <button
                  type="button"
                  onClick={() => setSelectedRole('deaf_user')}
                  aria-pressed={selectedRole === 'deaf_user'}
                  className={`p-5 rounded-2xl border text-left transition-all flex items-start gap-4 ${
                    selectedRole === 'deaf_user'
                      ? 'border-[#4F46E5] bg-white ring-2 ring-[#4F46E5]/25 shadow-sm'
                      : 'border-[#E1E7FB] bg-white/80 hover:border-[#818CF8]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#EEF0FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                    <Hand className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-extrabold text-[#0F172A]">{t.demo.roleDeafTitle}</span>
                      {selectedRole === 'deaf_user' && <CheckCircle2 className="w-4 h-4 text-[#4F46E5]" />}
                    </div>
                    <p className="text-sm text-[#475569]">{t.demo.roleDeafDesc}</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole('hearing_user')}
                  aria-pressed={selectedRole === 'hearing_user'}
                  className={`p-5 rounded-2xl border text-left transition-all flex items-start gap-4 ${
                    selectedRole === 'hearing_user'
                      ? 'border-[#0EA5A0] bg-white ring-2 ring-[#0EA5A0]/25 shadow-sm'
                      : 'border-[#E1E7FB] bg-white/80 hover:border-[#0EA5A0]/50'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#E6FAF7] text-[#0F766E] flex items-center justify-center shrink-0">
                    <Mic className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-extrabold text-[#0F172A]">{t.demo.roleSpeakerTitle}</span>
                      {selectedRole === 'hearing_user' && <CheckCircle2 className="w-4 h-4 text-[#0EA5A0]" />}
                    </div>
                    <p className="text-sm text-[#475569]">{t.demo.roleSpeakerDesc}</p>
                  </div>
                </button>
              </div>
            )}

            {step === 1 && (
              <div className="max-w-xl mx-auto w-full rounded-2xl bg-white border border-[#E1E7FB] p-6 text-center space-y-4 my-auto shadow-xs">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EEF0FF] text-[#4F46E5] flex items-center justify-center">
                  {selectedRole === 'deaf_user' ? <Camera className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
                </div>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {selectedRole === 'deaf_user' ? t.demo.whyCam : t.demo.whyMic}
                </p>
                <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#0F766E]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t.landing.tagPermission}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPermissionGranted(true)}
                  className={`px-6 py-3 rounded-xl font-extrabold text-sm transition-all ${
                    permissionGranted
                      ? 'bg-[#E6FAF7] border border-[#0EA5A0] text-[#0F766E]'
                      : 'sb-accent-btn ring-4 ring-[#4F46E5]/15'
                  }`}
                >
                  {permissionGranted ? `✓ ${t.demo.allowedBadge}` : t.demo.allowBtn}
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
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
                            ? 'border-[#4F46E5] bg-[#EEF0FF] text-[#3730A3] ring-2 ring-[#4F46E5]/20'
                            : 'border-slate-300 bg-white text-[#475569] hover:bg-slate-50'
                        }`}
                      >
                        {phrase.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-[#070B1A] text-white p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#8FB0FF] flex items-center gap-1.5">
                        <Hand className="w-4 h-4" />
                        {t.demo.roleDeafTitle}
                      </span>
                      <span className="text-[11px] font-mono text-[#5EEAD4]">MediaPipe</span>
                    </div>

                    <div className="flex items-center gap-4 bg-[#0B1124] rounded-xl p-3 border border-white/10">
                      <div className="w-16 h-16 shrink-0 flex items-center justify-center sb-float-slow">
                        <AbstractHandLandmarkSvg className="w-14 h-16" accent="#5EEAD4" secondary="#7DA2FF" />
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activePhrase.tokens.map((tok) => (
                          <span
                            key={tok}
                            className="font-mono-token text-xs sm:text-sm font-bold px-2.5 py-1 rounded-lg bg-[#2F55E6]/25 border border-[#7DA2FF]/35 text-[#C7D6FF]"
                          >
                            {tok}
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="text-base sm:text-lg font-bold text-white">“{activePhrase.sentence}”</p>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#BDE6E0] p-5 space-y-4 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#0F766E] flex items-center gap-1.5">
                        <Mic className="w-4 h-4" />
                        {t.demo.roleSpeakerTitle}
                      </span>
                      <div className="flex items-end gap-1 h-4" aria-hidden="true">
                        <span className="w-1 h-2.5 rounded-full bg-[#0EA5A0] sb-wave-bar" />
                        <span className="w-1 h-4 rounded-full bg-[#2F55E6] sb-wave-bar sb-wave-bar-2" />
                        <span className="w-1 h-3 rounded-full bg-[#6B3FE0] sb-wave-bar sb-wave-bar-3" />
                        <span className="w-1 h-4 rounded-full bg-[#0EA5A0] sb-wave-bar sb-wave-bar-4" />
                      </div>
                    </div>

                    <div className="bg-[#070B1A] rounded-xl p-4 min-h-[104px] flex items-center">
                      <p className="font-display text-lg sm:text-xl font-extrabold text-white leading-snug">
                        “{activePhrase.reply}”
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-auto">
                <div
                  className="rounded-2xl border border-[#D9DDFB] p-5 flex flex-col justify-between space-y-4"
                  style={{ background: 'linear-gradient(160deg, #EEF0FF, #FFFFFF)' }}
                >
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#4338CA]">{t.demo.signerView}</span>
                    <p className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug">
                      “{activePhrase.sentence}”
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speak(activePhrase.sentence)}
                    className="w-full py-3 px-4 rounded-xl sb-accent-btn font-extrabold text-sm flex items-center justify-center gap-2"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{isSpeaking ? t.demo.speakingBtn : t.demo.speakBtn}</span>
                  </button>
                </div>

                <div className="rounded-2xl bg-[#070B1A] text-white p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">{t.demo.speakerView}</span>
                    <p className="font-display text-xl sm:text-2xl font-extrabold text-white leading-snug">
                      “{activePhrase.reply}”
                    </p>
                  </div>
                  <div className="text-xs text-[#99F6E4] flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#5EEAD4]" aria-hidden="true" />
                    <span>{t.hero.legendSpeech}</span>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4 my-auto">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#4338CA] flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" />
                    {t.live.transcriptTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => setReplySimulated(true)}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
                      replySimulated
                        ? 'bg-[#E6FAF7] border border-[#0EA5A0] text-[#0F766E]'
                        : 'sb-accent-btn'
                    }`}
                  >
                    {replySimulated ? `✓ ${t.demo.replyDelivered}` : t.demo.simulateReplyBtn}
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white border border-[#D9DDFB] p-4 space-y-1.5 shadow-2xs">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4338CA]">
                      {t.demo.roleDeafTitle} · {activePhrase.tokens.join(' · ')}
                    </span>
                    <p className="text-base sm:text-lg font-bold text-[#0F172A]">“{activePhrase.sentence}”</p>
                  </div>

                  {replySimulated && (
                    <div className="max-w-[85%] ml-auto rounded-2xl rounded-tr-sm bg-[#E6FAF7] border border-[#BDE6E0] p-4 space-y-1.5 animate-smooth-expand">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                        {t.demo.roleSpeakerTitle}
                      </span>
                      <p className="text-base sm:text-lg font-bold text-[#0F172A]">“{activePhrase.reply}”</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="max-w-xl mx-auto w-full text-center space-y-5 my-auto py-4">
                <div className="w-14 h-14 mx-auto rounded-2xl sb-accent-btn flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7 text-white" />
                </div>
                <div className="space-y-2">
                  <h4 className="font-display text-2xl font-extrabold text-[#0F172A]">{currentStep.title}</h4>
                  <p className="text-sm sm:text-base text-[#475569]">{currentStep.instruction}</p>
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
                    className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border border-[#D9DDFB] bg-white hover:bg-[#EEF0FF] text-[#0F172A] font-bold text-sm transition-all flex items-center justify-center gap-2"
                  >
                    <span>{t.demo.ctaOpenLive}</span>
                    <ArrowRight className="w-4 h-4 text-[#4F46E5]" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Step Navigation Bar */}
          <div className="flex items-center justify-between pt-2 border-t border-[#E1E7FB]">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#0F172A] font-bold text-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.demo.back}</span>
            </button>

            <button
              type="button"
              onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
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
