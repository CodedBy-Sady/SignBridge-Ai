import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  UserCog,
  Hand,
  Mail,
  Shield,
  Accessibility,
  Camera,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Globe,
  MapPin,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  X,
  Trash2,
  KeyRound,
  Calendar,
  UploadCloud,
  MessageSquare,
  Settings,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { useLanguage } from '../context/LanguageContext';
import { profileAPI } from '../services/api';
import OnlineStatusBadge from '../components/OnlineStatusBadge';

const PROFILE_COPY = {
  en: {
    pageTitle: 'Profile Update',
    pageSubtitle: 'Keep your profile up to date to make better connections',
    backToProfile: 'View Profile',
    logout: 'Log Out',
    signInRequired: 'Sign In Required',
    signInPrompt: 'Please sign in to view and manage your SignBridge AI profile, communication preferences, and privacy settings.',
    signInBtn: 'Sign In to Manage Profile',
    previewTitle: 'Profile Preview',
    viewFullProfile: 'View Full Profile',
    born: 'Born:',
    notSpecified: 'Not specified',
    languageLabel: 'Language:',
    signLangLabel: 'Sign Language:',
    prefersLabel: 'Prefers:',
    loadingProfile: 'Loading your profile...',
    cancel: 'Cancel',
    saveChanges: 'Save Changes',
    saving: 'Saving...',
    sections: {
      personal: 'Personal Information',
      communication: 'Communication Preferences',
      contact: 'Contact Information',
      security: 'Account & Security',
      accessibility: 'Accessibility Settings',
    },
    personal: {
      title: 'Personal Information',
      changePhoto: 'Change Photo',
      remove: 'Remove',
      uploadHint: 'JPG, PNG (Max 2MB)',
      pickAvatar: 'Presets:',
      firstName: 'First Name',
      lastName: 'Last Name',
      username: 'Username',
      availableBadge: 'Available',
      dob: 'Date of Birth',
      gender: 'Gender',
      selectGender: 'Select gender',
      bio: 'Bio',
      bioPlaceholder: 'Tell others how you prefer to communicate...',
      firstPlaceholder: 'e.g. Sujon',
      lastPlaceholder: 'e.g. Ahmed',
    },
    communication: {
      title: 'Communication Preferences',
      commType: 'Communication Type',
      prefLang: 'Preferred Language',
      signLang: 'Sign Language',
      signLangNote: 'Only supported sign languages are selectable; upcoming ones are marked unavailable.',
      prefComm: 'Preferred Communication',
      a11yPref: 'Accessibility Preference',
    },
    contact: {
      title: 'Contact Information',
      subtitle: 'Manage optional contact details and control what others can see.',
      privacyTitle: 'Privacy Protected:',
      privacyBody: 'Your email address and phone number remain private by default and are never exposed in public profiles or search results.',
      emailLabel: 'Email Address',
      phone: 'Phone Number',
      optionalPrivate: 'Optional, Private',
      country: 'Country',
      selectCountry: 'Select country',
      location: 'Location / City',
      locationPlaceholder: 'e.g. Dhaka, Bangladesh',
      visibility: 'Profile Visibility',
      visPublic: 'Public',
      visConnections: 'Connections Only',
      visPrivate: 'Private',
    },
    security: {
      title: 'Account & Security',
      subtitle: 'Manage your account information, login security, password, and account deletion.',
      accountInfoTitle: 'Account Information',
      accountEmail: 'Registered Email',
      accountRole: 'Account Role',
      privateByDefault: 'Private by default',
      emailHelp: 'Automatically reflects the email you signed in or registered with. Kept private and never shown publicly.',
      loginSecurityTitle: 'Login & Presence Security',
      showOnlineTitle: 'Show Online Status',
      showOnlineDesc: 'Allow others to see when you are online or your last seen time.',
      showDobTitle: 'Show Date of Birth on Full Profile',
      showDobDesc: 'Display your date of birth on your Full Profile page.',
      changePassword: 'Change Password',
      currentPassword: 'Current password',
      newPassword: 'New password (8+ chars)',
      confirmPassword: 'Confirm new password',
      updatePassword: 'Update Password',
      updating: 'Updating...',
      deleteTitle: 'Delete Account',
      deleteDesc: 'Permanently delete your account and saved profile data. This action cannot be undone.',
      deleteConfirmLabel: 'Type DELETE to confirm',
      deleteBtn: 'Delete Account',
      deleting: 'Deleting...',
    },
    accessibility: {
      title: 'Accessibility Settings',
      subtitle: 'Personalize text size, contrast, captions, voice output, theme, and notifications.',
      primaryOutput: 'Accessibility Preference',
      highContrast: 'High Contrast Mode',
      highContrastDesc: 'Increases text and border contrast for clearer readability.',
      textSize: 'Text Size',
      textSizeDesc: 'Scale interface and caption typography.',
      normal: 'Normal (1x)',
      large: 'Large (1.2x)',
      xlarge: 'Extra (1.4x)',
      captionsPref: 'Captions Preference',
      captionsPrefDesc: 'Show live real-time captions during conversations.',
      voicePref: 'Voice Output Preference',
      voicePrefDesc: 'Speak reconstructed sign sentences aloud automatically.',
      themeMode: 'Dark / Light Mode',
      themeModeDesc: 'Choose your preferred interface appearance.',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
      notifications: 'Notification Preferences',
      notificationsDesc: 'Play subtle audio and visual alerts when new messages arrive.',
    },
    messages: {
      usernameRequired: 'Username is required.',
      usernameInvalid: '3-30 chars: letters, numbers, underscores only.',
      usernameCurrent: 'Available',
      usernameValid: 'Available',
      usernameChecking: 'Checking...',
      invalidImage: 'Please select a valid image file (PNG, JPG, WebP, or GIF).',
      imageTooLarge: 'Image file size must be 2 MB or smaller.',
      requiredNames: 'First Name and Last Name are required.',
      invalidUsernameSave: 'Please enter a valid username (3-30 letters, numbers, or underscores).',
      usernameUnavailable: 'Username is unavailable.',
      bioTooLong: 'Bio cannot exceed 200 characters.',
      saveSuccess: 'Your profile changes have been saved.',
      saveError: 'Failed to save profile changes. Please try again.',
      passwordMismatch: 'New password and confirmation do not match.',
      passwordShort: 'New password must be at least 8 characters long.',
      passwordLiveOnly: 'Password changes require a live server account session.',
      passwordSuccess: 'Password updated successfully.',
      passwordError: 'Could not update password.',
      deleteMismatch: 'Please type DELETE to confirm account deletion.',
      deleteError: 'Failed to delete account. Please try again.',
    },
    options: {
      commTypes: {
        Deaf: 'Deaf',
        'Hard of Hearing': 'Hard of Hearing',
        Hearing: 'Hearing',
        'Prefer not to say': 'Prefer not to say',
      },
      languages: {
        Bengali: 'Bengali',
        English: 'English',
        Spanish: 'Spanish',
        Hindi: 'Hindi',
        Arabic: 'Arabic',
      },
      signLanguages: [
        { value: 'Bangla Sign Language', label: 'Bangla Sign Language', supported: true },
        { value: 'ASL', label: 'American Sign Language (ASL)', supported: true },
        { value: 'BSL', label: 'British Sign Language (BSL) — Unavailable', supported: false },
        { value: 'ISL', label: 'Indian Sign Language (ISL) — Unavailable', supported: false },
      ],
      commModes: {
        'Sign Language': 'Sign Language',
        Text: 'Text',
        Voice: 'Voice',
        Both: 'Both (Sign & Voice)',
        'Both (Sign & Voice)': 'Both (Sign & Voice)',
      },
      a11yPrefs: {
        Captions: 'Captions',
        'Text Display': 'Text Display',
        'Voice Output': 'Voice Output',
        'Combined Accessibility Options': 'Combined Accessibility Options',
      },
      genders: {
        '': 'Select gender',
        Male: 'Male',
        Female: 'Female',
        'Non-binary': 'Non-binary',
        'Prefer not to say': 'Prefer not to say',
      },
    },
  },
  bn: {
    pageTitle: 'প্রোফাইল আপডেট',
    pageSubtitle: 'ভালো সংযোগ তৈরি করতে আপনার প্রোফাইল আপডেট রাখুন',
    backToProfile: 'প্রোফাইল দেখুন',
    logout: 'লগ আউট',
    signInRequired: 'সাইন ইন প্রয়োজন',
    signInPrompt: 'আপনার SignBridge AI প্রোফাইল, যোগাযোগের পছন্দ এবং গোপনীয়তা সেটিংস দেখতে ও পরিবর্তন করতে অনুগ্রহ করে সাইন ইন করুন।',
    signInBtn: 'প্রোফাইল পরিচালনা করতে সাইন ইন করুন',
    previewTitle: 'প্রোফাইল প্রিভিউ',
    viewFullProfile: 'সম্পূর্ণ প্রোফাইল দেখুন',
    born: 'জন্ম:',
    notSpecified: 'উল্লেখ করা হয়নি',
    languageLabel: 'ভাষা:',
    signLangLabel: 'ইশারা ভাষা:',
    prefersLabel: 'পছন্দ:',
    loadingProfile: 'আপনার প্রোফাইল লোড হচ্ছে...',
    cancel: 'বাতিল করুন',
    saveChanges: 'পরিবর্তন সংরক্ষণ করুন',
    saving: 'সংরক্ষণ হচ্ছে...',
    sections: {
      personal: 'ব্যক্তিগত তথ্য',
      communication: 'যোগাযোগের পছন্দ',
      contact: 'যোগাযোগের ঠিকানা',
      security: 'অ্যাকাউন্ট ও নিরাপত্তা',
      accessibility: 'অ্যাক্সেসিবিলিটি সেটিংস',
    },
    personal: {
      title: 'ব্যক্তিগত তথ্য',
      changePhoto: 'ছবি পরিবর্তন করুন',
      remove: 'মুছে ফেলুন',
      uploadHint: 'JPG, PNG (সর্বোচ্চ ২ MB)',
      pickAvatar: 'অ্যাভাটার:',
      firstName: 'নামের প্রথম অংশ',
      lastName: 'নামের শেষ অংশ',
      username: 'ইউজারনেম',
      availableBadge: 'উপলব্ধ',
      dob: 'জন্ম তারিখ',
      gender: 'লিঙ্গ',
      selectGender: 'লিঙ্গ নির্বাচন করুন',
      bio: 'বায়ো',
      bioPlaceholder: 'আপনি কীভাবে যোগাযোগ করতে পছন্দ করেন তা লিখুন...',
      firstPlaceholder: 'যেমন: সুজন',
      lastPlaceholder: 'যেমন: আহমেদ',
    },
    communication: {
      title: 'যোগাযোগের পছন্দ',
      commType: 'যোগাযোগের ধরন',
      prefLang: 'পছন্দের ভাষা',
      signLang: 'ইশারা ভাষা',
      signLangNote: 'শুধুমাত্র সমর্থিত ইশারা ভাষা নির্বাচনযোগ্য; আসন্ন ভাষাগুলো অনুপলব্ধ হিসেবে চিহ্নিত।',
      prefComm: 'পছন্দের যোগাযোগ মাধ্যম',
      a11yPref: 'অ্যাক্সেসিবিলিটি পছন্দ',
    },
    contact: {
      title: 'যোগাযোগের তথ্য',
      subtitle: 'ঐচ্ছিক যোগাযোগের তথ্য এবং অন্যরা কী দেখতে পাবে তা নিয়ন্ত্রণ করুন।',
      privacyTitle: 'গোপনীয়তা সুরক্ষিত:',
      privacyBody: 'আপনার ইমেইল ও ফোন নম্বর ডিফল্টভাবে গোপন থাকে এবং কখনোই পাবলিক প্রোফাইল বা অনুসন্ধানে দেখানো হয় না।',
      emailLabel: 'ইমেইল ঠিকানা',
      phone: 'ফোন নম্বর',
      optionalPrivate: 'ঐচ্ছিক, গোপন',
      country: 'দেশ',
      selectCountry: 'দেশ নির্বাচন করুন',
      location: 'অবস্থান / শহর',
      locationPlaceholder: 'যেমন: ঢাকা, বাংলাদেশ',
      visibility: 'প্রোফাইল দৃশ্যমানতা',
      visPublic: 'পাবলিক',
      visConnections: 'শুধু সংযুক্ত ব্যক্তি',
      visPrivate: 'প্রাইভেট',
    },
    security: {
      title: 'অ্যাকাউন্ট ও নিরাপত্তা',
      subtitle: 'আপনার অ্যাকাউন্ট তথ্য, লগইন নিরাপত্তা, পাসওয়ার্ড এবং অ্যাকাউন্ট মুছে ফেলা পরিচালনা করুন।',
      accountInfoTitle: 'অ্যাকাউন্ট তথ্য',
      accountEmail: 'নিবন্ধিত ইমেইল',
      accountRole: 'অ্যাকাউন্ট ভূমিকা',
      privateByDefault: 'ডিফল্টভাবে গোপন',
      emailHelp: 'আপনি যে ইমেইল দিয়ে সাইন ইন বা নিবন্ধন করেছেন তা স্বয়ংক্রিয়ভাবে এখানে দেখায়। এটি গোপন থাকে।',
      loginSecurityTitle: 'লগইন ও উপস্থিতি নিরাপত্তা',
      showOnlineTitle: 'অনলাইন স্ট্যাটাস দেখান',
      showOnlineDesc: 'আপনি অনলাইনে আছেন বা সর্বশেষ কখন সক্রিয় ছিলেন তা অন্যদের দেখতে দিন।',
      showDobTitle: 'পূর্ণ প্রোফাইলে জন্ম তারিখ দেখান',
      showDobDesc: 'আপনার সম্পূর্ণ প্রোফাইল পেজে জন্ম তারিখ প্রদর্শন করুন।',
      changePassword: 'পাসওয়ার্ড পরিবর্তন করুন',
      currentPassword: 'বর্তমান পাসওয়ার্ড',
      newPassword: 'নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)',
      confirmPassword: 'নতুন পাসওয়ার্ড নিশ্চিত করুন',
      updatePassword: 'পাসওয়ার্ড আপডেট করুন',
      updating: 'আপডেট হচ্ছে...',
      deleteTitle: 'অ্যাকাউন্ট মুছে ফেলুন',
      deleteDesc: 'আপনার অ্যাকাউন্ট এবং সংরক্ষিত প্রোফাইল তথ্য স্থায়ীভাবে মুছে ফেলুন। এটি পূর্বাবস্থায় ফেরানো যাবে না।',
      deleteConfirmLabel: 'নিশ্চিত করতে DELETE লিখুন',
      deleteBtn: 'অ্যাকাউন্ট মুছে ফেলুন',
      deleting: 'মুছে ফেলা হচ্ছে...',
    },
    accessibility: {
      title: 'অ্যাক্সেসিবিলিটি সেটিংস',
      subtitle: 'লেখার আকার, কনট্রাস্ট, ক্যাপশন, ভয়েস আউটপুট, থিম এবং নোটিফিকেশন কাস্টমাইজ করুন।',
      primaryOutput: 'প্রাথমিক আউটপুট পছন্দ',
      highContrast: 'হাই কনট্রাস্ট মোড',
      highContrastDesc: 'স্পষ্টভাবে পড়ার জন্য লেখা ও বর্ডারের কনট্রাস্ট বাড়ায়।',
      textSize: 'লেখার আকার',
      textSizeDesc: 'ইন্টারফেস ও ক্যাপশনের ফন্টের আকার পরিবর্তন করুন।',
      normal: 'সাধারণ (1x)',
      large: 'বড় (1.2x)',
      xlarge: 'অতি বড় (1.4x)',
      captionsPref: 'ক্যাপশন পছন্দ',
      captionsPrefDesc: 'কথোপকথনের সময় রিয়েল-টাইম ক্যাপশন দেখান।',
      voicePref: 'ভয়েস আউটপুট পছন্দ',
      voicePrefDesc: 'পুনর্গঠিত ইশারা বাক্য স্বয়ংক্রিয়ভাবে ভয়েসে শোনান।',
      themeMode: 'ডার্ক / লাইট মোড',
      themeModeDesc: 'আপনার পছন্দের ইন্টারফেস থিম বেছে নিন।',
      lightMode: 'লাইট মোড',
      darkMode: 'ডার্ক মোড',
      notifications: 'নোটিফিকেশন পছন্দ',
      notificationsDesc: 'নতুন বার্তা এলে মৃদু অডিও ও ভিজ্যুয়াল সতর্কতা দেখান।',
    },
    messages: {
      usernameRequired: 'ইউজারনেম প্রয়োজন।',
      usernameInvalid: '৩-৩০ অক্ষর: ইংরেজি অক্ষর, সংখ্যা ও আন্ডারস্কোর।',
      usernameCurrent: 'উপলব্ধ',
      usernameValid: 'উপলব্ধ',
      usernameChecking: 'যাচাই হচ্ছে...',
      invalidImage: 'অনুগ্রহ করে একটি বৈধ ছবির ফাইল নির্বাচন করুন (PNG, JPG, WebP, GIF)।',
      imageTooLarge: 'ছবির ফাইল সাইজ ২ MB বা তার কম হতে হবে।',
      requiredNames: 'নামের প্রথম অংশ ও শেষ অংশ অবশ্যই দিতে হবে।',
      invalidUsernameSave: 'অনুগ্রহ করে একটি বৈধ ইউজারনেম দিন (৩-৩০ অক্ষর, সংখ্যা বা আন্ডারস্কোর)।',
      usernameUnavailable: 'এই ইউজারনেমটি ইতিমধ্যে ব্যবহৃত হয়েছে।',
      bioTooLong: 'বায়ো ২০০ অক্ষরের বেশি হতে পারবে না।',
      saveSuccess: 'আপনার প্রোফাইল পরিবর্তন সফলভাবে সংরক্ষিত হয়েছে।',
      saveError: 'প্রোফাইল সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।',
      passwordMismatch: 'নতুন পাসওয়ার্ড এবং নিশ্চিতকরণ পাসওয়ার্ড মেলেনি।',
      passwordShort: 'নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।',
      passwordLiveOnly: 'পাসওয়ার্ড পরিবর্তনের জন্য লাইভ সার্ভার অ্যাকাউন্ট সেশন প্রয়োজন।',
      passwordSuccess: 'পাসওয়ার্ড সফলভাবে আপডেট হয়েছে।',
      passwordError: 'পাসওয়ার্ড আপডেট করা যায়নি।',
      deleteMismatch: 'অ্যাকাউন্ট মুছে ফেলা নিশ্চিত করতে DELETE লিখুন।',
      deleteError: 'অ্যাকাউন্ট মুছে ফেলা যায়নি। আবার চেষ্টা করুন।',
    },
    options: {
      commTypes: {
        Deaf: 'বধির (Deaf)',
        'Hard of Hearing': 'শ্রবণপ্রতিবন্ধী (Hard of Hearing)',
        Hearing: 'শ্রবণক্ষম (Hearing)',
        'Prefer not to say': 'বলতে অনিচ্ছুক',
      },
      languages: {
        Bengali: 'বাংলা (Bengali)',
        English: 'ইংরেজি (English)',
        Spanish: 'স্প্যানিশ (Spanish)',
        Hindi: 'হিন্দি (Hindi)',
        Arabic: 'আরবি (Arabic)',
      },
      signLanguages: [
        { value: 'Bangla Sign Language', label: 'বাংলা ইশারা ভাষা (BdSL)', supported: true },
        { value: 'ASL', label: 'আমেরিকান ইশারা ভাষা (ASL)', supported: true },
        { value: 'BSL', label: 'ব্রিটিশ ইশারা ভাষা (BSL) — অনুপলব্ধ', supported: false },
        { value: 'ISL', label: 'ভারতীয় ইশারা ভাষা (ISL) — অনুপলব্ধ', supported: false },
      ],
      commModes: {
        'Sign Language': 'ইশারা ভাষা',
        Text: 'টেক্সট',
        Voice: 'ভয়েস',
        Both: 'উভয়ই (ইশারা ও ভয়েস)',
        'Both (Sign & Voice)': 'উভয়ই (ইশারা ও ভয়েস)',
      },
      a11yPrefs: {
        Captions: 'ক্যাপশন',
        'Text Display': 'টেক্সট ডিসপ্লে',
        'Voice Output': 'ভয়েস আউটপুট',
        'Combined Accessibility Options': 'সম্মিলিত অ্যাক্সেসিবিলিটি অপশন',
      },
      genders: {
        '': 'লিঙ্গ নির্বাচন করুন',
        Male: 'পুরুষ',
        Female: 'নারী',
        'Non-binary': 'নন-বাইনারি',
        'Prefer not to say': 'বলতে অনিচ্ছুক',
      },
    },
  },
};

