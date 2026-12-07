import React from 'react';

/**
 * Formats a timestamp into a human-readable relative "Last seen" string.
 */
export function formatLastSeen(lastSeenAt) {
  if (!lastSeenAt) return 'Recently';
  const date = new Date(lastSeenAt);
  if (Number.isNaN(date.getTime())) return 'Recently';

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 60) return 'Just now';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
  }

  return date.toLocaleDateString();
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
  if (dotOnly) {
    if (isHidden) return null;
    return (
      <span
        className={`inline-block w-2.5 h-2.5 rounded-full ring-2 ring-white ${
          isOnline ? 'bg-blue-500' : 'bg-slate-400'
        } ${className}`}
        title={isOnline ? 'Online' : `Offline · Last seen ${formatLastSeen(lastSeenAt)}`}
        aria-label={isOnline ? 'Online' : 'Offline'}
      />
    );
  }

  if (isHidden) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200 ${className}`}
      >
        <span className="w-2 h-2 rounded-full bg-slate-400" aria-hidden="true" />
        <span>Status hidden</span>
      </span>
    );
  }

  if (isOnline) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 ${className}`}
      >
        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" aria-hidden="true" />
        <span>Online</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 ${className}`}
    >
      <span className="w-2 h-2 rounded-full bg-slate-400" aria-hidden="true" />
      <span>Offline · Last seen {formatLastSeen(lastSeenAt)}</span>
    </span>
  );
};

export default OnlineStatusBadge;
