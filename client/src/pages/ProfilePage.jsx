import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  MessageSquare,
  Phone,
  Shield,
  Sliders,
  Camera,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  LogIn,
  Globe,
  MapPin,
  Eye,
  EyeOff,
  Save,
  X,
  Trash2,
  KeyRound,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { profileAPI } from '../services/api';
import OnlineStatusBadge from '../components/OnlineStatusBadge';

const SECTIONS = [
  { id: 'personal', label: 'Personal Information', icon: User },
  { id: 'communication', label: 'Communication Preferences', icon: MessageSquare },
  { id: 'contact', label: 'Contact Information', icon: Phone },
  { id: 'security', label: 'Account & Security', icon: Shield },
  { id: 'accessibility', label: 'Accessibility Settings', icon: Sliders },
];

const COMMUNICATION_TYPES = ['Deaf', 'Hard of Hearing', 'Hearing', 'Prefer not to say'];
const PREFERRED_LANGUAGES = ['Bengali', 'English', 'Spanish', 'Hindi', 'Arabic'];
const SIGN_LANGUAGES = [
  { value: 'Bangla Sign Language', label: 'Bangla Sign Language (BdSL)', supported: true },
  { value: 'ASL', label: 'American Sign Language (ASL)', supported: true },
  { value: 'BSL', label: 'British Sign Language (BSL) — Coming Soon (Unavailable)', supported: false },
  { value: 'ISL', label: 'Indian Sign Language (ISL) — Coming Soon (Unavailable)', supported: false },
];
const PREFERRED_COMMUNICATIONS = ['Sign Language', 'Text', 'Voice', 'Both'];
const ACCESSIBILITY_PREFERENCES = ['Captions', 'Text Display', 'Voice Output'];
const GENDER_OPTIONS = ['', 'Male', 'Female', 'Non-binary', 'Prefer not to say'];
const COUNTRIES = [
  '',
  'Bangladesh',
  'United States',
  'United Kingdom',
  'Canada',
  'India',
  'Australia',
  'Germany',
  'France',
  'Japan',
  'Singapore',
  'Malaysia',
  'United Arab Emirates',
  'Saudi Arabia',
  'Other',
];

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
];

const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,30}$/;