const COMMUNICATION_TYPES = ['Deaf', 'Hard of Hearing', 'Hearing', 'Prefer not to say'];
const PREFERRED_LANGUAGES = ['Bengali', 'English', 'Spanish', 'Hindi', 'Arabic'];
const PREFERRED_COMMUNICATIONS = ['Sign Language', 'Text', 'Voice', 'Both (Sign & Voice)'];
const ACCESSIBILITY_PREFERENCES = ['Captions', 'Text Display', 'Voice Output', 'Combined Accessibility Options'];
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
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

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
    preferred_communication: u?.preferred_communication === 'Both' ? 'Both (Sign & Voice)' : (u?.preferred_communication || 'Both (Sign & Voice)'),
    accessibility_preference: u?.accessibility_preference || 'Captions',
    accessibility_settings: {
      highContrast: u?.accessibility_settings?.highContrast ?? a11y.highContrast ?? false,
      fontSize: u?.accessibility_settings?.fontSize ?? a11y.fontSize ?? 'normal',
      soundEffects: u?.accessibility_settings?.soundEffects ?? a11y.soundEffects ?? true,
      captionsEnabled: u?.accessibility_settings?.captionsEnabled ?? true,
      voiceOutputEnabled: u?.accessibility_settings?.voiceOutputEnabled ?? true,
      themeMode: u?.accessibility_settings?.themeMode ?? 'light',
      notificationsEnabled: u?.accessibility_settings?.notificationsEnabled ?? true,
    },
    phone_number: u?.phone_number || '',
    country: u?.country || '',
    location: u?.location || '',
    profile_visibility: u?.profile_visibility || 'public',
    show_email: Boolean(u?.show_email),
    show_phone: Boolean(u?.show_phone),
    show_dob: u?.show_dob === undefined ? true : Boolean(u.show_dob),
    show_online_status: u?.show_online_status === undefined ? true : Boolean(u.show_online_status),
  };
};

