import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './context/AuthContext';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { LanguageProvider } from './context/LanguageContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import CommunicatePage from './pages/CommunicatePage';
import SessionHistoryPage from './pages/SessionHistoryPage';
import ProfilePage from './pages/ProfilePage';
import FullProfilePage from './pages/FullProfilePage';
import NotFoundPage from './pages/NotFoundPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);

  return null;
}

export function App() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const handleOpenAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const googleClientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID ||
    '447545821120-mtoo2hk28ftj4ggmrnouqdgcgfdmtnjj.apps.googleusercontent.com';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <LanguageProvider>
        <AuthProvider>
          <AccessibilityProvider>
            <Router>
              <ScrollToTop />
              <div className="flex flex-col min-h-screen bg-slate-50 text-[#0F172A]">
                {/* Global Accessible Navigation */}
                <Navbar onOpenAuth={handleOpenAuth} />

                {/* Application Main Content Routes */}
                <div className="flex-1">
                  <Routes>
                    <Route path="/" element={<LandingPage onOpenAuth={handleOpenAuth} />} />
                    <Route path="/login" element={<AuthPage initialMode="login" />} />
                    <Route path="/register" element={<AuthPage initialMode="register" />} />
                    <Route path="/communicate" element={<CommunicatePage onOpenAuth={handleOpenAuth} />} />
                    <Route path="/history" element={<SessionHistoryPage onOpenAuth={handleOpenAuth} />} />
                    <Route path="/profile" element={<FullProfilePage onOpenAuth={handleOpenAuth} />} />
                    <Route path="/profile/edit" element={<ProfilePage onOpenAuth={handleOpenAuth} />} />
                    <Route path="/profile/view" element={<FullProfilePage onOpenAuth={handleOpenAuth} />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </div>

                {/* Unified Accessible Footer */}
                <Footer />

                {/* Authentication Modal */}
                <AuthModal
                  isOpen={authModalOpen}
                  onClose={() => setAuthModalOpen(false)}
                  initialMode={authMode}
                />
              </div>
            </Router>
          </AccessibilityProvider>
        </AuthProvider>
      </LanguageProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
