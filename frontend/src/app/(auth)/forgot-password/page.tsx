'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Shield, Loader2, ArrowLeft, CheckCircle } from 'lucide-react';
import { authService } from '@/features/auth/services/authService';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await authService.forgotPassword(email);
      setSent(true);
      toast.success('Password reset link sent!');
    } catch {
      toast.error('Failed to send reset link. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-md"
    >
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <img src="/icons/Logo.png" alt="MDRRMO Logo" className="w-16 h-16 object-contain" />
          </div>
          <h1 className="text-2xl font-black text-white">Reset Password</h1>
          <p className="text-blue-200 text-sm mt-1">Enter your email to receive a reset link</p>
        </div>

        {sent ? (
          <div className="text-center py-4">
            <CheckCircle size={48} className="text-green-400 mx-auto mb-4" />
            <p className="text-white font-bold text-lg mb-2">Email Sent!</p>
            <p className="text-blue-200 text-sm mb-6">Check your inbox for the password reset link.</p>
            <Link href="/login" className="text-blue-400 hover:text-blue-300 text-sm font-medium">
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-blue-200 mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isLoading ? <><Loader2 size={18} className="animate-spin" /> Sending...</> : 'Send Reset Link'}
            </button>
            <Link href="/login" className="flex items-center justify-center gap-2 text-blue-300 hover:text-white text-sm transition-colors mt-2">
              <ArrowLeft size={16} /> Back to Login
            </Link>
          </form>
        )}
      </div>
    </motion.div>
  );
}
