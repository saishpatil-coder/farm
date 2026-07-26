'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, CheckCircle2, ShieldCheck, UserCheck, User } from 'lucide-react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { login, user, loading } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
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
  }, [user, router]);

  const validateForm = () => {
    const errors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!validateForm()) {
      return;
    }

    setFormLoading(true);

    try {
      const res = await login(email.trim(), password);
      if (res.success && res.user) {
        const target = res.user.role === 'admin' 
          ? '/admin' 
          : res.user.role === 'producer' 
            ? '/producer-dashboard' 
            : '/buyer-dashboard';
        router.push(target);
      } else {
        setErrorMsg(res.error || 'Invalid credentials. Please try again.');
        setFormLoading(false);
      }
    } catch (err) {
      setErrorMsg('An unexpected error occurred. Please try again.');
      setFormLoading(false);
    }
  };

  // Helper function to quick-fill credentials for demo / testing
  const handleQuickFill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMsg('');
    setFieldErrors({});
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-sand flex flex-col items-center justify-center py-12 px-4">
        <div className="flex flex-col items-center gap-3 glassmorphism p-8 rounded-3xl border border-white/20 shadow-xl">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <span className="text-xs font-bold text-text-dark">Checking session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-sand flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative background leaf accents */}
      <div className="absolute top-16 left-8 text-primary-light/10 text-9xl pointer-events-none select-none">🌿</div>
      <div className="absolute bottom-16 right-8 text-primary-light/10 text-9xl pointer-events-none select-none">🌾</div>

      <div className="max-w-md w-full space-y-8 glassmorphism p-8 sm:p-10 rounded-3xl shadow-xl border border-white/30 relative z-10 text-left">
        
        {/* Header */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 justify-center mb-6 group">
            <div className="w-11 h-11 rounded-2xl bg-primary flex items-center justify-center text-white shadow-md shadow-primary/20 group-hover:scale-105 transition-transform duration-300">
              <span className="text-xl">🌾</span>
            </div>
            <span className="text-2xl font-extrabold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              FarmaDirect
            </span>
          </Link>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text-dark tracking-tight">Welcome Back</h2>
          <p className="mt-1.5 text-xs text-text-light">
            Sign in to access your dashboard, orders, and produce listings
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="bg-red-50/90 border border-red-200 text-red-700 text-xs font-semibold rounded-2xl p-4 animate-shake flex items-start gap-2.5 shadow-sm">
            <span className="text-base shrink-0">⚠️</span>
            <div className="leading-relaxed">{errorMsg}</div>
          </div>
        )}

        {/* Form */}
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          
          {/* Email Field */}
          <div>
            <label htmlFor="email" className="block text-xs font-bold text-text-dark mb-1.5">
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="email"
                name="email"
                type="email"
                disabled={formLoading}
                placeholder="name@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: undefined }));
                }}
                className={`w-full bg-white/80 border ${
                  fieldErrors.email ? 'border-red-400 focus:ring-red-200' : 'border-text-light/20 focus:border-primary/50'
                } text-text-dark text-xs rounded-xl py-3.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all duration-300 disabled:opacity-60`}
              />
              <Mail className="w-4 h-4 text-text-light/60 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>
            {fieldErrors.email && (
              <p className="mt-1 text-[11px] font-semibold text-red-600">{fieldErrors.email}</p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="password" className="block text-xs font-bold text-text-dark">
                Password <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setErrorMsg('For demo accounts, use password: password123 or admin123.')}
                className="text-[10px] font-bold text-primary hover:underline focus:outline-none"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                disabled={formLoading}
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined }));
                }}
                className={`w-full bg-white/80 border ${
                  fieldErrors.password ? 'border-red-400 focus:ring-red-200' : 'border-text-light/20 focus:border-primary/50'
                } text-text-dark text-xs rounded-xl py-3.5 pl-10 pr-10 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all duration-300 disabled:opacity-60`}
              />
              <Lock className="w-4 h-4 text-text-light/60 absolute left-3.5 top-3.5 pointer-events-none" />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-text-light/60 hover:text-text-dark focus:outline-none"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-[11px] font-semibold text-red-600">{fieldErrors.password}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={formLoading}
              className="w-full py-3.5 px-4 bg-primary hover:bg-primary-hover disabled:bg-primary/60 text-white font-bold text-xs rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 disabled:transform-none disabled:shadow-none transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {formLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* 1-Click Quick Fill Demo Credentials */}
        <div className="bg-primary-light/30 border border-primary/10 rounded-2xl p-4 text-[11px] text-text-dark space-y-2.5">
          <div className="flex items-center justify-between font-bold text-primary border-b border-primary/10 pb-1.5">
            <span className="flex items-center gap-1.5">⚡ 1-Click Demo Login:</span>
            <span className="text-[10px] text-text-light font-normal">Click any role to autofill</span>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickFill('ramesh@farm.com', 'password123')}
              className="flex items-center gap-1.5 p-2 bg-white/70 hover:bg-white border border-gray-100 rounded-xl text-[10px] font-bold text-text-dark text-left transition-all hover:shadow-xs group"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <div className="truncate">
                <span className="block truncate">Farmer Ramesh</span>
                <span className="text-[9px] text-text-light font-normal block truncate">Producer</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickFill('sunita@farm.com', 'password123')}
              className="flex items-center gap-1.5 p-2 bg-white/70 hover:bg-white border border-gray-100 rounded-xl text-[10px] font-bold text-text-dark text-left transition-all hover:shadow-xs group"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <div className="truncate">
                <span className="block truncate">Farmer Sunita</span>
                <span className="text-[9px] text-text-light font-normal block truncate">Producer</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickFill('suresh@buyer.com', 'password123')}
              className="flex items-center gap-1.5 p-2 bg-white/70 hover:bg-white border border-gray-100 rounded-xl text-[10px] font-bold text-text-dark text-left transition-all hover:shadow-xs group"
            >
              <User className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <div className="truncate">
                <span className="block truncate">Buyer Suresh</span>
                <span className="text-[9px] text-text-light font-normal block truncate">Consumer</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickFill('admin@agri.com', 'admin123')}
              className="flex items-center gap-1.5 p-2 bg-white/70 hover:bg-white border border-gray-100 rounded-xl text-[10px] font-bold text-text-dark text-left transition-all hover:shadow-xs group"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-purple-600 shrink-0" />
              <div className="truncate">
                <span className="block truncate">System Admin</span>
                <span className="text-[9px] text-text-light font-normal block truncate">Administrator</span>
              </div>
            </button>
          </div>
        </div>

        {/* Footer Toggle */}
        <div className="text-center pt-1">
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
