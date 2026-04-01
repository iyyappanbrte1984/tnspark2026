import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { TNSparkLogo } from './TNSparkLogo';

export const ForgotPasswordPage = ({ onBackToLogin }: { onBackToLogin: () => void }) => {
  const [email, setEmail] = useState('');
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Resetting password for:', email);
    setIsSent(true);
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
            <h2 className="text-3xl font-bold font-display tracking-tight text-slate-900">Reset Password</h2>
            <p className="text-slate-500 mt-2">We'll send you a link to reset your password</p>
          </div>

          {!isSent ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 ml-1">Email Address</label>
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

              <button 
                type="submit"
                className="w-full bg-primary text-white font-bold py-5 rounded-2xl hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2 group"
              >
                Send Reset Link
                <Send className="w-5 h-5 text-yellow-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </button>
            </form>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-8"
            >
              <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-6">
                <Mail className="w-10 h-10 text-green-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Check your email</h3>
              <p className="text-slate-500 mb-8">
                We've sent a password reset link to <span className="font-bold text-slate-700">{email}</span>.
              </p>
              <button 
                onClick={onBackToLogin}
                className="text-primary font-bold hover:underline"
              >
                Back to Sign In
              </button>
            </motion.div>
          )}

          {!isSent && (
            <div className="mt-8 pt-8 border-t border-slate-100 text-center">
              <button 
                onClick={onBackToLogin}
                className="text-slate-500 text-sm font-bold hover:text-primary flex items-center gap-2 mx-auto"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Sign In
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
