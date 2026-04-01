/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

// Local components
import { Header } from './components/Header';
import { TNSparkLogo } from './components/TNSparkLogo';
import { AnnouncementBar } from './components/AnnouncementBar';
import { ResourcePage } from './components/ResourcePage';
import { SignupPage } from './components/SignupPage';
import { ForgotPasswordPage } from './components/ForgotPasswordPage';
import { AdminPortal } from './components/AdminPortal';
import { HeroSection } from './components/HeroSection';
import { StatsSection } from './components/StatsSection';
import { HomeAboutPreview } from './components/HomeAboutPreview';
import { HomeCurriculumPreview } from './components/HomeCurriculumPreview';
import { AboutPage } from './components/AboutPage';
import { CurriculumPage } from './components/CurriculumPage';
import { TestimonialsPage } from './components/TestimonialsPage';
import { FAQPage } from './components/FAQPage';
import { ContactSection } from './components/ContactSection';
import { LoginPage } from './components/LoginPage';
import { SparkChampSection } from './components/SparkChampSection';
import { SchoolAbstract } from './components/SchoolAbstract';
import { NotificationCenter } from './components/NotificationCenter';
import { ErrorBoundary } from './components/ErrorBoundary';
import { UserBadge } from './UserBadge';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [role, setRole] = useState<'guest' | 'user' | 'admin'>('guest');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const navigateTo = (tab: string) => {
    setActiveTab(tab);
    setIsMenuOpen(false);
    window.scrollTo(0, 0);
  };

  const handleLogout = () => {
    setRole('guest');
    navigateTo('home');
  };

  // Admin-only view
  if (role === 'admin') {
    return (
      <AdminPortal
        onLogout={() => {
          setRole('guest');
          navigateTo('home');
        }}
      />
    );
  }

  const appClass =
    theme === 'light'
      ? 'min-h-screen bg-white text-slate-900'
      : 'min-h-screen bg-slate-900 text-slate-50';

  return (
    <ErrorBoundary>
      <div className={appClass}>
        <Header
          activeTab={activeTab}
          navigateTo={navigateTo}
          isMenuOpen={isMenuOpen}
          setIsMenuOpen={setIsMenuOpen}
          role={role}
          onLogout={handleLogout}
          theme={theme}
          setTheme={setTheme}
        />

        {/* Page Content */}
        <main className="pt-16">
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <HeroSection
                  onExplore={() => navigateTo('curriculum')}
                  onViewAbstract={() => {
                    const el = document.getElementById('school-abstract');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                />
                <AnnouncementBar />
                <StatsSection />
                <SchoolAbstract />
                <HomeAboutPreview onReadMore={() => navigateTo('about')} />
                <HomeCurriculumPreview onExplore={() => navigateTo('curriculum')} />
                <ContactSection />
              </motion.div>
            )}

            {activeTab === 'about' && (
              <motion.div
                key="about"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <AboutPage />
              </motion.div>
            )}

            {activeTab === 'curriculum' && (
              <motion.div
                key="curriculum"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <CurriculumPage />
              </motion.div>
            )}

            {activeTab === 'training' && (
              <motion.div
                key="training"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <SparkChampSection />
              </motion.div>
            )}

            {activeTab === 'testimonials' && (
              <motion.div
                key="testimonials"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <TestimonialsPage />
              </motion.div>
            )}

            {activeTab === 'faq' && (
              <motion.div
                key="faq"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <FAQPage />
              </motion.div>
            )}

            {activeTab === 'login' && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <LoginPage
                  onLoginSuccess={(loginRole) => {
                    if (loginRole === 'admin') {
                      setRole('admin');
                    } else {
                      setRole('user');
                    }
                    navigateTo('home');
                  }}
                  onGoToSignup={() => navigateTo('signup')}
                  onGoToForgot={() => navigateTo('forgot-password')}
                />
              </motion.div>
            )}

            {activeTab === 'signup' && (
              <motion.div
                key="signup"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <SignupPage
                  onSignupSuccess={() => navigateTo('home')}
                  onBackToLogin={() => navigateTo('login')}
                />
              </motion.div>
            )}

            {activeTab === 'forgot-password' && (
              <motion.div
                key="forgot-password"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <ForgotPasswordPage onBackToLogin={() => navigateTo('login')} />
              </motion.div>
            )}

            {activeTab === 'resources' && (
              <motion.div
                key="resources"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <ResourcePage />
              </motion.div>
            )}

            {activeTab === 'contact' && (
              <motion.div
                key="contact"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <ContactSection />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="py-12 px-4 bg-slate-900 text-white border-t border-white/10">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3">
              <TNSparkLogo className="w-8 h-8" />
              <span className="font-bold font-display">TN SPARK Kadayampatti</span>
            </div>
            <div className="flex gap-8 text-sm text-slate-400">
              <button
                onClick={() => navigateTo('home')}
                className="hover:text-white transition-colors"
              >
                Home
              </button>
              <button
                onClick={() => navigateTo('about')}
                className="hover:text-white transition-colors"
              >
                About
              </button>
              <button
                onClick={() => navigateTo('curriculum')}
                className="hover:text-white transition-colors"
              >
                Curriculum
              </button>
              <button
                onClick={() => navigateTo('contact')}
                className="hover:text-white transition-colors"
              >
                Contact
              </button>
            </div>
            <p className="text-slate-500 text-xs">
              © 2026 TN SPARK Kadayampatti. All rights reserved.
            </p>
          </div>
        </footer>

        {/* Existing floating NotificationCenter */}
        <div className="fixed bottom-8 right-8 z-50">
          <NotificationCenter />
        </div>
      </div>
    </ErrorBoundary>
  );
}