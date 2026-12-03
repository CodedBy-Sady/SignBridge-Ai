import React from 'react';

/**
 * Minimalist flat vector icon mark for SignBridge AI:
 * - Two interlocking rounded teal speech bubbles overlapping horizontally
 * - Two stylized vibrant blue hands reaching toward each other, forming a bridge arch
 * - Subtle glowing white AI neural network nodes & connecting lines
 */
export const BrandLogoIcon = ({ className = 'w-10 h-8', showWhiteTile = false }) => {
  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 ${
        showWhiteTile ? 'bg-white rounded-xl p-1.5' : ''
      }`}
    >
      <svg
        viewBox="0 0 200 156"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        {/* Left Teal Speech Bubble */}
        <path
          d="M 42 18 H 104 C 122 18 136 32 136 50 V 88 C 136 106 122 120 104 120 H 46 L 22 138 L 28 116 C 17 110 10 99 10 88 V 50 C 10 32 24 18 42 18 Z"
          fill="#0D9488"
        />

        {/* Right Teal Speech Bubble (interlocking horizontally) */}
        <path
          d="M 96 18 H 158 C 176 18 190 32 190 50 V 88 C 190 99 183 110 172 116 L 178 138 L 154 120 H 96 C 78 120 64 106 64 88 V 50 C 64 32 78 18 96 18 Z"
          fill="#14B8A6"
          fillOpacity="0.88"
        />

        {/* Interlocking Overlap Bridge Core */}
        <rect x="64" y="18" width="72" height="102" rx="34" fill="#0F766E" />

        {/* High-contrast white arch under-layer */}
        <path
          d="M 30 94 C 46 60 72 46 100 46 C 128 46 154 60 170 94"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="18"
          strokeLinecap="round"
          strokeOpacity="0.92"
        />

        {/* Left Reaching Hand & Forearm (Vibrant Blue) */}
        <path
          d="M 28 95 C 42 64 66 49 95 47 L 91 55 C 72 58 55 71 43 97 Z"
          fill="#2563EB"
        />
        <path
          d="M 86 46 C 92 44 97 45 99 47 C 96 49 92 50 86 50 Z"
          fill="#1D4ED8"
        />
        <path
          d="M 84 51 C 90 50 95 51 97 53 C 94 55 89 55 84 54 Z"
          fill="#2563EB"
        />

        {/* Right Reaching Hand & Forearm (Vibrant Blue) */}
        <path
          d="M 172 95 C 158 64 134 49 105 47 L 109 55 C 128 58 145 71 157 97 Z"
          fill="#2563EB"
        />
        <path
          d="M 114 46 C 108 44 103 45 101 47 C 104 49 108 50 114 50 Z"
          fill="#1D4ED8"
        />
        <path
          d="M 116 51 C 110 50 105 51 103 53 C 106 55 111 55 116 54 Z"
          fill="#2563EB"
        />

        {/* AI Neural Network Connecting Lines */}
        <g stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.88">
          <line x1="40" y1="42" x2="68" y2="34" />
          <line x1="68" y1="34" x2="100" y2="46" />
          <line x1="100" y1="46" x2="132" y2="34" />
          <line x1="132" y1="34" x2="160" y2="42" />
          <line x1="68" y1="34" x2="72" y2="62" />
          <line x1="132" y1="34" x2="128" y2="62" />
          <line x1="72" y1="62" x2="100" y2="46" />
          <line x1="128" y1="62" x2="100" y2="46" />
          <line x1="72" y1="62" x2="100" y2="86" />
          <line x1="128" y1="62" x2="100" y2="86" />
          <line x1="40" y1="42" x2="36" y2="70" />
          <line x1="160" y1="42" x2="164" y2="70" />
        </g>

        {/* Subtle Glowing White Nodes (flat concentric vector rings) */}
        <g>
          <circle cx="100" cy="46" r="7.5" fill="#FFFFFF" fillOpacity="0.28" />
          <circle cx="100" cy="46" r="4" fill="#FFFFFF" />

          <circle cx="68" cy="34" r="5.5" fill="#FFFFFF" fillOpacity="0.25" />
          <circle cx="68" cy="34" r="3" fill="#FFFFFF" />

          <circle cx="132" cy="34" r="5.5" fill="#FFFFFF" fillOpacity="0.25" />
          <circle cx="132" cy="34" r="3" fill="#FFFFFF" />

          <circle cx="40" cy="42" r="4.5" fill="#FFFFFF" fillOpacity="0.22" />
          <circle cx="40" cy="42" r="2.5" fill="#FFFFFF" />

          <circle cx="160" cy="42" r="4.5" fill="#FFFFFF" fillOpacity="0.22" />
          <circle cx="160" cy="42" r="2.5" fill="#FFFFFF" />

          <circle cx="72" cy="62" r="4.5" fill="#FFFFFF" fillOpacity="0.22" />
          <circle cx="72" cy="62" r="2.4" fill="#FFFFFF" />

          <circle cx="128" cy="62" r="4.5" fill="#FFFFFF" fillOpacity="0.22" />
          <circle cx="128" cy="62" r="2.4" fill="#FFFFFF" />

          <circle cx="100" cy="86" r="5" fill="#FFFFFF" fillOpacity="0.25" />
          <circle cx="100" cy="86" r="2.8" fill="#FFFFFF" />

          <circle cx="36" cy="70" r="2.2" fill="#FFFFFF" />
          <circle cx="164" cy="70" r="2.2" fill="#FFFFFF" />
        </g>
      </svg>
    </div>
  );
};

/**
 * Full BrandLogo lockup supporting horizontal (Navbar/Footer/Modal) and stacked (Auth/Hero) layouts.
 */
export const BrandLogo = ({
  variant = 'horizontal',
  theme = 'dark',
  size = 'md',
  className = '',
}) => {
  const isStacked = variant === 'stacked';
  const isDark = theme === 'dark';

  const iconSizeMap = {
    sm: isStacked ? 'w-14 h-11' : 'w-8 h-6',
    md: isStacked ? 'w-20 h-16' : 'w-9 h-7',
    lg: isStacked ? 'w-24 h-[76px]' : 'w-11 h-9',
  };

  const textSizeMap = {
    sm: 'text-[19px]',
    md: 'text-[21px]',
    lg: 'text-2xl',
  };

  if (isStacked) {
    return (
      <div
        className={`inline-flex flex-col items-center justify-center bg-white rounded-2xl px-6 py-4 ${className}`}
      >
        <BrandLogoIcon className={iconSizeMap[size] || iconSizeMap.md} />
        <span
          className={`mt-2 font-display font-extrabold tracking-tight text-[#0F4C5C] ${
            textSizeMap[size] || textSizeMap.md
          }`}
        >
          SignBridge AI
        </span>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <BrandLogoIcon
        className={iconSizeMap[size] || iconSizeMap.md}
        showWhiteTile={isDark}
      />
      <div
        className={`flex items-baseline font-display font-extrabold tracking-tight ${
          textSizeMap[size] || textSizeMap.md
        }`}
      >
        <span className={isDark ? 'text-white' : 'text-[#0F4C5C]'}>
          SignBridge
        </span>
        <span className={`ml-1.5 ${isDark ? 'text-[#2DD4BF]' : 'text-[#0D9488]'}`}>
          AI
        </span>
      </div>
    </div>
  );
};

export default BrandLogo;
