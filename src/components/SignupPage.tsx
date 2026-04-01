import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Zap, User, Lock, ArrowRight } from 'lucide-react';
import { TNSparkLogo } from './TNSparkLogo';
import { registerWithEmail } from '../services/auth';
import { db, collection, addDoc, serverTimestamp } from '../firebase';

type SignupPageProps = {
  onSignupSuccess: () => void;
  onBackToLogin: () => void;
};

export const SignupPage = ({
  onSignupSuccess,
  onBackToLogin,
}: SignupPageProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // create auth user
      const user = await registerWithEmail(email, password);
      console.log('Signed up user:', user.uid, name);

      // save profile in Firestore (users collection)
      await addDoc(collection(db, 'users'), {
        uid: user.uid,
        name,
        email,
        createdAt: serverTimestamp(),
      });

      onSignupSuccess();
    } catch (err) {
      console.error(err);
      setError('Signup failed. Try a different email or stronger password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl shadow-primary/10 border border-slate-100 overflow-hidden"
      >
        <div className="p-8 md:p-12">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-6">
              <TNSparkLogo className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-bold font-display tracking-tight text-slate-900">
              Join TN SPARK
            </h2>
            <p className="text-slate-500 mt-2">
              Create an account to start your journey
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 ml-1">
                Full Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all pl-12"
                  placeholder="Enter your name"
                />
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <User className="w-5 h-5" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 ml-1">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all pl-12"
                  placeholder="name@school.gov.in"
                />
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 ml-1">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all pl-12"
                  placeholder="••••••••"
                />
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600 font-medium">{error}</p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-white font-bold py-5 rounded-2xl hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2 group"
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
              <Zap className="w-5 h-5 text-yellow-400 group-hover:scale-125 transition-transform" />
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-slate-100 text-center">
            <p className="text-slate-500 text-sm">
              Already have an account?{' '}
              <button
                onClick={onBackToLogin}
                className="font-bold text-primary hover:underline flex items-center gap-1 mx-auto mt-2"
              >
                Sign In <ArrowRight className="w-4 h-4" />
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};