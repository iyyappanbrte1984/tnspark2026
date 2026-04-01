import React from 'react';
import { Menu, X, Sun, Moon, ArrowUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TNSparkLogo } from './TNSparkLogo';
import { UserBadge } from './UserBadge';
import { NotificationCenter } from './NotificationCenter';

interface HeaderProps {
  activeTab: string;
  navigateTo: (tab: string) => void;
  isMenuOpen: boolean;
  setIsMenuOpen: (open: boolean) => void;
  role: 'guest' | 'user' | 'admin';
  onLogout: () => void;
  theme: 'light' | 'dark';
  setTheme: (t: 'light' | 'dark') => void;
}

export function Header({
  activeTab,
  navigateTo,
  isMenuOpen,
  setIsMenuOpen,
  role,
  onLogout,
  theme,
  setTheme,
}: HeaderProps) {
  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <div
      className={
        mobile
          ? 'flex flex-col gap-6 text-center'
          : 'hidden md:flex items-center gap-8'
      }
    >
      {[
        'home',
        'about',
        'curriculum',
        'training',
        'testimonials',
        'resources',
        'faq',
      ].map((tab) => (
        <button
          key={tab}
          onClick={() => navigateTo(tab)}
          className={`text-sm font-medium transition-colors uppercase tracking-wider ${
            activeTab === tab ? 'text-primary' : 'text-slate-600'
          }`}
        >
          {tab === 'training' ? 'SPARKCHAMP' : tab}
        </button>
      ))}
      <div className="flex items-center gap-4">
        {role !== 'guest' && <UserBadge onLogout={onLogout} />}
        <NotificationCenter />
        <button
          onClick={() => navigateTo('contact')}
          className={`bg-primary text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 ${
            mobile ? 'mx-auto' : ''
          }`}
        >
          Contact Us
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* MAIN HEADER */}
      <header className="fixed top-0 w-full z-50 bg-white/90 border-b border-slate-200 backdrop-blur">
        {/* Row 1: logo + title + quote + controls */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-4">
          {/* Left: logo + site title */}
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-4 hover:opacity-80 transition-opacity"
          >
            <TNSparkLogo className="w-16 h-16" />
            <div className="leading-tight">
              <div className="text-xl font-bold">
                TN SPARK <span className="text-primary">Kadayampatti</span>
              </div>
              <div className="text-xs text-slate-600">
                Igniting rural minds with AI & robotics
              </div>
            </div>
          </button>

          {/* Right: quote + tiny pic + theme + login + mobile menu */}
          <div className="ml-auto flex items-center gap-4">
            {/* Quote + generated small pic (desktop only) */}
            <div className="hidden md:flex items-center gap-3 max-w-md">
              <div className="text-sm text-slate-700 text-right leading-snug">
                “Empowering every village classroom with future‑ready
                technology skills.”
              </div>
              {/* simple generated icon: colored circle with bolt */}
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-sky-400 flex items-center justify-center text-white text-lg font-bold shadow-md">
                ⚡
              </div>
            </div>

            {/* Dark / light toggle */}
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-full border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Toggle dark mode"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            {/* Login button only here (not in nav) */}
            <button
              onClick={() => navigateTo('login')}
              className="hidden md:inline-flex px-4 py-2 rounded-full border border-primary text-primary text-sm font-semibold hover:bg-primary hover:text-white transition-colors"
            >
              Login
            </button>

            {/* Mobile menu icon */}
            <button
              className="md:hidden p-2 text-slate-800"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Row 2: desktop navigation */}
        <nav className="hidden md:block bg-primary/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between">
            <NavLinks />
          </div>
        </nav>
      </header>

      {/* Scroll to top button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-4 right-4 z-40 w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/40 hover:bg-primary/90"
        aria-label="Scroll to top"
      >
        <ArrowUp size={20} />
      </button>

      {/* Mobile Menu overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-white pt-24 px-4 md:hidden"
          >
            <NavLinks mobile />
            {/* Mobile login button under menu */}
            <button
              onClick={() => {
                navigateTo('login');
                setIsMenuOpen(false);
              }}
              className="mt-8 w-full px-4 py-2 rounded-full border border-primary text-primary text-sm font-semibold hover:bg-primary hover:text-white transition-colors"
            >
              Login
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}