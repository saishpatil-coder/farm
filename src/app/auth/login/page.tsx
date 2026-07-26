'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Sprout, Mail, Lock, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const { login, user, loading } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const router = useRouter();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      const target = user.role === 'admin' 
        ? '/admin' 
        : user.role === 'producer' 
          ? '/producer-dashboard' 
          : '/buyer-dashboard';
      router.push(target);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFormLoading(true);

    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      setFormLoading(false);
      return;
    }

    const res = await login(email, password);
    setFormLoading(false);

    if (!res.success) {
      setErrorMsg(res.error || 'Invalid credentials. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-bg-sand flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative leaf symbols */}
      <div className="absolute top-20 left-10 text-primary-light/10 text-9xl pointer-events-none select-none">🌿</div>
      <div className="absolute bottom-20 right-10 text-primary-light/10 text-9xl pointer-events-none select-none">🌾</div>
      
      <div className="max-w-md w-full space-y-8 glassmorphism p-8 sm:p-10 rounded-3xl shadow-xl border border-white/20 relative z-10 text-left">
        
        {/* Header */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 group justify-center mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-md shadow-primary/20">
              <span>🌾</span>
            </div>
            <span className="text-2xl font-extrabold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              FarmaDirect
            </span>
          </Link>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text-dark">Welcome Back</h2>
          <p className="mt-1.5 text-xs text-text-light">
            Log in to manage listings, check carts, or track orders
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl p-3.5 animate-shake">
            ⚠️ {errorMsg}
          </div>
        )}

        {/* Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-text-dark mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/70 border border-text-light/20 text-text-dark text-sm rounded-xl py-3.5 pl-10 pr-4 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/10 transition-all duration-300"
                />
                <Mail className="w-4.5 h-4.5 text-text-light/60 absolute left-3.5 top-4" />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-bold text-text-dark">
                  Password
                </label>
                <span className="text-[10px] font-bold text-primary hover:underline cursor-pointer">
                  Forgot Password?
                </span>
              </div>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/70 border border-text-light/20 text-text-dark text-sm rounded-xl py-3.5 pl-10 pr-10 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/10 transition-all duration-300"
                />
                <Lock className="w-4.5 h-4.5 text-text-light/60 absolute left-3.5 top-4" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-text-light/60 hover:text-text-dark focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

          </div>

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={formLoading || loading}
              className="w-full py-4 px-4 bg-primary hover:bg-primary-hover disabled:bg-gray-300 text-white font-bold text-sm rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none disabled:shadow-none transition-all duration-300 flex items-center justify-center gap-2"
            >
              {formLoading ? (
                <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                'Sign In'
              )}
            </button>
          </div>
        </form>

        {/* Info Box */}
        <div className="bg-primary-light/40 border border-primary/10 rounded-2xl p-4 text-[11px] text-text-dark leading-relaxed">
          <span className="font-bold text-primary block mb-1">💡 Seed credentials for testing:</span>
          • <b>Farmer Ramesh:</b> ramesh@farm.com / password123<br />
          • <b>Farmer Sunita:</b> sunita@farm.com / password123<br />
          • <b>Buyer Suresh:</b> suresh@buyer.com / password123<br />
          • <b>System Admin:</b> admin@agri.com / admin123
        </div>

        {/* Footer Toggle */}
        <div className="text-center pt-2">
          <p className="text-xs text-text-light">
            Don't have an account?{' '}
            <Link href="/auth/register" className="font-bold text-primary hover:underline">
              Create an account
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