export const ProfilePage = ({ onOpenAuth }) => {
  const { user, token, isAuthenticated, updateUserProfile, logout } = useAuth();
  const a11y = useAccessibility();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const copy = PROFILE_COPY[lang] || PROFILE_COPY.en;

  const sectionsList = [
    { id: 'personal', label: copy.sections.personal, icon: User },
    { id: 'communication', label: copy.sections.communication, icon: Hand },
    { id: 'contact', label: copy.sections.contact, icon: Mail },
    { id: 'security', label: copy.sections.security, icon: Shield },
    { id: 'accessibility', label: copy.sections.accessibility, icon: Accessibility },
  ];

  const [activeSection, setActiveSection] = useState('personal');
  const [savedSnapshot, setSavedSnapshot] = useState(null);
  const [form, setForm] = useState(() => buildFormFromUser(user, a11y));
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState(null);

  const [usernameStatus, setUsernameStatus] = useState({
    checking: false,
    available: true,
    message: '',
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState(null);

  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteNotice, setDeleteNotice] = useState(null);

  const fileInputRef = useRef(null);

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

  useEffect(() => {
    if (!isAuthenticated) return;
    const trimmed = (form.username || '').trim().toLowerCase();

    if (!trimmed) {
      setUsernameStatus({ checking: false, available: false, message: copy.messages.usernameRequired });
      return;
    }
    if (!USERNAME_REGEX.test(trimmed)) {
      setUsernameStatus({
        checking: false,
        available: false,
        message: copy.messages.usernameInvalid,
      });
      return;
    }
    if (savedSnapshot && trimmed === (savedSnapshot.username || '').toLowerCase()) {
      setUsernameStatus({ checking: false, available: true, message: copy.messages.usernameCurrent });
      return;
    }
    if (!token || token.startsWith('local-jwt-')) {
      setUsernameStatus({ checking: false, available: true, message: copy.messages.usernameValid });
      return;
    }

    let cancelled = false;
    setUsernameStatus({ checking: true, available: true, message: copy.messages.usernameChecking });

    const timer = setTimeout(async () => {
      try {
        const res = await profileAPI.checkUsername(trimmed);
        if (!cancelled) {
          setUsernameStatus({
            checking: false,
            available: Boolean(res.data?.available),
            message: res.data?.available ? copy.messages.usernameValid : (res.data?.message || copy.messages.usernameUnavailable),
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
  }, [form.username, isAuthenticated, savedSnapshot, token, lang]);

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
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
      setNotification({ type: 'error', text: copy.messages.invalidImage });
      e.target.value = '';
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setNotification({ type: 'error', text: copy.messages.imageTooLarge });
      e.target.value = '';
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
      setNotification({ type: 'error', text: copy.messages.requiredNames });
      return;
    }
    if (!USERNAME_REGEX.test(username)) {
      setActiveSection('personal');
      setNotification({ type: 'error', text: copy.messages.invalidUsernameSave });
      return;
    }
    if (!usernameStatus.available) {
      setActiveSection('personal');
      setNotification({ type: 'error', text: usernameStatus.message || copy.messages.usernameUnavailable });
      return;
    }
    if ((form.bio || '').length > 200) {
      setActiveSection('personal');
      setNotification({ type: 'error', text: copy.messages.bioTooLong });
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

      a11y.setHighContrast(Boolean(updatedProfile.accessibility_settings?.highContrast));
      a11y.setFontSize(updatedProfile.accessibility_settings?.fontSize || 'normal');
      if (typeof updatedProfile.accessibility_settings?.soundEffects === 'boolean' &&
          updatedProfile.accessibility_settings.soundEffects !== a11y.soundEffects) {
        a11y.toggleSound();
      }

      const nextSnapshot = buildFormFromUser(updatedProfile, a11y);
      setForm(nextSnapshot);
      setSavedSnapshot(nextSnapshot);
      setNotification({ type: 'success', text: copy.messages.saveSuccess });
    } catch (err) {
      const msg = err.response?.data?.message || copy.messages.saveError;
      setNotification({ type: 'error', text: msg });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordNotice(null);

    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordNotice({ type: 'error', text: copy.messages.passwordMismatch });
      return;
    }
    if (passwordForm.new_password.length < 8) {
      setPasswordNotice({ type: 'error', text: copy.messages.passwordShort });
      return;
    }
    if (!token || token.startsWith('local-jwt-')) {
      setPasswordNotice({ type: 'error', text: copy.messages.passwordLiveOnly });
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const res = await profileAPI.updatePassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      });
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
      setPasswordNotice({ type: 'success', text: res.data?.message || copy.messages.passwordSuccess });
    } catch (err) {
      setPasswordNotice({
        type: 'error',
        text: err.response?.data?.message || copy.messages.passwordError,
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteNotice(null);
    if (deleteConfirmText.trim() !== 'DELETE') {
      setDeleteNotice({ type: 'error', text: copy.messages.deleteMismatch });
      return;
    }

    setIsDeletingAccount(true);
    try {
      if (token && !token.startsWith('local-jwt-')) {
        await profileAPI.deleteAccount();
      }
      logout();
      navigate('/');
    } catch (err) {
      setDeleteNotice({
        type: 'error',
        text: err.response?.data?.message || copy.messages.deleteError,
      });
      setIsDeletingAccount(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#EFF6FF] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-blue-100 p-8 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto mb-5 border border-blue-100">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">{copy.signInRequired}</h2>
          <p className="text-slate-600 text-sm mb-6 leading-relaxed">
            {copy.signInPrompt}
          </p>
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

  const renderCommunicationCard = () => (
    <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5 sm:p-6 space-y-5">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
          <Settings className="w-4 h-4" />
        </div>
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900">{copy.communication.title}</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="communication_type" className="block text-xs font-bold text-slate-700 mb-1.5">
            {copy.communication.commType}
          </label>
          <select
            id="communication_type"
            value={form.communication_type}
            onChange={(e) => updateField('communication_type', e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
          >
            {COMMUNICATION_TYPES.map((item) => (
              <option key={item} value={item}>
                {copy.options.commTypes[item] || item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="preferred_language" className="block text-xs font-bold text-slate-700 mb-1.5">
            {copy.communication.prefLang}
          </label>
          <select
            id="preferred_language"
            value={form.preferred_language}
            onChange={(e) => updateField('preferred_language', e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
          >
            {PREFERRED_LANGUAGES.map((langOpt) => (
              <option key={langOpt} value={langOpt}>
                {copy.options.languages[langOpt] || langOpt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sign_language" className="block text-xs font-bold text-slate-700 mb-1.5">
            {copy.communication.signLang}
          </label>
          <select
            id="sign_language"
            value={form.sign_language}
            onChange={(e) => updateField('sign_language', e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
          >
            {copy.options.signLanguages.map((sl) => (
              <option key={sl.value} value={sl.value} disabled={!sl.supported}>
                {sl.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-slate-500">
            {copy.communication.signLangNote}
          </p>
        </div>

        <div>
          <label htmlFor="preferred_communication" className="block text-xs font-bold text-slate-700 mb-1.5">
            {copy.communication.prefComm}
          </label>
          <select
            id="preferred_communication"
            value={form.preferred_communication}
            onChange={(e) => updateField('preferred_communication', e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
          >
            {PREFERRED_COMMUNICATIONS.map((mode) => (
              <option key={mode} value={mode}>
                {copy.options.commModes[mode] || mode}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="accessibility_preference" className="block text-xs font-bold text-slate-700 mb-1.5">
            {copy.communication.a11yPref}
          </label>
          <select
            id="accessibility_preference"
            value={form.accessibility_preference}
            onChange={(e) => updateField('accessibility_preference', e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
          >
            {ACCESSIBILITY_PREFERENCES.map((pref) => (
              <option key={pref} value={pref}>
                {copy.options.a11yPrefs[pref] || pref}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );

  return (
    <div id="main-content" className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-[#EFF6FF] to-[#F8FAFC] py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shadow-sm shrink-0">
              <UserCog className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                {copy.pageTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {copy.pageSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-blue-100 hover:bg-blue-50 text-[#2563EB] text-xs sm:text-sm font-bold shadow-xs transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{copy.backToProfile}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs sm:text-sm font-bold transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{copy.logout}</span>
            </button>
          </div>
        </div>

        {/* Horizontal Tabs (all 5 visible including Accessibility Settings) */}
        <nav
          aria-label="Profile sections"
          className="flex flex-wrap items-center gap-2 pb-1"
        >
          {sectionsList.map((section) => {
            const Icon = section.icon;
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all whitespace-nowrap border ${
                  isActive
                    ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-sm shadow-blue-500/20'
                    : 'bg-white text-slate-600 border-blue-100 hover:border-blue-300 hover:text-[#2563EB]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{section.label}</span>
              </button>
            );
          })}
        </nav>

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

        <div>
          <main>
            <form onSubmit={handleSaveChanges} className="space-y-5">
              {isLoadingProfile ? (
                <div className="bg-white rounded-2xl border border-blue-100 p-12 flex flex-col items-center justify-center text-slate-500 gap-3 shadow-sm">
                  <Loader2 className="w-7 h-7 animate-spin text-[#2563EB]" />
                  <span className="text-sm font-medium">{copy.loadingProfile}</span>
                </div>
              ) : (
                <>
                  {/* SECTION 1: PERSONAL INFORMATION + COMMUNICATION PREFERENCES */}
                  {activeSection === 'personal' && (
                    <>
                      <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5 sm:p-6 space-y-5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                            <User className="w-4 h-4" />
                          </div>
                          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                            {copy.personal.title}
                          </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                          {/* Avatar Column */}
                          <div className="md:col-span-4 flex flex-col items-center text-center space-y-3">
                            <div className="relative">
                              {form.avatar_url ? (
                                <img
                                  src={form.avatar_url}
                                  alt="Avatar preview"
                                  className="w-32 h-32 rounded-full object-cover border-4 border-blue-50 shadow-md"
                                />
                              ) : (
                                <div className="w-32 h-32 rounded-full bg-[#2563EB] text-white border-4 border-blue-50 shadow-md flex items-center justify-center text-4xl font-extrabold">
                                  {generatedFullName.charAt(0).toUpperCase()}
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white border-2 border-white flex items-center justify-center shadow transition-colors"
                                aria-label={copy.personal.changePhoto}
                              >
                                <Camera className="w-4 h-4" />
                              </button>
                            </div>

                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              onChange={handleAvatarUpload}
                              className="hidden"
                            />

                            <div className="flex flex-wrap items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="px-4 py-1.5 rounded-full bg-white border border-blue-200 hover:bg-blue-50 text-[#2563EB] text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                              >
                                <UploadCloud className="w-3.5 h-3.5" />
                                <span>{copy.personal.changePhoto}</span>
                              </button>
                              {form.avatar_url && (
                                <button
                                  type="button"
                                  onClick={() => updateField('avatar_url', '')}
                                  className="px-2.5 py-1.5 rounded-full bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-600 text-slate-500 text-xs font-semibold flex items-center gap-1"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>{copy.personal.remove}</span>
                                </button>
                              )}
                            </div>

                            <p className="text-[11px] text-slate-400">{copy.personal.uploadHint}</p>

                            <div className="flex items-center gap-1.5 pt-1">
                              <span className="text-[10px] font-semibold text-slate-400">{copy.personal.pickAvatar}</span>
                              {PRESET_AVATARS.map((url, idx) => (
                                <button
                                  key={url}
                                  type="button"
                                  onClick={() => updateField('avatar_url', url)}
                                  className={`w-6 h-6 rounded-full overflow-hidden border-2 transition-all ${
                                    form.avatar_url === url ? 'border-[#2563EB] scale-110' : 'border-white hover:border-slate-300'
                                  }`}
                                  title={`Avatar preset ${idx + 1}`}
                                >
                                  <img src={url} alt="" className="w-full h-full object-cover" />
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Fields Column */}
                          <div className="md:col-span-8 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                              <div>
                                <label htmlFor="first_name" className="block text-xs font-bold text-slate-700 mb-1.5">
                                  {copy.personal.firstName} <span className="text-rose-500">*</span>
                                </label>
                                <input
                                  id="first_name"
                                  type="text"
                                  required
                                  value={form.first_name}
                                  onChange={(e) => updateField('first_name', e.target.value)}
                                  placeholder={copy.personal.firstPlaceholder}
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
                                />
                              </div>
                              <div>
                                <label htmlFor="last_name" className="block text-xs font-bold text-slate-700 mb-1.5">
                                  {copy.personal.lastName} <span className="text-rose-500">*</span>
                                </label>
                                <input
                                  id="last_name"
                                  type="text"
                                  required
                                  value={form.last_name}
                                  onChange={(e) => updateField('last_name', e.target.value)}
                                  placeholder={copy.personal.lastPlaceholder}
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
                                />
                              </div>
                            </div>

                            {/* Username */}
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <label htmlFor="username" className="block text-xs font-bold text-slate-700">
                                  {copy.personal.username} <span className="text-rose-500">*</span>
                                </label>
                                {usernameStatus.message && (
                                  <span
                                    className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                                      usernameStatus.checking
                                        ? 'text-slate-500'
                                        : usernameStatus.available
                                        ? 'text-emerald-600'
                                        : 'text-rose-600'
                                    }`}
                                  >
                                    {usernameStatus.checking ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : usernameStatus.available ? (
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                    ) : (
                                      <AlertCircle className="w-3.5 h-3.5" />
                                    )}
                                    <span>{usernameStatus.message}</span>
                                  </span>
                                )}
                              </div>
                              <div className="relative">
                                <span className="absolute left-3.5 top-2.5 text-sm font-bold text-slate-400">@</span>
                                <input
                                  id="username"
                                  type="text"
                                  required
                                  value={form.username}
                                  onChange={(e) => updateField('username', e.target.value.replace(/\s+/g, ''))}
                                  placeholder="sujon123"
                                  className={`w-full pl-8 pr-3.5 py-2.5 rounded-xl border text-sm text-slate-900 outline-none ${
                                    !usernameStatus.available
                                      ? 'border-rose-400 focus:ring-2 focus:ring-rose-100'
                                      : 'border-slate-200 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100'
                                  }`}
                                />
                              </div>
                            </div>

                            {/* DOB & Gender */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                              <div>
                                <label htmlFor="date_of_birth" className="block text-xs font-bold text-slate-700 mb-1.5">
                                  {copy.personal.dob}
                                </label>
                                <input
                                  id="date_of_birth"
                                  type="date"
                                  value={form.date_of_birth}
                                  onChange={(e) => updateField('date_of_birth', e.target.value)}
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
                                />
                              </div>
                              <div>
                                <label htmlFor="gender" className="block text-xs font-bold text-slate-700 mb-1.5">
                                  {copy.personal.gender}
                                </label>
                                <select
                                  id="gender"
                                  value={form.gender}
                                  onChange={(e) => updateField('gender', e.target.value)}
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
                                >
                                  {GENDER_OPTIONS.map((g) => (
                                    <option key={g || 'empty'} value={g}>
                                      {copy.options.genders[g] || g || copy.personal.selectGender}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {/* Bio */}
                            <div>
                              <label htmlFor="bio" className="block text-xs font-bold text-slate-700 mb-1.5">
                                {copy.personal.bio}
                              </label>
                              <div className="relative">
                                <textarea
                                  id="bio"
                                  rows={3}
                                  maxLength={200}
                                  value={form.bio}
                                  onChange={(e) => updateField('bio', e.target.value)}
                                  placeholder={copy.personal.bioPlaceholder}
                                  className="w-full px-3.5 py-2.5 pb-6 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none resize-none"
                                />
                                <span
                                  className={`absolute bottom-2 right-3 text-[11px] font-bold ${
                                    (form.bio || '').length >= 190 ? 'text-amber-600' : 'text-slate-400'
                                  }`}
                                >
                                  {(form.bio || '').length}/200
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Communication Preferences Card directly below Personal Information (NO "Why this matters?" card) */}
                      {renderCommunicationCard()}
                    </>
                  )}

                  {/* SECTION 2: COMMUNICATION PREFERENCES TAB */}
                  {activeSection === 'communication' && renderCommunicationCard()}

                  {/* SECTION 3: CONTACT INFORMATION */}
                  {activeSection === 'contact' && (
                    <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5 sm:p-6 space-y-5">
                      <div className="border-b border-slate-100 pb-3">
                        <h2 className="text-lg font-extrabold text-slate-900">{copy.contact.title}</h2>
                        <p className="text-xs text-slate-500 mt-0.5">{copy.contact.subtitle}</p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-2.5 text-xs text-blue-900">
                        <Lock className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                        <span>
                          <strong>{copy.contact.privacyTitle}</strong> {copy.contact.privacyBody}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="contact_email" className="block text-xs font-bold text-slate-700 mb-1.5">
                            {copy.contact.emailLabel} <span className="text-slate-400 font-normal">({copy.security.privateByDefault})</span>
                          </label>
                          <input
                            id="contact_email"
                            type="email"
                            value={form.email}
                            onChange={(e) => updateField('email', e.target.value)}
                            placeholder="your.email@gmail.com"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="phone_number" className="block text-xs font-bold text-slate-700 mb-1.5">
                            {copy.contact.phone} <span className="text-slate-400 font-normal">({copy.contact.optionalPrivate})</span>
                          </label>
                          <input
                            id="phone_number"
                            type="tel"
                            value={form.phone_number}
                            onChange={(e) => updateField('phone_number', e.target.value)}
                            placeholder="+880 1XXX-XXXXXX"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="country" className="block text-xs font-bold text-slate-700 mb-1.5">
                            {copy.contact.country}
                          </label>
                          <div className="relative">
                            <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                            <select
                              id="country"
                              value={form.country}
                              onChange={(e) => updateField('country', e.target.value)}
                              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
                            >
                              {COUNTRIES.map((c) => (
                                <option key={c || 'empty'} value={c}>
                                  {c || copy.contact.selectCountry}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="location" className="block text-xs font-bold text-slate-700 mb-1.5">
                            {copy.contact.location}
                          </label>
                          <div className="relative">
                            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                            <input
                              id="location"
                              type="text"
                              value={form.location}
                              onChange={(e) => updateField('location', e.target.value)}
                              placeholder={copy.contact.locationPlaceholder}
                              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="profile_visibility" className="block text-xs font-bold text-slate-700 mb-1.5">
                          {copy.contact.visibility}
                        </label>
                        <select
                          id="profile_visibility"
                          value={form.profile_visibility}
                          onChange={(e) => updateField('profile_visibility', e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
                        >
                          <option value="public">{copy.contact.visPublic}</option>
                          <option value="connections">{copy.contact.visConnections}</option>
                          <option value="private">{copy.contact.visPrivate}</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* SECTION 4: ACCOUNT & SECURITY */}
                  {activeSection === 'security' && (
                    <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5 sm:p-6 space-y-6">
                      <div className="border-b border-slate-100 pb-3">
                        <h2 className="text-lg font-extrabold text-slate-900">{copy.security.title}</h2>
                        <p className="text-xs text-slate-500 mt-0.5">{copy.security.subtitle}</p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-blue-100 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                            {copy.security.accountInfoTitle}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-blue-100 text-xs font-semibold text-slate-600 self-start sm:self-auto">
                            <Lock className="w-3 h-3 text-[#2563EB]" />
                            {copy.security.privateByDefault}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="account_email" className="block text-[11px] font-bold text-slate-600 mb-1">
                              {copy.security.accountEmail}
                            </label>
                            <input
                              id="account_email"
                              type="email"
                              value={form.email}
                              onChange={(e) => updateField('email', e.target.value)}
                              placeholder="your.email@gmail.com"
                              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-900 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 outline-none"
                            />
                          </div>
                          <div>
                            <span className="block text-[11px] font-bold text-slate-600 mb-1">
                              {copy.security.accountRole}
                            </span>
                            <div className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 capitalize">
                              {(user?.role || 'deaf_user').replace('_', ' ')}
                            </div>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500">{copy.security.emailHelp}</p>
                      </div>

                      <div className="space-y-3">
                        <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                          {copy.security.loginSecurityTitle}
                        </h3>

                        <div className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              {form.show_online_status ? (
                                <Eye className="w-4 h-4 text-[#2563EB]" />
                              ) : (
                                <EyeOff className="w-4 h-4 text-slate-400" />
                              )}
                              <span className="text-sm font-bold text-slate-900">{copy.security.showOnlineTitle}</span>
                            </div>
                            <p className="text-xs text-slate-500">{copy.security.showOnlineDesc}</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={form.show_online_status}
                            onClick={() => updateField('show_online_status', !form.show_online_status)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                              form.show_online_status ? 'bg-[#2563EB]' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                form.show_online_status ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-[#2563EB]" />
                              <span className="text-sm font-bold text-slate-900">{copy.security.showDobTitle}</span>
                            </div>
                            <p className="text-xs text-slate-500">{copy.security.showDobDesc}</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={form.show_dob}
                            onClick={() => updateField('show_dob', !form.show_dob)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                              form.show_dob ? 'bg-[#2563EB]' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                form.show_dob ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-4">
                        <div className="flex items-center gap-2">
                          <KeyRound className="w-4 h-4 text-[#2563EB]" />
                          <h3 className="text-sm font-extrabold text-slate-900">{copy.security.changePassword}</h3>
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
                              placeholder={copy.security.currentPassword}
                              className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm outline-none focus:border-[#2563EB]"
                            />
                          )}
                          <input
                            type="password"
                            value={passwordForm.new_password}
                            onChange={(e) => setPasswordForm((p) => ({ ...p, new_password: e.target.value }))}
                            placeholder={copy.security.newPassword}
                            className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm outline-none focus:border-[#2563EB]"
                          />
                          <input
                            type="password"
                            value={passwordForm.confirm_password}
                            onChange={(e) => setPasswordForm((p) => ({ ...p, confirm_password: e.target.value }))}
                            placeholder={copy.security.confirmPassword}
                            className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm outline-none focus:border-[#2563EB]"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handlePasswordSubmit}
                          disabled={isUpdatingPassword || !passwordForm.new_password}
                          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-40 transition-colors"
                        >
                          {isUpdatingPassword ? copy.security.updating : copy.security.updatePassword}
                        </button>
                      </div>

                      <div className="p-4 sm:p-5 rounded-2xl border border-rose-200 bg-rose-50/60 space-y-3">
                        <div className="flex items-center gap-2 text-rose-700">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <h3 className="text-sm font-extrabold">{copy.security.deleteTitle}</h3>
                        </div>
                        <p className="text-xs text-rose-800/80">{copy.security.deleteDesc}</p>
                        {deleteNotice && (
                          <div className="p-2.5 rounded-xl bg-white border border-rose-200 text-xs font-semibold text-rose-700">
                            {deleteNotice.text}
                          </div>
                        )}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                          <input
                            type="text"
                            value={deleteConfirmText}
                            onChange={(e) => setDeleteConfirmText(e.target.value)}
                            placeholder={copy.security.deleteConfirmLabel}
                            className="px-3 py-2 rounded-xl border border-rose-300 bg-white text-xs sm:text-sm outline-none focus:border-rose-500"
                          />
                          <button
                            type="button"
                            onClick={handleDeleteAccount}
                            disabled={isDeletingAccount || deleteConfirmText.trim() !== 'DELETE'}
                            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold disabled:opacity-40 transition-colors"
                          >
                            {isDeletingAccount ? copy.security.deleting : copy.security.deleteBtn}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SECTION 5: ACCESSIBILITY SETTINGS */}
                  {activeSection === 'accessibility' && (
                    <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5 sm:p-6 space-y-5">
                      <div className="border-b border-slate-100 pb-3">
                        <h2 className="text-lg font-extrabold text-slate-900">{copy.accessibility.title}</h2>
                        <p className="text-xs text-slate-500 mt-0.5">{copy.accessibility.subtitle}</p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-2">
                          {copy.accessibility.primaryOutput}
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {ACCESSIBILITY_PREFERENCES.map((pref) => (
                            <button
                              key={pref}
                              type="button"
                              onClick={() => updateField('accessibility_preference', pref)}
                              className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                                form.accessibility_preference === pref
                                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                  : 'bg-[#EFF6FF] text-slate-700 border-blue-100 hover:border-[#2563EB]/50'
                              }`}
                            >
                              {copy.options.a11yPrefs[pref] || pref}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-bold text-slate-900">{copy.accessibility.textSize}</p>
                            <p className="text-xs text-slate-500">{copy.accessibility.textSizeDesc}</p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {[
                              { id: 'normal', label: copy.accessibility.normal },
                              { id: 'large', label: copy.accessibility.large },
                              { id: 'xlarge', label: copy.accessibility.xlarge },
                            ].map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateA11yField('fontSize', opt.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                                  form.accessibility_settings.fontSize === opt.id
                                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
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
                            <p className="text-sm font-bold text-slate-900">{copy.accessibility.highContrast}</p>
                            <p className="text-xs text-slate-500">{copy.accessibility.highContrastDesc}</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={form.accessibility_settings.highContrast}
                            onClick={() => updateA11yField('highContrast', !form.accessibility_settings.highContrast)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                              form.accessibility_settings.highContrast ? 'bg-[#2563EB]' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                form.accessibility_settings.highContrast ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-bold text-slate-900">{copy.accessibility.captionsPref}</p>
                            <p className="text-xs text-slate-500">{copy.accessibility.captionsPrefDesc}</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={form.accessibility_settings.captionsEnabled}
                            onClick={() => updateA11yField('captionsEnabled', !form.accessibility_settings.captionsEnabled)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                              form.accessibility_settings.captionsEnabled ? 'bg-[#2563EB]' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                form.accessibility_settings.captionsEnabled ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-bold text-slate-900">{copy.accessibility.voicePref}</p>
                            <p className="text-xs text-slate-500">{copy.accessibility.voicePrefDesc}</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={form.accessibility_settings.voiceOutputEnabled}
                            onClick={() => updateA11yField('voiceOutputEnabled', !form.accessibility_settings.voiceOutputEnabled)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                              form.accessibility_settings.voiceOutputEnabled ? 'bg-[#2563EB]' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                form.accessibility_settings.voiceOutputEnabled ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-bold text-slate-900">{copy.accessibility.themeMode}</p>
                            <p className="text-xs text-slate-500">{copy.accessibility.themeModeDesc}</p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {[
                              { id: 'light', label: copy.accessibility.lightMode },
                              { id: 'dark', label: copy.accessibility.darkMode },
                            ].map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateA11yField('themeMode', opt.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                                  form.accessibility_settings.themeMode === opt.id
                                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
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
                            <p className="text-sm font-bold text-slate-900">{copy.accessibility.notifications}</p>
                            <p className="text-xs text-slate-500">{copy.accessibility.notificationsDesc}</p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={form.accessibility_settings.soundEffects}
                            onClick={() => updateA11yField('soundEffects', !form.accessibility_settings.soundEffects)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                              form.accessibility_settings.soundEffects ? 'bg-[#2563EB]' : 'bg-slate-300'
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

                  {/* Bottom Save Changes & Cancel Buttons */}
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={!isDirty || isSaving}
                      className="px-6 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold shadow-xs disabled:opacity-40 transition-colors"
                    >
                      {copy.cancel}
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving || usernameStatus.checking}
                      className="px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-blue-500/20 disabled:opacity-50 transition-all flex items-center gap-2"
                    >
                      {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{isSaving ? copy.saving : copy.saveChanges}</span>
                      {!isSaving && <ArrowRight className="w-4 h-4" />}
                    </button>
                  </div>
                </>
              )}
            </form>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
