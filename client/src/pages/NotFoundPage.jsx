import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const NotFoundPage = () => {
  const { t } = useLanguage();

  return (
    <main id="main-content" className="min-h-[70vh] sb-light-page-bg flex flex-col items-center justify-center text-center p-6 space-y-4">
      <span className="font-display text-6xl font-extrabold text-[#2F55E6]">404</span>
      <h1 className="font-display text-2xl font-extrabold text-[#0F172A]">Page Not Found</h1>
      <p className="text-sm text-[#475569] max-w-sm">
        The route you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl sb-accent-btn font-extrabold text-sm transition-all"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t.auth.backHome}</span>
      </Link>
    </main>
  );
};

export default NotFoundPage;
