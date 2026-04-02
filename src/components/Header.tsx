import React from 'react';
import { Bell, Menu, X, Sun, Moon } from 'lucide-react';
import { TNSparkLogo } from './TNSparkLogo';
import { UserBadge } from './UserBadge';


type HeaderProps = {
  activeTab: string;
  navigateTo: (tab: string) => void;
  isMenuOpen: boolean;
  setIsMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  role: 'guest' | 'user' | 'admin';
  onLogout: () => void;
  theme: 'light' | 'dark';
  setTheme: React.Dispatch<React.SetStateAction<'light' | 'dark'>>;
};

const NotificationCenter = () => (
  <button
    className="relative p-2 rounded-full hover:bg-slate-100 transition-all"
    aria-label="Notifications"
    type="button"
  >
    <Bell className="w-5 h-5 text-slate-700" />
  </button>
);

export const Header = ({
  activeTab,
  navigateTo,
  isMenuOpen,
  setIsMenuOpen,
  role,
  onLogout,
  theme,
  setTheme,
}: HeaderProps) => {
  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const navItems = [
    'home',
    'about',
    'curriculum',
    'training',
    'testimonials',
    'resources',
    'faq',
  ];

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <div
      className={
        mobile
          ? 'flex flex-col gap-6 text-center'
          : 'hidden md:flex items-center justify-between w-full'
      }
    >
      <div className={mobile ? 'flex flex-col gap-6' : 'flex items-center gap-10'}>
        {navItems.map((tab) => (
          <button
            key={tab}
            onClick={() => {
              navigateTo(tab);
              setIsMenuOpen(false);
            }}
            className={`text-sm font-medium uppercase tracking-wide transition-colors ${
              activeTab === tab ? 'text-primary' : 'text-slate-600 hover:text-primary'
            }`}
            type="button"
          >
            {tab === 'training' ? 'SPARKCHAMP' : tab}
          </button>
        ))}
      </div>

      <div className={`flex items-center gap-4 ${mobile ? 'justify-center' : ''}`}>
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
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto">
        {/* Top row */}
        <div className="flex items-center justify-between px-4 md:px-6 py-4">
          {/* Left */}
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-4 text-left"
            type="button"
          >
            <TNSparkLogo className="w-16 h-16" />
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                TN SPARK <span className="text-primary">Kadayampatti</span>
              </h1>
              <p className="text-slate-500 text-sm">
                Igniting rural minds with AI & robotics
              </p>
            </div>
          </button>

          {/* Center quote */}
          <div className="hidden lg:block text-center max-w-xl">
            <p className="text-slate-600 text-sm md:text-base leading-relaxed">
              “Empowering every village classroom with future-ready technology skills.”
            </p>
          </div>

          {/* Right */}
          <div className="flex items-center gap-3 md:gap-4">
            <button
              className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20"
              type="button"
              aria-label="Energy icon"
            >
              <span className="text-lg">⚡</span>
            </button>

            <button
              onClick={toggleTheme}
              className="w-12 h-12 rounded-full border border-slate-300 flex items-center justify-center hover:bg-slate-100 transition-all"
              type="button"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-slate-700" />
              ) : (
                <Moon className="w-5 h-5 text-slate-700" />
              )}
            </button>

            {role === 'guest' ? (
              <button
                onClick={() => navigateTo('login')}
                className="hidden md:inline-flex px-6 py-3 rounded-full border border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-all"
                type="button"
              >
                Login
              </button>
            ) : (
              <div className="hidden md:block">
                <UserBadge onLogout={onLogout} />
              </div>
            )}

            <button
              className="md:hidden w-11 h-11 rounded-full border border-slate-300 flex items-center justify-center"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              type="button"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5 text-slate-700" />
              ) : (
                <Menu className="w-5 h-5 text-slate-700" />
              )}
            </button>
          </div>
        </div>

        {/* Bottom row */}
        <div className="border-t border-slate-200 px-4 md:px-6 py-4">
          <NavLinks />
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-slate-200 px-4 py-6 bg-white">
            <div className="mb-6 flex flex-col items-center gap-4">
              {role === 'guest' ? (
                <button
                  onClick={() => {
                    navigateTo('login');
                    setIsMenuOpen(false);
                  }}
                  className="px-6 py-3 rounded-full border border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-all"
                  type="button"
                >
                  Login
                </button>
              ) : (
                <UserBadge onLogout={onLogout} />
              )}
            </div>

            <NavLinks mobile />
          </div>
        )}
      </div>
    </header>
  );
};
