import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Globe,
  Hand,
  MessageSquare,
  Lock,
  LogIn,
  LogOut,
  Loader2,
  Edit3
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { profileAPI } from '../services/api';
import OnlineStatusBadge from '../components/OnlineStatusBadge';

const FULL_PROFILE_COPY = {
  en: {
    editProfile: 'Edit Profile',
    logout: 'Log Out',
    signInRequired: 'Sign In Required',
    signInPrompt: 'Please sign in to view your SignBridge AI profile.',
    signInBtn: 'Sign In',
    loading: 'Loading saved profile...',
    verified: 'Verified',
    noBio: 'No bio added yet.',
    born: 'Born:',
    notSpecified: 'Not specified',
    language: 'Language:',
    signLanguage: 'Sign Language:',
    prefers: 'Prefers:',
  },
  bn: {
    editProfile: 'প্রোফাইল এডিট করুন',
    logout: 'লগ আউট',
    signInRequired: 'সাইন ইন প্রয়োজন',
    signInPrompt: 'আপনার SignBridge AI প্রোফাইল দেখতে অনুগ্রহ করে সাইন ইন করুন।',
    signInBtn: 'সাইন ইন করুন',
    loading: 'সংরক্ষিত প্রোফাইল লোড হচ্ছে...',
    verified: 'ভেরিফায়েড',
    noBio: 'এখনও কোনো বায়ো যোগ করা হয়নি।',
    born: 'জন্ম:',
    notSpecified: 'উল্লেখ করা হয়নি',
    language: 'ভাষা:',
    signLanguage: 'ইশারা ভাষা:',
    prefers: 'পছন্দ:',
  },
};

export const FullProfilePage = ({ onOpenAuth }) => {
  const { user, token, isAuthenticated, logout } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const copy = FULL_PROFILE_COPY[lang] || FULL_PROFILE_COPY.en;

  const [savedProfile, setSavedProfile] = useState(user);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    const loadSaved = async () => {
      setIsLoading(true);
      if (token && !token.startsWith('local-jwt-')) {
        try {
          const res = await profileAPI.getMyProfile();
          if (!cancelled && res.data?.profile) {
            setSavedProfile(res.data.profile);
            setIsLoading(false);
            return;
          }
        } catch {
          // Fall back to saved auth user state
        }
      }
      if (!cancelled) {
        setSavedProfile(user);
        setIsLoading(false);
      }
    };

    loadSaved();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, token, user]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#EFF6FF] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-blue-100 p-8 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto mb-5 border border-blue-100">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">{copy.signInRequired}</h2>
          <p className="text-slate-600 text-sm mb-6">{copy.signInPrompt}</p>
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>{copy.signInBtn}</span>
          </button>
        </div>
      </div>
    );
  }

  const profile = savedProfile || {};
  const displayName =
    profile.full_name ||
    `${profile.first_name || ''} ${profile.last_name || ''}`.trim() ||
    'SignBridge User';
  const displayUsername =
    profile.username ||
    (profile.email ? profile.email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_') : 'user');
  const dobDisplay =
    profile.date_of_birth && profile.show_dob !== false
      ? profile.date_of_birth
      : copy.notSpecified;

  return (
    <div
      id="main-content"
      className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-[#EFF6FF] via-[#F5F8FF] to-white py-10 px-4 sm:px-6 flex items-center justify-center"
    >
      <div className="max-w-md w-full bg-white rounded-[28px] border border-blue-100 shadow-[0_18px_50px_rgba(37,99,235,0.10)] overflow-hidden">
        {isLoading ? (
          <div className="p-16 flex flex-col items-center justify-center text-slate-500 gap-3">
            <Loader2 className="w-7 h-7 animate-spin text-[#2563EB]" />
            <span className="text-sm font-medium">{copy.loading}</span>
          </div>
        ) : (
          <>
            {/* Soft Blue Wave Header */}
            <div className="h-32 bg-gradient-to-br from-[#2563EB] via-[#3B82F6] to-[#60A5FA] relative overflow-hidden">
              <svg
                viewBox="0 0 400 90"
                preserveAspectRatio="none"
                className="absolute bottom-0 left-0 w-full h-14 text-white"
              >
                <path
                  d="M0,48 C110,85 250,10 400,52 L400,90 L0,90 Z"
                  fill="currentColor"
                  fillOpacity="0.96"
                />
              </svg>

              {/* Top-Right Online Status Pill */}
              <div className="absolute top-4 right-4 z-10">
                <OnlineStatusBadge
                  isOnline={Boolean(profile.is_online)}
                  lastSeenAt={profile.last_seen_at}
                  isHidden={profile.show_online_status === false}
                  className="shadow-sm"
                />
              </div>
            </div>

            {/* Centered Profile Content */}
            <div className="px-6 sm:px-8 pb-7 -mt-16 relative z-10">
              {/* Centered Circular Avatar */}
              <div className="flex justify-center">
                <div className="relative">
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={displayName}
                      className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-lg bg-white"
                    />
                  ) : (
                    <div className="w-28 h-28 rounded-full border-4 border-white shadow-lg bg-[#2563EB] text-white flex items-center justify-center text-4xl font-extrabold">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  {profile.is_verified === true && (
                    <span
                      className="absolute bottom-1 right-1 w-7 h-7 rounded-full bg-[#2563EB] text-white border-2 border-white flex items-center justify-center shadow"
                      title={copy.verified}
                    >
                      <BadgeCheck className="w-4 h-4" />
                    </span>
                  )}
                </div>
              </div>

              {/* Centered Name, Username, Bio */}
              <div className="text-center mt-4">
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  {displayName}
                </h1>
                <p className="text-sm font-semibold text-slate-500 mt-0.5">
                  @{displayUsername}
                </p>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-sm mx-auto">
                  {profile.bio ? profile.bio : <span className="italic text-slate-400">{copy.noBio}</span>}
                </p>
              </div>

              {/* Divider */}
              <div className="my-5 border-t border-slate-100" />

              {/* Icon-Aligned Detail Rows */}
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 text-slate-700">
                  <Calendar className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>
                    <strong className="font-bold text-slate-900">{copy.born}</strong>{' '}
                    <span className={dobDisplay === copy.notSpecified ? 'text-slate-500' : ''}>{dobDisplay}</span>
                  </span>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <Globe className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>
                    <strong className="font-bold text-slate-900">{copy.language}</strong>{' '}
                    {profile.preferred_language || 'English'}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <Hand className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>
                    <strong className="font-bold text-slate-900">{copy.signLanguage}</strong>{' '}
                    {profile.sign_language || 'Bangla Sign Language'}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <MessageSquare className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>
                    <strong className="font-bold text-slate-900">{copy.prefers}</strong>{' '}
                    {profile.preferred_communication || 'Both (Sign & Voice)'}
                  </span>
                </div>
              </div>

              {/* Action Buttons: Edit Profile & Log Out */}
              <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('/profile/edit')}
                  className="flex-1 py-3.5 px-5 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-extrabold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>{copy.editProfile}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="py-3.5 px-4 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-sm font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{copy.logout}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FullProfilePage;
