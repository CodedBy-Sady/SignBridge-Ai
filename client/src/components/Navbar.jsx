import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { useLanguage } from '../context/LanguageContext';
import { BrandLogo } from './BrandLogo';
import OnlineStatusBadge from './OnlineStatusBadge';

export const Navbar = ({ onOpenAuth }) => {
  const { user, isAuthenticated, logout, updateUserRole } = useAuth();
  const { highContrast, toggleHighContrast, fontSize, cycleFontSize, soundEffects, toggleSound } = useAccessibility();
  const { lang, toggleLang, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const navItemRefs = useRef({});
  const a11yRef = useRef(null);
  const location = useLocation();

  const handleRoleToggle = () => {
    if (!user) return;
    const nextRole = user.role === 'deaf_user' ? 'hearing_user' : 'deaf_user';
    updateUserRole(nextRole);
  };

  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setA11yOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e) => {
      if (a11yRef.current && !a11yRef.current.contains(e.target)) {
        setA11yOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Scroll-spy for homepage navigation sections
  useEffect(() => {
    if (!isHome) {
      setActiveSection('');
      return;
    }

    const sectionIds = ['mission', 'how', 'features', 'demo', 'faq'];
    const updateActiveSection = () => {
      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 80) {
        const lastEl = document.getElementById('faq');
        if (lastEl) {
          setActiveSection('faq');
          return;
        }
      }

      let current = '';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 160) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    return () => window.removeEventListener('scroll', updateActiveSection);
  }, [isHome]);

  // Update animated sliding pill position when activeSection or language changes
  useEffect(() => {
    if (!isHome || !activeSection) {
      setIndicatorStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }

    const updateIndicator = () => {
      const el = navItemRefs.current[activeSection];
      if (!el) return;
      setIndicatorStyle({
        left: el.offsetLeft,
        width: el.offsetWidth,
        opacity: 1,
      });
    };

    const rafId = requestAnimationFrame(updateIndicator);
    window.addEventListener('resize', updateIndicator);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateIndicator);
    };
  }, [activeSection, isHome, lang]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 px-4 py-2.5 bg-[#0F172A] text-white font-bold rounded-xl shadow-2xl border border-[#5EEAD4]"
      >
        {t.nav.skip}
      </a>

      <header className="sticky top-0 z-40 w-full bg-[#070B1A]/95 backdrop-blur-md border-b border-slate-800/80 transition-colors duration-200">
        <div className="mx-auto flex min-h-[78px] max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:px-8 gap-3">
          {/* Left: Brand Logo */}
          <Link
            to="/"
            className="flex items-center hover:opacity-95 rounded-xl shrink-0"
            aria-label="SignBridge AI Homepage"
          >
            <BrandLogo variant="horizontal" theme="dark" size="md" />
          </Link>

          {/* Center Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {isHome ? (
              <>
                <div className="relative flex items-center gap-1">
                  {/* Animated sliding pill indicator */}
                  <span
                    aria-hidden="true"
                    style={{
                      transform: `translateX(${indicatorStyle.left}px)`,
                      width: `${indicatorStyle.width}px`,
                      opacity: indicatorStyle.opacity,
                    }}
                    className="pointer-events-none absolute top-0 bottom-0 left-0 rounded-xl bg-slate-900/95 border border-[#5EEAD4]/55 shadow-[0_0_20px_rgba(94,234,212,0.24)] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  >
                    <span className="absolute bottom-0 left-2.5 right-2.5 h-[2px] rounded-full bg-gradient-to-r from-[#38BDF8] via-[#5EEAD4] to-[#818CF8] shadow-[0_0_8px_rgba(94,234,212,0.75)]" />
                  </span>
                  {[
                    { id: 'mission', label: t.nav.ourGoal },
                    { id: 'how', label: t.nav.howItWorks },
                    { id: 'features', label: t.nav.features },
                    { id: 'demo', label: t.nav.demo },
                    { id: 'faq', label: t.nav.faq },
                  ].map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <a
                        key={item.id}
                        ref={(el) => {
                          if (el) navItemRefs.current[item.id] = el;
                        }}
                        href={`#${item.id}`}
                        onClick={() => setActiveSection(item.id)}
                        className={`relative z-10 px-3.5 py-2 rounded-xl text-[15px] whitespace-nowrap transition-colors duration-200 ${
                          isActive
                            ? 'font-semibold text-[#5EEAD4]'
                            : 'font-medium text-slate-300 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </div>
                {isAuthenticated && (
                  <Link
                    to="/communicate"
                    className="px-3.5 py-2 rounded-xl text-[15px] font-semibold whitespace-nowrap text-slate-200 bg-slate-900/70 border border-slate-700 hover:text-[#5EEAD4] hover:border-[#5EEAD4]/50 transition-all"
                  >
                    {t.nav.liveCommunicate}
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/"
                  className="px-3.5 py-2 rounded-xl text-[15px] font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-all"
                >
                  {t.nav.home}
                </Link>
                <Link
                  to="/communicate"
                  className={`px-3.5 py-2 rounded-xl text-[15px] font-semibold transition-all ${
                    location.pathname === '/communicate'
                      ? 'bg-slate-900 text-[#5EEAD4] border border-[#5EEAD4]/45'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {t.nav.liveCommunicate}
                </Link>
                <Link
                  to="/history"
                  className={`px-3.5 py-2 rounded-xl text-[15px] font-semibold transition-all ${
                    location.pathname === '/history'
                      ? 'bg-slate-900 text-[#8FB0FF] border border-[#8FB0FF]/45'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {t.nav.sessionHistory}
                </Link>
              </>
            )}
          </nav>

          {/* Right Cluster */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* 1. Functional EN | বাংলা Language Switcher */}
            <button
              type="button"
              onClick={toggleLang}
              aria-label={t.nav.langSwitchAria}
              className="inline-flex items-center gap-1.5 h-[40px] sm:h-[42px] px-2.5 sm:px-3.5 rounded-xl border border-slate-700 bg-slate-900 text-[13px] font-bold text-slate-300 hover:text-white hover:border-[#5EEAD4]/50 transition-all"
            >
              <span className={lang === 'en' ? 'text-[#5EEAD4]' : 'text-slate-300'}>EN</span>
              <span className="text-slate-600" aria-hidden="true">|</span>
              <span className={lang === 'bn' ? 'text-[#5EEAD4]' : 'text-slate-300'}>বাংলা</span>
            </button>

            {/* 2. Accessibility settings Popover */}
            <div className="relative" ref={a11yRef}>
              <button
                type="button"
                onClick={() => setA11yOpen(!a11yOpen)}
                className={`flex h-[40px] w-[40px] sm:h-[42px] sm:w-[42px] items-center justify-center rounded-xl border transition-all ${
                  a11yOpen
                    ? 'border-[#5EEAD4] bg-[#5EEAD4]/15 text-white'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white hover:border-slate-500'
                }`}
                aria-label={t.nav.a11yTitle}
                aria-expanded={a11yOpen}
                aria-haspopup="true"
                title={t.nav.a11yTitle}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-5 h-5">
                  <circle cx="12" cy="4" r="2" />
                  <path d="m4.5 12.5 4-1.5 3.5 7v5" />
                  <path d="m19.5 12.5-4-1.5-3.5 7" />
                  <path d="M7 6.5h10" />
                </svg>
              </button>

              {a11yOpen && (
                <div
                  className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#0B1124] border border-slate-700 p-3.5 shadow-2xl z-50 text-white space-y-2.5 animate-modal-entry"
                  role="dialog"
                  aria-label={t.nav.a11yTitle}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">{t.nav.a11yTitle}</span>
                    <button
                      type="button"
                      onClick={() => setA11yOpen(false)}
                      className="p-1 rounded-lg text-[#B4B9DC] hover:text-white hover:bg-white/10 text-xs"
                      aria-label="Close"
                    >
                      ✕
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={cycleFontSize}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-left transition-all"
                  >
                    <span className="text-sm font-medium text-white">{t.nav.textSize}</span>
                    <span className="px-2 py-0.5 rounded-md bg-[#818CF8]/20 text-[#818CF8] font-mono text-xs font-bold">
                      {fontSize === 'normal' ? '1x' : fontSize === 'large' ? '1.2x' : '1.4x'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleHighContrast}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-left transition-all"
                  >
                    <span className="text-sm font-medium text-white">{t.nav.highContrast}</span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-xs font-bold ${
                        highContrast ? 'bg-[#5EEAD4] text-[var(--sb-bg)]' : 'bg-white/10 text-[#B4B9DC]'
                      }`}
                    >
                      {highContrast ? t.nav.on : t.nav.off}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleSound}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-left transition-all"
                  >
                    <span className="text-sm font-medium text-white">{t.nav.soundCues}</span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-xs font-bold ${
                        soundEffects ? 'bg-[#5EEAD4]/20 text-[#5EEAD4]' : 'bg-white/10 text-[#B4B9DC]'
                      }`}
                    >
                      {soundEffects ? t.nav.on : t.nav.muted}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* 3. Auth Area */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2 pl-1">
                <button
                  type="button"
                  onClick={handleRoleToggle}
                  className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    user?.role === 'deaf_user'
                      ? 'bg-[#C084FC]/15 text-[#C084FC] border-[#C084FC]/35 hover:bg-[#C084FC]/25'
                      : 'bg-[#5EEAD4]/15 text-[#5EEAD4] border-[#5EEAD4]/35 hover:bg-[#5EEAD4]/25'
                  }`}
                  title="Click to switch role"
                >
                  <span>{user?.role === 'deaf_user' ? t.nav.deafUser : t.nav.hearingUser}</span>
                </button>

                <Link
                  to="/profile"
                  title="Manage Profile"
                  aria-label="Manage Profile"
                  className="relative rounded-full hover:ring-2 hover:ring-[#5EEAD4]/60 transition-all"
                >
                  {user?.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user?.full_name || 'User avatar'}
                      className="w-8 h-8 rounded-full border border-white/20 object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full sb-accent-btn flex items-center justify-center font-extrabold text-xs">
                      {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                    </div>
                  )}
                  <OnlineStatusBadge
                    isOnline={user?.is_online ?? true}
                    lastSeenAt={user?.last_seen_at}
                    isHidden={user?.show_online_status === false}
                    dotOnly
                    className="absolute -bottom-0.5 -right-0.5"
                  />
                </Link>

                <button
                  type="button"
                  onClick={logout}
                  className="p-2 text-[#B4B9DC] hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                  title={t.nav.signOut}
                  aria-label={t.nav.signOut}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-4 h-4">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="px-3.5 py-2 rounded-xl text-[14px] font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition-all"
                >
                  {t.nav.signIn}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="inline-flex items-center justify-center h-[42px] px-4 rounded-xl text-[14px] font-extrabold sb-accent-btn transition-all hover:scale-[1.02] active:scale-95"
                >
                  {t.nav.getStarted}
                </button>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden flex h-[40px] w-[40px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-white hover:bg-slate-800"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-5 h-5">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-5 h-5">
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-800 bg-[#070B1A] px-4 pt-3 pb-6 space-y-2">
            {isHome ? (
              <>
                <a href="#mission" onClick={() => setMobileMenuOpen(false)} className="block px-3.5 py-2.5 rounded-xl text-[15px] font-medium text-slate-300 hover:text-white hover:bg-slate-900">
                  {t.nav.ourGoal}
                </a>
                <a href="#how" onClick={() => setMobileMenuOpen(false)} className="block px-3.5 py-2.5 rounded-xl text-[15px] font-medium text-slate-300 hover:text-white hover:bg-slate-900">
                  {t.nav.howItWorks}
                </a>
                <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block px-3.5 py-2.5 rounded-xl text-[15px] font-medium text-slate-300 hover:text-white hover:bg-slate-900">
                  {t.nav.features}
                </a>
                <a href="#demo" onClick={() => setMobileMenuOpen(false)} className="block px-3.5 py-2.5 rounded-xl text-[15px] font-medium text-slate-300 hover:text-white hover:bg-slate-900">
                  {t.nav.demo}
                </a>
                <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="block px-3.5 py-2.5 rounded-xl text-[15px] font-medium text-slate-300 hover:text-white hover:bg-slate-900">
                  {t.nav.faq}
                </a>
              </>
            ) : (
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block px-3.5 py-2.5 rounded-xl text-[15px] font-medium text-slate-300 hover:text-white hover:bg-slate-900">
                {t.nav.home}
              </Link>
            )}

            {isAuthenticated ? (
              <div className="pt-2 border-t border-slate-800 space-y-2">
                <Link to="/communicate" onClick={() => setMobileMenuOpen(false)} className="block px-3.5 py-2.5 rounded-xl text-[15px] font-semibold text-[#5EEAD4] bg-slate-900 border border-[#5EEAD4]/35">
                  {t.nav.liveCommunicate}
                </Link>
                <Link to="/history" onClick={() => setMobileMenuOpen(false)} className="block px-3.5 py-2.5 rounded-xl text-[15px] font-medium text-slate-300 hover:text-white">
                  {t.nav.sessionHistory}
                </Link>
                <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="block px-3.5 py-2.5 rounded-xl text-[15px] font-medium text-slate-300 hover:text-white">
                  {lang === 'bn' ? 'প্রোফাইল সেটিংস' : 'Profile Settings'}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl text-[15px] font-semibold text-rose-400 hover:bg-rose-500/10"
                >
                  {t.nav.signOut} ({user?.full_name || 'User'})
                </button>
              </div>
            ) : (
              <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onOpenAuth('login');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white font-semibold text-sm text-center"
                >
                  {t.nav.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenAuth('register');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 rounded-xl sb-accent-btn font-extrabold text-sm text-center"
                >
                  {t.nav.getStarted}
                </button>
              </div>
            )}
          </div>
        )}
      </header>
    </>
  );
};

export default Navbar;