const buildFormFromUser = (u, a11y) => {
  const fullName = u?.full_name || '';
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const derivedFirst = u?.first_name ?? (parts[0] || '');
  const derivedLast = u?.last_name ?? (parts.slice(1).join(' ') || '');
  const fallbackUsername = u?.username || (u?.email ? u.email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_') : '');

  return {
    first_name: derivedFirst,
    last_name: derivedLast,
    username: fallbackUsername,
    email: u?.email || '',
    avatar_url: u?.avatar_url || '',
    date_of_birth: u?.date_of_birth || '',
    gender: u?.gender || '',
    bio: u?.bio || '',
    communication_type: u?.communication_type || 'Prefer not to say',
    preferred_language: u?.preferred_language || 'English',
    sign_language: u?.sign_language || 'Bangla Sign Language',
    preferred_communication: u?.preferred_communication || 'Both',
    accessibility_preference: u?.accessibility_preference || 'Captions',
    accessibility_settings: {
      highContrast: u?.accessibility_settings?.highContrast ?? a11y.highContrast ?? false,
      fontSize: u?.accessibility_settings?.fontSize ?? a11y.fontSize ?? 'normal',
      soundEffects: u?.accessibility_settings?.soundEffects ?? a11y.soundEffects ?? true,
    },
    phone_number: u?.phone_number || '',
    country: u?.country || '',
    location: u?.location || '',
    profile_visibility: u?.profile_visibility || 'public',
    show_email: Boolean(u?.show_email),
    show_phone: Boolean(u?.show_phone),
    show_online_status: u?.show_online_status === undefined ? true : Boolean(u.show_online_status),
  };
};

export const ProfilePage = ({ onOpenAuth }) => {
  const { user, token, isAuthenticated, updateUserProfile } = useAuth();
  const a11y = useAccessibility();

  const [activeSection, setActiveSection] = useState('personal');
  const [savedSnapshot, setSavedSnapshot] = useState(null);
  const [form, setForm] = useState(() => buildFormFromUser(user, a11y));
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState(null); // { type: 'success' | 'error', text: string }

  // Username availability state
  const [usernameStatus, setUsernameStatus] = useState({
    checking: false,
    available: true,
    message: '',
  });

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState(null);

  const fileInputRef = useRef(null);

  // Load saved profile from backend when authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      setIsLoadingProfile(false);
      return;
    }

    let cancelled = false;
    const loadProfile = async () => {
      setIsLoadingProfile(true);
      if (token && !token.startsWith('local-jwt-')) {
        try {
          const res = await profileAPI.getMyProfile();
          if (!cancelled && res.data?.profile) {
            const loaded = res.data.profile;
            updateUserProfile(loaded);
            const initialForm = buildFormFromUser(loaded, a11y);
            setForm(initialForm);
            setSavedSnapshot(initialForm);
            setIsLoadingProfile(false);
            return;
          }
        } catch (err) {
          console.warn('Could not load profile from server, using cached profile:', err);
        }
      }

      if (!cancelled) {
        const fallbackForm = buildFormFromUser(user, a11y);
        setForm(fallbackForm);
        setSavedSnapshot(fallbackForm);
        setIsLoadingProfile(false);
      }
    };

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, token]);

  // Debounced username availability validation
  useEffect(() => {
    if (!isAuthenticated) return;
    const trimmed = (form.username || '').trim().toLowerCase();

    if (!trimmed) {
      setUsernameStatus({ checking: false, available: false, message: 'Username is required.' });
      return;
    }
    if (!USERNAME_REGEX.test(trimmed)) {
      setUsernameStatus({
        checking: false,
        available: false,
        message: '3-30 chars: letters, numbers, underscores only.',
      });
      return;
    }
    if (savedSnapshot && trimmed === (savedSnapshot.username || '').toLowerCase()) {
      setUsernameStatus({ checking: false, available: true, message: 'Current username.' });
      return;
    }
    if (!token || token.startsWith('local-jwt-')) {
      setUsernameStatus({ checking: false, available: true, message: 'Username format is valid.' });
      return;
    }

    let cancelled = false;
    setUsernameStatus({ checking: true, available: true, message: 'Checking availability...' });

    const timer = setTimeout(async () => {
      try {
        const res = await profileAPI.checkUsername(trimmed);
        if (!cancelled) {
          setUsernameStatus({
            checking: false,
            available: Boolean(res.data?.available),
            message: res.data?.message || '',
          });
        }
      } catch {
        if (!cancelled) {
          setUsernameStatus({ checking: false, available: true, message: '' });
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [form.username, isAuthenticated, savedSnapshot, token]);

  const generatedFullName = `${(form.first_name || '').trim()} ${(form.last_name || '').trim()}`.trim() || 'SignBridge User';

  const isDirty = savedSnapshot
    ? JSON.stringify(form) !== JSON.stringify(savedSnapshot)
    : false;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (notification) setNotification(null);
  };

  const updateA11yField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      accessibility_settings: {
        ...prev.accessibility_settings,
        [field]: value,
      },
    }));
    if (notification) setNotification(null);
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setNotification({ type: 'error', text: 'Please select a valid image file (PNG, JPG, WebP).' });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 320;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        updateField('avatar_url', dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCancel = () => {
    if (savedSnapshot) {
      setForm(savedSnapshot);
    }
    setNotification(null);
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    setNotification(null);

    const firstName = (form.first_name || '').trim();
    const lastName = (form.last_name || '').trim();
    const username = (form.username || '').trim().toLowerCase();

    if (!firstName || !lastName) {
      setActiveSection('personal');
      setNotification({ type: 'error', text: 'First Name and Last Name are required.' });
      return;
    }
    if (!USERNAME_REGEX.test(username)) {
      setActiveSection('personal');
      setNotification({ type: 'error', text: 'Please enter a valid username (3-30 letters, numbers, or underscores).' });
      return;
    }
    if (!usernameStatus.available) {
      setActiveSection('personal');
      setNotification({ type: 'error', text: usernameStatus.message || 'Username is unavailable.' });
      return;
    }
    if ((form.bio || '').length > 200) {
      setActiveSection('personal');
      setNotification({ type: 'error', text: 'Bio cannot exceed 200 characters.' });
      return;
    }

    const payload = {
      ...form,
      first_name: firstName,
      last_name: lastName,
      full_name: `${firstName} ${lastName}`.trim(),
      username,
      bio: (form.bio || '').trim(),
    };

    setIsSaving(true);
    try {
      let updatedProfile = payload;
      if (token && !token.startsWith('local-jwt-')) {
        const res = await profileAPI.updateMyProfile(payload);
        updatedProfile = res.data?.profile || payload;
      }

      updateUserProfile(updatedProfile);

      // Sync AccessibilityContext immediately
      a11y.setHighContrast(Boolean(updatedProfile.accessibility_settings?.highContrast));
      a11y.setFontSize(updatedProfile.accessibility_settings?.fontSize || 'normal');
      if (typeof updatedProfile.accessibility_settings?.soundEffects === 'boolean' &&
          updatedProfile.accessibility_settings.soundEffects !== a11y.soundEffects) {
        a11y.toggleSound();
      }

      const nextSnapshot = buildFormFromUser(updatedProfile, a11y);
      setForm(nextSnapshot);
      setSavedSnapshot(nextSnapshot);
      setNotification({ type: 'success', text: 'Your profile changes have been saved.' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save profile changes. Please try again.';
      setNotification({ type: 'error', text: msg });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordNotice(null);

    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordNotice({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    if (passwordForm.new_password.length < 8) {
      setPasswordNotice({ type: 'error', text: 'New password must be at least 8 characters long.' });
      return;
    }
    if (!token || token.startsWith('local-jwt-')) {
      setPasswordNotice({ type: 'error', text: 'Password changes require a live server account session.' });
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const res = await profileAPI.updatePassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      });
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
      setPasswordNotice({ type: 'success', text: res.data?.message || 'Password updated successfully.' });
    } catch (err) {
      setPasswordNotice({
        type: 'error',
        text: err.response?.data?.message || 'Could not update password.',
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-lg">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-5 border border-brand-100">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Sign In Required</h2>
          <p className="text-slate-600 text-sm mb-6 leading-relaxed">
            Please sign in to view and manage your SignBridge AI profile, communication preferences, and privacy settings.
          </p>
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In to Manage Profile</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="main-content" className="min-h-[calc(100vh-4rem)] bg-[#F5F7FF] py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Profile Management
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Manage your personal identity, sign &amp; voice preferences, privacy controls, and accessibility settings.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <OnlineStatusBadge
              isOnline={user?.is_online ?? true}
              lastSeenAt={user?.last_seen_at}
              isHidden={!form.show_online_status}
            />
          </div>
        </div>

        {/* Global Notification Banner */}
        {notification && (
          <div
            role="alert"
            className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-sm font-semibold shadow-sm ${
              notification.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {notification.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <span>{notification.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotification(null)}
              className="p-1 rounded-lg hover:bg-black/5"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Live Profile Preview + Section Navigation */}
          <aside className="lg:col-span-4 space-y-5">
            {/* Live Profile Preview Card */}
            <div className="bg-white rounded-2xl border border-[#E1E7FB] shadow-sm overflow-hidden">
              <div className="h-20 bg-gradient-to-r from-[#2F55E6] to-[#6B3FE0] relative">
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-[11px] font-bold uppercase tracking-wider">
                  Profile Preview
                </span>
              </div>
              <div className="px-5 pb-5 -mt-10">
                <div className="flex items-end justify-between gap-3">
                  <div className="relative">
                    {form.avatar_url ? (
                      <img
                        src={form.avatar_url}
                        alt={generatedFullName}
                        className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-md bg-white"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-2xl border-4 border-white shadow-md bg-gradient-to-br from-[#2F55E6] to-[#6B3FE0] text-white flex items-center justify-center text-2xl font-extrabold">
                        {generatedFullName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="absolute -bottom-1 -right-1">
                      <OnlineStatusBadge
                        isOnline={user?.is_online ?? true}
                        lastSeenAt={user?.last_seen_at}
                        isHidden={!form.show_online_status}
                        dotOnly
                      />
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#F5F7FF] border border-[#E1E7FB] text-[11px] font-bold text-[#2F55E6]">
                    {form.profile_visibility === 'public'
                      ? 'Public Profile'
                      : form.profile_visibility === 'connections'
                      ? 'Connections Only'
                      : 'Private Profile'}
                  </span>
                </div>

                <div className="mt-3">
                  <h2 className="text-lg font-extrabold text-slate-900 leading-tight">{generatedFullName}</h2>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    @{form.username || 'username'}
                  </p>
                </div>

                {form.bio && (
                  <p className="mt-3 text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    {form.bio}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-1.5">
                  <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 text-[11px] font-bold">
                    {form.communication_type}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[11px] font-bold">
                    {form.sign_language}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-semibold">
                    {form.preferred_language} · {form.preferred_communication}
                  </span>
                </div>

                {(form.country || form.location) && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{[form.location, form.country].filter(Boolean).join(', ')}</span>
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Email &amp; phone stay private in public views</span>
                </div>
              </div>
            </div>

            {/* 5-Section Navigation Menu */}
            <nav
              aria-label="Profile sections"
              className="bg-white rounded-2xl border border-[#E1E7FB] p-2 shadow-sm flex lg:flex-col gap-1 overflow-x-auto"
            >
              {SECTIONS.map((section) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSection(section.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap text-left ${
                      isActive
                        ? 'bg-[#2F55E6] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-[#F5F7FF] hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{section.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right Column: Active Section Form */}
          <main className="lg:col-span-8">
            <form
              onSubmit={handleSaveChanges}
              className="bg-white rounded-2xl border border-[#E1E7FB] shadow-sm overflow-hidden"
            >
              {isLoadingProfile ? (
                <div className="p-12 flex flex-col items-center justify-center text-slate-500 gap-3">
                  <Loader2 className="w-7 h-7 animate-spin text-[#2F55E6]" />
                  <span className="text-sm font-medium">Loading your profile...</span>
                </div>
              ) : (
                <div className="p-5 sm:p-7 space-y-6">
                  {/* SECTION 1: PERSONAL INFORMATION */}
                  {activeSection === 'personal' && (
                    <div className="space-y-5">
                      <div className="border-b border-slate-100 pb-3">
                        <h2 className="text-lg font-extrabold text-slate-900">Personal Information</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Update your profile photo, display name, unique username, and short bio.
                        </p>
                      </div>

                      {/* Profile Picture */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-[#F5F7FF] border border-[#E1E7FB]">
                        {form.avatar_url ? (
                          <img
                            src={form.avatar_url}
                            alt="Avatar preview"
                            className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#2F55E6] to-[#6B3FE0] text-white flex items-center justify-center text-2xl font-extrabold shrink-0">
                            {generatedFullName.charAt(0).toUpperCase()}
                          </div>
                        )}

                        <div className="space-y-2.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              onChange={handleAvatarUpload}
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="px-3.5 py-2 rounded-xl bg-[#2F55E6] hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>Upload Photo</span>
                            </button>
                            {form.avatar_url && (
                              <button
                                type="button"
                                onClick={() => updateField('avatar_url', '')}
                                className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs font-semibold flex items-center gap-1 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-slate-500">Or pick an avatar:</span>
                            <div className="flex items-center gap-1.5">
                              {PRESET_AVATARS.map((url, idx) => (
                                <button
                                  key={url}
                                  type="button"
                                  onClick={() => updateField('avatar_url', url)}
                                  className={`w-7 h-7 rounded-full overflow-hidden border-2 transition-all ${
                                    form.avatar_url === url ? 'border-[#2F55E6] scale-110' : 'border-white hover:border-slate-300'
                                  }`}
                                  title={`Avatar preset ${idx + 1}`}
                                >
                                  <img src={url} alt="" className="w-full h-full object-cover" />
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* First Name & Last Name */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="first_name" className="block text-xs font-bold text-slate-700 mb-1.5">
                            First Name <span className="text-rose-500">*</span>
                          </label>
                          <input
                            id="first_name"
                            type="text"
                            required
                            value={form.first_name}
                            onChange={(e) => updateField('first_name', e.target.value)}
                            placeholder="e.g. Alex"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="last_name" className="block text-xs font-bold text-slate-700 mb-1.5">
                            Last Name <span className="text-rose-500">*</span>
                          </label>
                          <input
                            id="last_name"
                            type="text"
                            required
                            value={form.last_name}
                            onChange={(e) => updateField('last_name', e.target.value)}
                            placeholder="e.g. Rivera"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none"
                          />
                        </div>
                      </div>

                      {/* Auto-generated Full Name + Username */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Full Name (Auto-generated)
                          </label>
                          <input
                            type="text"
                            readOnly
                            value={generatedFullName}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-600 cursor-not-allowed"
                          />
                        </div>

                        <div>
                          <label htmlFor="username" className="block text-xs font-bold text-slate-700 mb-1.5">
                            Unique Username <span className="text-rose-500">*</span>
                          </label>
                          <div className="relative">
                            <span className="absolute left-3.5 top-2.5 text-sm font-bold text-slate-400">@</span>
                            <input
                              id="username"
                              type="text"
                              required
                              value={form.username}
                              onChange={(e) => updateField('username', e.target.value.replace(/\s+/g, ''))}
                              placeholder="alex_rivera"
                              className={`w-full pl-8 pr-9 py-2.5 rounded-xl border text-sm text-slate-900 outline-none ${
                                !usernameStatus.available
                                  ? 'border-rose-400 focus:ring-2 focus:ring-rose-100'
                                  : 'border-slate-300 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100'
                              }`}
                            />
                            {usernameStatus.checking && (
                              <Loader2 className="w-4 h-4 animate-spin text-slate-400 absolute right-3 top-3" />
                            )}
                          </div>
                          {usernameStatus.message && (
                            <p
                              className={`mt-1 text-[11px] font-semibold ${
                                usernameStatus.checking
                                  ? 'text-slate-500'
                                  : usernameStatus.available
                                  ? 'text-emerald-600'
                                  : 'text-rose-600'
                              }`}
                            >
                              {usernameStatus.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Date of Birth & Gender */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="date_of_birth" className="block text-xs font-bold text-slate-700 mb-1.5">
                            Date of Birth <span className="text-slate-400 font-normal">(Optional)</span>
                          </label>
                          <input
                            id="date_of_birth"
                            type="date"
                            value={form.date_of_birth}
                            onChange={(e) => updateField('date_of_birth', e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="gender" className="block text-xs font-bold text-slate-700 mb-1.5">
                            Gender <span className="text-slate-400 font-normal">(Optional)</span>
                          </label>
                          <select
                            id="gender"
                            value={form.gender}
                            onChange={(e) => updateField('gender', e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none"
                          >
                            {GENDER_OPTIONS.map((g) => (
                              <option key={g || 'empty'} value={g}>
                                {g || 'Select gender'}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Bio */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label htmlFor="bio" className="block text-xs font-bold text-slate-700">
                            Bio <span className="text-slate-400 font-normal">(Optional, max 200 characters)</span>
                          </label>
                          <span
                            className={`text-[11px] font-bold ${
                              (form.bio || '').length >= 190 ? 'text-amber-600' : 'text-slate-400'
                            }`}
                          >
                            {(form.bio || '').length} / 200
                          </span>
                        </div>
                        <textarea
                          id="bio"
                          rows={3}
                          maxLength={200}
                          value={form.bio}
                          onChange={(e) => updateField('bio', e.target.value)}
                          placeholder="Tell others how you prefer to communicate..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none resize-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* SECTION 2: COMMUNICATION PREFERENCES */}
                  {activeSection === 'communication' && (
                    <div className="space-y-5">
                      <div className="border-b border-slate-100 pb-3">
                        <h2 className="text-lg font-extrabold text-slate-900">Communication Preferences</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Customize your hearing profile, languages, and preferred communication mode anytime.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="communication_type" className="block text-xs font-bold text-slate-700 mb-1.5">
                            Communication Type
                          </label>
                          <select
                            id="communication_type"
                            value={form.communication_type}
                            onChange={(e) => updateField('communication_type', e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none"
                          >
                            {COMMUNICATION_TYPES.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="preferred_language" className="block text-xs font-bold text-slate-700 mb-1.5">
                            Preferred Language
                          </label>
                          <select
                            id="preferred_language"
                            value={form.preferred_language}
                            onChange={(e) => updateField('preferred_language', e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none"
                          >
                            {PREFERRED_LANGUAGES.map((langOpt) => (
                              <option key={langOpt} value={langOpt}>{langOpt}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="sign_language" className="block text-xs font-bold text-slate-700 mb-1.5">
                            Sign Language
                          </label>
                          <select
                            id="sign_language"
                            value={form.sign_language}
                            onChange={(e) => updateField('sign_language', e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none"
                          >
                            {SIGN_LANGUAGES.map((sl) => (
                              <option key={sl.value} value={sl.value} disabled={!sl.supported}>
                                {sl.label}
                              </option>
                            ))}
                          </select>
                          <p className="mt-1 text-[11px] text-slate-500">
                            Only currently supported sign languages are selectable; upcoming ones are marked unavailable.
                          </p>
                        </div>

                        <div>
                          <label htmlFor="preferred_communication" className="block text-xs font-bold text-slate-700 mb-1.5">
                            Preferred Communication
                          </label>
                          <select
                            id="preferred_communication"
                            value={form.preferred_communication}
                            onChange={(e) => updateField('preferred_communication', e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none"
                          >
                            {PREFERRED_COMMUNICATIONS.map((mode) => (
                              <option key={mode} value={mode}>{mode}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-2">
                          Accessibility Preference
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {ACCESSIBILITY_PREFERENCES.map((pref) => {
                            const selected = form.accessibility_preference === pref;
                            return (
                              <button
                                key={pref}
                                type="button"
                                onClick={() => updateField('accessibility_preference', pref)}
                                className={`p-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                                  selected
                                    ? 'bg-[#2F55E6] text-white border-[#2F55E6] shadow-sm'
                                    : 'bg-[#F5F7FF] text-slate-700 border-[#E1E7FB] hover:border-[#2F55E6]/50'
                                }`}
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>{pref}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SECTION 3: CONTACT INFORMATION */}
                  {activeSection === 'contact' && (
                    <div className="space-y-5">
                      <div className="border-b border-slate-100 pb-3">
                        <h2 className="text-lg font-extrabold text-slate-900">Contact Information</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Manage optional contact details and control what others can see.
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-2.5 text-xs text-blue-900">
                        <Lock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Privacy Protected:</strong> Your email address and phone number remain private by default and are never exposed in public profiles or search results.
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="phone_number" className="block text-xs font-bold text-slate-700 mb-1.5">
                            Phone Number <span className="text-slate-400 font-normal">(Optional, Private)</span>
                          </label>
                          <input
                            id="phone_number"
                            type="tel"
                            value={form.phone_number}
                            onChange={(e) => updateField('phone_number', e.target.value)}
                            placeholder="+880 1XXX-XXXXXX"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="country" className="block text-xs font-bold text-slate-700 mb-1.5">
                            Country
                          </label>
                          <div className="relative">
                            <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                            <select
                              id="country"
                              value={form.country}
                              onChange={(e) => updateField('country', e.target.value)}
                              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none"
                            >
                              {COUNTRIES.map((c) => (
                                <option key={c || 'empty'} value={c}>
                                  {c || 'Select country'}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="location" className="block text-xs font-bold text-slate-700 mb-1.5">
                          Location / City <span className="text-slate-400 font-normal">(Optional)</span>
                        </label>
                        <div className="relative">
                          <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            id="location"
                            type="text"
                            value={form.location}
                            onChange={(e) => updateField('location', e.target.value)}
                            placeholder="e.g. Dhaka, Bangladesh"
                            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="profile_visibility" className="block text-xs font-bold text-slate-700 mb-1.5">
                          Profile Visibility
                        </label>
                        <select
                          id="profile_visibility"
                          value={form.profile_visibility}
                          onChange={(e) => updateField('profile_visibility', e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none"
                        >
                          <option value="public">Public — Visible to SignBridge community (excludes private contact info)</option>
                          <option value="connections">Connections Only — Visible to active conversation partners</option>
                          <option value="private">Private — Hidden from public profile lookups</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* SECTION 4: ACCOUNT & SECURITY */}
                  {activeSection === 'security' && (
                    <div className="space-y-6">
                      <div className="border-b border-slate-100 pb-3">
                        <h2 className="text-lg font-extrabold text-slate-900">Account &amp; Security</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Manage your online presence privacy, account visibility, and password.
                        </p>
                      </div>

                      {/* Account Email (Private by default, tied to signed-in user) */}
                      <div className="p-4 rounded-2xl bg-[#F5F7FF] border border-[#E1E7FB] space-y-2.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <label htmlFor="account_email" className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                            Account Email
                          </label>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-600 self-start sm:self-auto">
                            <Lock className="w-3 h-3 text-slate-400" />
                            Private by default
                          </span>
                        </div>
                        <input
                          id="account_email"
                          type="email"
                          value={form.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          placeholder="your.email@gmail.com"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:border-[#2F55E6] focus:ring-2 focus:ring-blue-100 outline-none"
                        />
                        <p className="text-[11px] text-slate-500">
                          Automatically reflects the email you signed in or registered with. Kept private and never shown publicly.
                        </p>
                      </div>

                      {/* Online Status Privacy Toggle */}
                      <div className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {form.show_online_status ? (
                              <Eye className="w-4 h-4 text-[#2F55E6]" />
                            ) : (
                              <EyeOff className="w-4 h-4 text-slate-400" />
                            )}
                            <span className="text-sm font-bold text-slate-900">Show Online Status</span>
                          </div>
                          <p className="text-xs text-slate-500">
                            Allow others to see when you are online (blue dot) or your last seen time.
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={form.show_online_status}
                          onClick={() => updateField('show_online_status', !form.show_online_status)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            form.show_online_status ? 'bg-[#2F55E6]' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                              form.show_online_status ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Password Change Sub-section */}
                      <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-4">
                        <div className="flex items-center gap-2">
                          <KeyRound className="w-4 h-4 text-[#2F55E6]" />
                          <h3 className="text-sm font-extrabold text-slate-900">Change Password</h3>
                        </div>

                        {passwordNotice && (
                          <div
                            className={`p-3 rounded-xl text-xs font-semibold border ${
                              passwordNotice.type === 'success'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-rose-50 border-rose-200 text-rose-800'
                            }`}
                          >
                            {passwordNotice.text}
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {user?.has_password !== false && (
                            <input
                              type="password"
                              value={passwordForm.current_password}
                              onChange={(e) => setPasswordForm((p) => ({ ...p, current_password: e.target.value }))}
                              placeholder="Current password"
                              className="px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm outline-none focus:border-[#2F55E6]"
                            />
                          )}
                          <input
                            type="password"
                            value={passwordForm.new_password}
                            onChange={(e) => setPasswordForm((p) => ({ ...p, new_password: e.target.value }))}
                            placeholder="New password (8+ chars)"
                            className="px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm outline-none focus:border-[#2F55E6]"
                          />
                          <input
                            type="password"
                            value={passwordForm.confirm_password}
                            onChange={(e) => setPasswordForm((p) => ({ ...p, confirm_password: e.target.value }))}
                            placeholder="Confirm new password"
                            className="px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm outline-none focus:border-[#2F55E6]"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handlePasswordSubmit}
                          disabled={isUpdatingPassword || !passwordForm.new_password}
                          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-40 transition-colors"
                        >
                          {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* SECTION 5: ACCESSIBILITY SETTINGS */}
                  {activeSection === 'accessibility' && (
                    <div className="space-y-5">
                      <div className="border-b border-slate-100 pb-3">
                        <h2 className="text-lg font-extrabold text-slate-900">Accessibility Settings</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Personalize display contrast, text scaling, and audio/visual cues. Saved to your account.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-2">
                          Primary Output Preference
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {ACCESSIBILITY_PREFERENCES.map((pref) => (
                            <button
                              key={pref}
                              type="button"
                              onClick={() => updateField('accessibility_preference', pref)}
                              className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                                form.accessibility_preference === pref
                                  ? 'bg-[#2F55E6] text-white border-[#2F55E6]'
                                  : 'bg-[#F5F7FF] text-slate-700 border-[#E1E7FB] hover:border-[#2F55E6]/50'
                              }`}
                            >
                              {pref}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-bold text-slate-900">High Contrast Mode</p>
                            <p className="text-xs text-slate-500">Increases text and border contrast for clearer readability.</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={form.accessibility_settings.highContrast}
                            onClick={() => updateA11yField('highContrast', !form.accessibility_settings.highContrast)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                              form.accessibility_settings.highContrast ? 'bg-[#2F55E6]' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                form.accessibility_settings.highContrast ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-bold text-slate-900">Text Size</p>
                            <p className="text-xs text-slate-500">Scale interface and caption typography.</p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {[
                              { id: 'normal', label: 'Normal (1x)' },
                              { id: 'large', label: 'Large (1.2x)' },
                              { id: 'xlarge', label: 'Extra (1.4x)' },
                            ].map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateA11yField('fontSize', opt.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                                  form.accessibility_settings.fontSize === opt.id
                                    ? 'bg-[#2F55E6] text-white border-[#2F55E6]'
                                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-bold text-slate-900">Sound Cues</p>
                            <p className="text-xs text-slate-500">Play subtle audio notifications when new messages arrive.</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={form.accessibility_settings.soundEffects}
                            onClick={() => updateA11yField('soundEffects', !form.accessibility_settings.soundEffects)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                              form.accessibility_settings.soundEffects ? 'bg-[#2F55E6]' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                form.accessibility_settings.soundEffects ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Footer Action Bar: Save Changes & Cancel */}
              <div className="px-5 sm:px-7 py-4 bg-[#F5F7FF] border-t border-[#E1E7FB] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-slate-500 font-medium">
                  {isDirty ? 'You have unsaved changes.' : 'All changes are up to date.'}
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={!isDirty || isSaving}
                    className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold disabled:opacity-40 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving || usernameStatus.checking}
                    className="px-5 py-2.5 rounded-xl bg-[#2F55E6] hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold shadow-sm disabled:opacity-50 transition-all flex items-center gap-2"
                  >
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>
            </form>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
