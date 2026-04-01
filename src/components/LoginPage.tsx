// src/components/LoginPage.tsx

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Zap, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { TNSparkLogo } from './TNSparkLogo';
import { loginWithEmail } from '../services/auth';

type LoginPageProps = {
  onLoginSuccess: (role: 'admin' | 'user') => void;
  onGoToSignup: () => void;
  onGoToForgot: () => void;
};

export const LoginPage = ({
  onLoginSuccess,
  onGoToSignup,
  onGoToForgot,
}: LoginPageProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const user = await loginWithEmail(email, password);

      if (user.email === 'iyyanathi@gmail.com') {
        // Admin user – open Admin Portal
        onLoginSuccess('admin');
      } else {
        // Normal teacher / student – stay on public site
        onLoginSuccess('user');
      }
    } catch (err: any) {
  console.error("FULL ERROR:", err);
  setError(err.message); // 👈 show real Firebase error
} finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-white to-slate-50">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-[3rem] shadow-2xl shadow-primary/10 border border-slate-100 overflow-hidden relative">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-secondary/5 rounded-full -ml-12 -mb-12 blur-2xl"></div>

          <div className="p-8 md:p-12 relative z-10">
            <div className="text-center mb-10">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 1 }}
                className="inline-flex items-center justify-center w-20 h-20 rounded-[2rem] bg-gradient-to-br from-primary/10 to-primary/5 mb-6 shadow-inner"
              >
                <TNSparkLogo className="w-12 h-12" />
              </motion.div>
              <h2 className="text-4xl font-bold font-display tracking-tight text-slate-900">
                Welcome Back
              </h2>
              <p className="text-slate-500 mt-3 font-medium">
                Enter your credentials to access the portal
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" />
                  Email Address
                </label>
                <div className="relative group">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all group-hover:border-slate-300"
                    placeholder="name@school.gov.in"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-primary" />
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={onGoToForgot}
                    className="text-xs font-bold text-primary hover:text-primary/80 transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative group">
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all group-hover:border-slate-300"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 px-1">
                <input
                  type="checkbox"
                  id="remember"
                  className="rounded border-slate-300 text-primary focus:ring-primary"
                />
                <label
                  htmlFor="remember"
                  className="text-xs font-medium text-slate-500"
                >
                  Remember me for 30 days
                </label>
              </div>

              {error && (
                <p className="text-sm text-red-600 font-medium px-1">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-slate-900 text-white font-bold py-5 rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 flex items-center justify-center gap-3 group relative overflow-hidden"
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Sign In to Portal</span>
                    <Zap className="w-5 h-5 text-yellow-400 group-hover:scale-125 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-10 pt-8 border-t border-slate-100">
              <div className="flex flex-col gap-4 text-center">
                <p className="text-slate-500 text-sm font-medium">
                  Don't have an account yet?
                </p>
                <button
                  onClick={onGoToSignup}
                  className="w-full bg-primary/5 text-primary font-bold py-4 rounded-2xl hover:bg-primary/10 transition-all flex items-center justify-center gap-2 group"
                >
                  Create New Account
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-widest">
          <ShieldCheck className="w-4 h-4" />
          Secure Government Portal
        </div>
      </motion.div>
    </div>
  );
};