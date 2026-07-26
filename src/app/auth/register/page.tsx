'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { User, UserCheck, Mail, Lock, Phone, ClipboardList, Shield, Loader2, ArrowRight, Eye, EyeOff } from 'lucide-react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[0-9]{10}$/;

export default function RegisterPage() {
  const { register, user, loading } = useApp();
  const [role, setRole] = useState<'consumer' | 'producer'>('consumer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formLoading, setFormLoading] = useState(false);
  const router = useRouter();

  // Role-specific fields
  const [mobileNumber, setMobileNumber] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [village, setVillage] = useState('');
  const [pinCode, setPinCode] = useState('');
  
  // Producer-only fields
  const [farmerId, setFarmerId] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [farmingExperience, setFarmingExperience] = useState('');
  const [farmDescription, setFarmDescription] = useState('');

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
    const errors: Record<string, string> = {};

    if (!name.trim()) {
      errors.name = 'Full name is required.';
    } else if (name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }

    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    if (mobileNumber.trim() && !MOBILE_REGEX.test(mobileNumber.trim())) {
      errors.mobileNumber = 'Mobile number must be a 10-digit number.';
    }

    if (role === 'producer') {
      if (!farmerId.trim()) {
        errors.farmerId = 'Farmer Registration ID is required.';
      }
      if (!aadhaarNumber.trim()) {
        errors.aadhaarNumber = 'Aadhaar Card Number is required.';
      }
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

    const payload: any = {
      name: name.trim(),
      email: email.trim(),
      password,
      role,
    };

    if (role === 'producer') {
      payload.fullName = name.trim();
      payload.mobileNumber = mobileNumber.trim();
      payload.state = state;
      payload.district = district.trim();
      payload.village = village.trim();
      payload.pinCode = pinCode.trim();
      payload.farmerId = farmerId.trim();
      payload.aadhaarNumber = aadhaarNumber.trim();
      payload.farmingExperience = Number(farmingExperience) || 0;
      payload.farmDescription = farmDescription.trim();
    } else {
      if (state || district || village || pinCode) {
        payload.address = {
          fullName: name.trim(),
          mobileNumber: mobileNumber.trim(),
          state,
          district: district.trim(),
          village: village.trim(),
          pinCode: pinCode.trim(),
        };
      }
    }

    try {
      const res = await register(payload);
      if (res.success && res.user) {
        const target = res.user.role === 'producer' ? '/producer-dashboard' : '/buyer-dashboard';
        router.push(target);
      } else {
        setErrorMsg(res.error || 'Failed to create account. Please try again.');
        setFormLoading(false);
      }
    } catch (err) {
      setErrorMsg('An unexpected network error occurred.');
      setFormLoading(false);
    }
  };

  const statesList = [
    'Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Haryana', 'Himachal Pradesh', 
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 
    'Rajasthan', 'Tamil Nadu', 'Uttar Pradesh', 'West Bengal'
  ];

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
      {/* Decorative leaf symbols */}
      <div className="absolute top-20 left-10 text-primary-light/10 text-9xl pointer-events-none select-none">🌾</div>
      <div className="absolute bottom-20 right-10 text-primary-light/10 text-9xl pointer-events-none select-none">🌿</div>

      <div className="max-w-2xl w-full space-y-8 glassmorphism p-8 sm:p-10 rounded-3xl shadow-xl border border-white/30 relative z-10 text-left">
        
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
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text-dark tracking-tight">Create Account</h2>
          <p className="mt-1.5 text-xs text-text-light">
            Register to join the direct producer-to-consumer marketplace
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 gap-3 p-1.5 bg-primary-light/40 border border-primary/10 rounded-2xl">
          <button
            type="button"
            disabled={formLoading}
            onClick={() => { setRole('consumer'); setErrorMsg(''); setFieldErrors({}); }}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              role === 'consumer'
                ? 'bg-primary text-white shadow-md'
                : 'text-text-dark hover:bg-white/40'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Buyer (Consumer)</span>
          </button>
          <button
            type="button"
            disabled={formLoading}
            onClick={() => { setRole('producer'); setErrorMsg(''); setFieldErrors({}); }}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              role === 'producer'
                ? 'bg-primary text-white shadow-md'
                : 'text-text-dark hover:bg-white/40'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Farmer (Producer)</span>
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="bg-red-50/90 border border-red-200 text-red-700 text-xs font-semibold rounded-2xl p-4 animate-shake flex items-start gap-2.5 shadow-sm">
            <span className="text-base shrink-0">⚠️</span>
            <div className="leading-relaxed">{errorMsg}</div>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-6 mt-6" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Core details column 1 */}
            <div className="space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-primary border-b border-primary/10 pb-1">
                Account Information
              </h3>
              
              <div>
                <label className="block text-[11px] font-bold text-text-dark mb-1">Full Name <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    type="text"
                    disabled={formLoading}
                    placeholder="Enter full name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) setFieldErrors(prev => ({ ...prev, name: '' }));
                    }}
                    className={`w-full bg-white/80 border ${fieldErrors.name ? 'border-red-400' : 'border-text-light/20 focus:border-primary/50'} text-text-dark text-xs rounded-xl py-3.5 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all disabled:opacity-60`}
                  />
                  <User className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                </div>
                {fieldErrors.name && <p className="mt-1 text-[11px] text-red-600 font-semibold">{fieldErrors.name}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-text-dark mb-1">Email Address <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    type="email"
                    disabled={formLoading}
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: '' }));
                    }}
                    className={`w-full bg-white/80 border ${fieldErrors.email ? 'border-red-400' : 'border-text-light/20 focus:border-primary/50'} text-text-dark text-xs rounded-xl py-3.5 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all disabled:opacity-60`}
                  />
                  <Mail className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                </div>
                {fieldErrors.email && <p className="mt-1 text-[11px] text-red-600 font-semibold">{fieldErrors.email}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-text-dark mb-1">Password <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    disabled={formLoading}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: '' }));
                    }}
                    className={`w-full bg-white/80 border ${fieldErrors.password ? 'border-red-400' : 'border-text-light/20 focus:border-primary/50'} text-text-dark text-xs rounded-xl py-3.5 pl-9 pr-10 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all disabled:opacity-60`}
                  />
                  <Lock className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-text-light/60 hover:text-text-dark focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && <p className="mt-1 text-[11px] text-red-600 font-semibold">{fieldErrors.password}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-text-dark mb-1">Mobile Number</label>
                <div className="relative">
                  <input
                    type="tel"
                    disabled={formLoading}
                    placeholder="10-digit mobile number"
                    value={mobileNumber}
                    onChange={(e) => {
                      setMobileNumber(e.target.value);
                      if (fieldErrors.mobileNumber) setFieldErrors(prev => ({ ...prev, mobileNumber: '' }));
                    }}
                    className={`w-full bg-white/80 border ${fieldErrors.mobileNumber ? 'border-red-400' : 'border-text-light/20 focus:border-primary/50'} text-text-dark text-xs rounded-xl py-3.5 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all disabled:opacity-60`}
                  />
                  <Phone className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                </div>
                {fieldErrors.mobileNumber && <p className="mt-1 text-[11px] text-red-600 font-semibold">{fieldErrors.mobileNumber}</p>}
              </div>
            </div>

            {/* Address Column 2 */}
            <div className="space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-primary border-b border-primary/10 pb-1">
                Location Details
              </h3>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-text-dark mb-1">State</label>
                  <select
                    disabled={formLoading}
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-white/80 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 px-3 focus:outline-none focus:border-primary/50 disabled:opacity-60"
                  >
                    <option value="">Select State</option>
                    {statesList.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-text-dark mb-1">District</label>
                  <input
                    type="text"
                    disabled={formLoading}
                    placeholder="District name"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full bg-white/80 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 px-3 focus:outline-none focus:border-primary/50 disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-text-dark mb-1">Village/Town</label>
                  <input
                    type="text"
                    disabled={formLoading}
                    placeholder="Village name"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="w-full bg-white/80 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 px-3 focus:outline-none focus:border-primary/50 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-text-dark mb-1">PIN Code</label>
                  <input
                    type="text"
                    disabled={formLoading}
                    placeholder="6-digit PIN"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="w-full bg-white/80 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 px-3 focus:outline-none focus:border-primary/50 disabled:opacity-60"
                  />
                </div>
              </div>

              {role === 'producer' && (
                <div>
                  <label className="block text-[11px] font-bold text-text-dark mb-1">Farming Experience (Years)</label>
                  <input
                    type="number"
                    disabled={formLoading}
                    placeholder="Years of experience"
                    value={farmingExperience}
                    onChange={(e) => setFarmingExperience(e.target.value)}
                    className="w-full bg-white/80 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 px-3 focus:outline-none focus:border-primary/50 disabled:opacity-60"
                  />
                </div>
              )}
            </div>

          </div>

          {/* Farmer Professional Credentials (only if role === producer) */}
          {role === 'producer' && (
            <div className="space-y-4 pt-3.5 border-t border-primary/10">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-primary border-b border-primary/10 pb-1">
                Professional Farmer Credentials
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[11px] font-bold text-text-dark mb-1">Government Farmer Registration ID <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled={formLoading}
                      placeholder="e.g. FARM-MH-2023-8892"
                      value={farmerId}
                      onChange={(e) => {
                        setFarmerId(e.target.value);
                        if (fieldErrors.farmerId) setFieldErrors(prev => ({ ...prev, farmerId: '' }));
                      }}
                      className={`w-full bg-white/80 border ${fieldErrors.farmerId ? 'border-red-400' : 'border-text-light/20 focus:border-primary/50'} text-text-dark text-xs rounded-xl py-3.5 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all disabled:opacity-60`}
                    />
                    <ClipboardList className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                  </div>
                  {fieldErrors.farmerId && <p className="mt-1 text-[11px] text-red-600 font-semibold">{fieldErrors.farmerId}</p>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-text-dark mb-1">Aadhaar Card Number <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled={formLoading}
                      placeholder="12-digit number"
                      value={aadhaarNumber}
                      onChange={(e) => {
                        setAadhaarNumber(e.target.value);
                        if (fieldErrors.aadhaarNumber) setFieldErrors(prev => ({ ...prev, aadhaarNumber: '' }));
                      }}
                      className={`w-full bg-white/80 border ${fieldErrors.aadhaarNumber ? 'border-red-400' : 'border-text-light/20 focus:border-primary/50'} text-text-dark text-xs rounded-xl py-3.5 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all disabled:opacity-60`}
                    />
                    <Shield className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                  </div>
                  {fieldErrors.aadhaarNumber && <p className="mt-1 text-[11px] text-red-600 font-semibold">{fieldErrors.aadhaarNumber}</p>}
                  <span className="text-[9px] text-text-light mt-1 block">Aadhaar is used strictly for identity verification.</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-text-dark mb-1">Farm Description</label>
                <textarea
                  rows={2}
                  disabled={formLoading}
                  placeholder="Describe your farm, what you harvest, organic practices, water irrigation etc."
                  value={farmDescription}
                  onChange={(e) => setFarmDescription(e.target.value)}
                  className="w-full bg-white/80 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 resize-none disabled:opacity-60"
                />
              </div>
            </div>
          )}

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={formLoading}
              className="w-full py-3.5 px-4 bg-primary hover:bg-primary-hover disabled:bg-primary/60 text-white font-bold text-xs rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 disabled:transform-none disabled:shadow-none transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {formLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Footer Toggle */}
        <div className="text-center pt-1">
          <p className="text-xs text-text-light">
            Already have an account?{' '}
            <Link href="/auth/login" className="font-bold text-primary hover:underline">
              Log in
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
