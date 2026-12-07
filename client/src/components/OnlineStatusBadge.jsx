import React from 'react';
import { useLanguage } from '../context/LanguageContext';

/**
 * Formats a timestamp into a human-readable relative "Last seen" string.
 */
export function formatLastSeen(lastSeenAt, lang = 'en') {
  const isBn = lang === 'bn';
  if (!lastSeenAt) return isBn ? 'কিছুক্ষণ আগে' : 'Recently';
  const date = new Date(lastSeenAt);
  if (Number.isNaN(date.getTime())) return isBn ? 'কিছুক্ষণ আগে' : 'Recently';

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 60) return isBn ? 'এইমাত্র' : 'Just now';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return isBn
      ? `${diffMinutes} মিনিট আগে`
      : `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return isBn
      ? `${diffHours} ঘণ্টা আগে`
      : `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return isBn
      ? `${diffDays} দিন আগে`
      : `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
  }

  return date.toLocaleDateString(isBn ? 'bn-BD' : undefined);
}

/**
 * Genuine online presence indicator compatible with profile cards and avatar badges.
 * - Blue dot: Online
 * - Grey dot: Offline + Last seen
 */
export const OnlineStatusBadge = ({
  isOnline = false,
  lastSeenAt = null,
  isHidden = false,
  dotOnly = false,
  className = ''
}) => {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';

  if (dotOnly) {
    if (isHidden) return null;
    return (
      <span
        className={`inline-block w-2.5 h-2.5 rounded-full ring-2 ring-white ${
          isOnline ? 'bg-blue-500' : 'bg-slate-400'
        } ${className}`}
        title={
          isOnline
            ? isBn ? 'অনলাইন' : 'Online'
            : isBn
            ? `অফলাইন · সর্বশেষ দেখা ${formatLastSeen(lastSeenAt, lang)}`
            : `Offline · Last seen ${formatLastSeen(lastSeenAt, lang)}`
        }
        aria-label={isOnline ? (isBn ? 'অনলাইন' : 'Online') : (isBn ? 'অফলাইন' : 'Offline')}
      />
    );
  }

  if (isHidden) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200 ${className}`}
      >
        <span className="w-2 h-2 rounded-full bg-slate-400" aria-hidden="true" />
        <span>{isBn ? 'স্ট্যাটাস লুকানো' : 'Status hidden'}</span>
      </span>
    );
  }

  if (isOnline) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 ${className}`}
      >
        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" aria-hidden="true" />
        <span>{isBn ? 'অনলাইন' : 'Online'}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 ${className}`}
    >
      <span className="w-2 h-2 rounded-full bg-slate-400" aria-hidden="true" />
      <span>
        {isBn
          ? `অফলাইন · সর্বশেষ দেখা ${formatLastSeen(lastSeenAt, lang)}`
          : `Offline · Last seen ${formatLastSeen(lastSeenAt, lang)}`}
      </span>
    </span>
  );
};

export default OnlineStatusBadge;
