import React from 'react';

/**
 * Abstract 21-landmark hand constellation SVG (does not claim specific BdSL signs).
 */
export const AbstractHandLandmarkSvg = ({ className = 'w-32 h-36', accent = '#5EEAD4', secondary = '#818CF8' }) => (
  <svg
    viewBox="0 0 140 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Connecting bones from wrist (70,136) */}
    <g stroke={accent} strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.65">
      {/* Thumb */}
      <polyline points="70,136 46,120 32,102 24,86" />
      {/* Index */}
      <polyline points="70,136 52,96 48,66 45,42 43,24" />
      {/* Middle */}
      <polyline points="70,136 68,90 68,58 68,34 68,16" />
      {/* Ring */}
      <polyline points="70,136 84,94 88,64 91,42 93,26" />
      {/* Pinky */}
      <polyline points="70,136 98,104 108,82 114,64 118,48" />
      {/* Palm bridge */}
      <polyline points="46,120 52,96 68,90 84,94 98,104" stroke={secondary} strokeOpacity="0.5" />
    </g>

    {/* Landmark joint nodes */}
    <g>
      <circle cx="70" cy="136" r="4.5" fill={secondary} />
      <circle cx="46" cy="120" r="3" fill={accent} />
      <circle cx="32" cy="102" r="2.8" fill={accent} />
      <circle cx="24" cy="86" r="3.2" fill="#FFFFFF" />

      <circle cx="52" cy="96" r="3" fill={secondary} />
      <circle cx="48" cy="66" r="2.8" fill={accent} />
      <circle cx="45" cy="42" r="2.8" fill={accent} />
      <circle cx="43" cy="24" r="3.2" fill="#FFFFFF" />

      <circle cx="68" cy="90" r="3" fill={secondary} />
      <circle cx="68" cy="58" r="2.8" fill={accent} />
      <circle cx="68" cy="34" r="2.8" fill={accent} />
      <circle cx="68" cy="16" r="3.4" fill="#FFFFFF" />

      <circle cx="84" cy="94" r="3" fill={secondary} />
      <circle cx="88" cy="64" r="2.8" fill={accent} />
      <circle cx="91" cy="42" r="2.8" fill={accent} />
      <circle cx="93" cy="26" r="3.2" fill="#FFFFFF" />

      <circle cx="98" cy="104" r="3" fill={secondary} />
      <circle cx="108" cy="82" r="2.8" fill={accent} />
      <circle cx="114" cy="64" r="2.8" fill={accent} />
      <circle cx="118" cy="48" r="3.2" fill="#FFFFFF" />
    </g>
  </svg>
);

/**
 * Contained sign-to-speech bridge illustration for the Auth left brand panel.
 */
export const AuthPanelIllustration = () => (
  <svg
    viewBox="0 0 320 190"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full max-w-[270px] h-auto mx-auto block"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="authBridgeArc" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#5EEAD4" />
        <stop offset="50%" stopColor="#818CF8" />
        <stop offset="100%" stopColor="#C084FC" />
      </linearGradient>
    </defs>

    {/* Soft background plate */}
    <rect x="10" y="10" width="300" height="170" rx="22" fill="var(--sb-bg)" fillOpacity="0.65" stroke="rgba(255,255,255,0.1)" />

    {/* Bridge arc */}
    <path d="M 78 118 Q 160 30 242 118" stroke="url(#authBridgeArc)" strokeWidth="3" strokeDasharray="6 6" fill="none" />
    <circle cx="160" cy="74" r="18" fill="var(--sb-surface)" stroke="url(#authBridgeArc)" strokeWidth="2.5" />
    <text x="160" y="79" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">AI</text>

    {/* Left abstract hand constellation */}
    <g stroke="#5EEAD4" strokeWidth="1.6" strokeLinecap="round" opacity="0.9">
      <polyline points="68,148 54,124 46,104" />
      <polyline points="68,148 62,114 60,86" />
      <polyline points="68,148 74,112 75,82" />
      <polyline points="68,148 86,118 92,94" />
    </g>
    <g fill="#5EEAD4">
      <circle cx="68" cy="148" r="4" fill="#818CF8" />
      <circle cx="46" cy="104" r="2.8" fill="#FFFFFF" />
      <circle cx="60" cy="86" r="2.8" fill="#FFFFFF" />
      <circle cx="75" cy="82" r="2.8" fill="#FFFFFF" />
      <circle cx="92" cy="94" r="2.8" fill="#FFFFFF" />
    </g>

    {/* Right soundwave / speech node */}
    <g stroke="#C084FC" strokeWidth="3" strokeLinecap="round">
      <line x1="234" y1="108" x2="234" y2="128" />
      <line x1="246" y1="98" x2="246" y2="138" stroke="#818CF8" />
      <line x1="258" y1="90" x2="258" y2="146" stroke="#5EEAD4" />
      <line x1="270" y1="102" x2="270" y2="134" />
    </g>
    <circle cx="252" cy="118" r="32" stroke="rgba(192,132,252,0.22)" strokeWidth="1.5" />
  </svg>
);

/**
 * Branded translucent backdrop around AuthModal / AuthPage.
 * Placed cleanly in outer perimeter corners with low opacity so nothing overlaps the modal.
 */
export const AuthBackdropScene = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
    {/* Soft ambient corner glows */}
    <div
      className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full blur-3xl opacity-20"
      style={{ background: 'radial-gradient(circle, rgba(79,124,255,0.35), transparent 70%)' }}
    />
    <div
      className="absolute -bottom-24 -right-24 w-[460px] h-[460px] rounded-full blur-3xl opacity-20"
      style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.30), transparent 70%)' }}
    />

    {/* Top-left floating landmark hand (visible on sm+) */}
    <div className="hidden sm:block absolute top-8 left-6 lg:left-12 opacity-20 sb-float-slow">
      <AbstractHandLandmarkSvg className="w-28 h-32 lg:w-36 lg:h-40" accent="#5EEAD4" secondary="#818CF8" />
    </div>

    {/* Bottom-left subtle neural node arc (desktop only so it never crowds small screens) */}
    <div className="hidden lg:block absolute bottom-10 left-10 opacity-20 sb-float-slow-alt">
      <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none">
        <path d="M 16 92 Q 90 16 164 82" stroke="#818CF8" strokeWidth="1.5" strokeDasharray="5 5" />
        <circle cx="16" cy="92" r="4" fill="#5EEAD4" />
        <circle cx="64" cy="48" r="3.5" fill="#FFFFFF" />
        <circle cx="116" cy="46" r="3.5" fill="#C084FC" />
        <circle cx="164" cy="82" r="4" fill="#5EEAD4" />
      </svg>
    </div>

    {/* Top-right floating landmark hand (desktop) */}
    <div className="hidden lg:block absolute top-10 right-10 opacity-20 sb-float-slow-alt">
      <AbstractHandLandmarkSvg className="w-32 h-36 -scale-x-100" accent="#C084FC" secondary="#5EEAD4" />
    </div>

    {/* Bottom-right floating landmark hand (visible on sm+) */}
    <div className="hidden sm:block absolute bottom-8 right-6 lg:right-12 opacity-20 sb-float-slow">
      <AbstractHandLandmarkSvg className="w-28 h-32 lg:w-36 lg:h-40 -scale-x-100" accent="#818CF8" secondary="#C084FC" />
    </div>
  </div>
);
