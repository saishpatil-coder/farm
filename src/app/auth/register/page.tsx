'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Sprout, User, UserCheck, Mail, Lock, Phone, MapPin, ClipboardList, Shield } from 'lucide-react';

export default function RegisterPage() {
  const { register, user, loading } = useApp();
  const [role, setRole] = useState<'consumer' | 'producer'>('consumer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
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
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFormLoading(true);

    if (!name || !email || !password) {
      setErrorMsg('Please fill in all core fields (Name, Email, Password).');
      setFormLoading(false);
      return;
    }

    const payload: any = {
      name,
      email,
      password,
      role,
    };

    if (role === 'producer') {
      payload.fullName = name;
      payload.mobileNumber = mobileNumber;
      payload.state = state;
      payload.district = district;
      payload.village = village;
      payload.pinCode = pinCode;
      payload.farmerId = farmerId;
      payload.aadhaarNumber = aadhaarNumber;
      payload.farmingExperience = Number(farmingExperience) || 0;
      payload.farmDescription = farmDescription;
    } else {
      // Create initial address record for consumer
      if (state || district || village || pinCode) {
        payload.address = {
          fullName: name,
          mobileNumber: mobileNumber,
          state,
          district,
          village,
          pinCode,
        };
      }
    }

    const res = await register(payload);
    setFormLoading(false);

    if (!res.success) {
      setErrorMsg(res.error || 'Failed to create account. Try again.');
    }
  };

  const statesList = [
    'Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Haryana', 'Himachal Pradesh', 
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 
    'Rajasthan', 'Tamil Nadu', 'Uttar Pradesh', 'West Bengal'
  ];

  return (
    <div className="min-h-screen bg-bg-sand flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative leaf symbols */}
      <div className="absolute top-20 left-10 text-primary-light/10 text-9xl pointer-events-none select-none">🌾</div>
      <div className="absolute bottom-20 right-10 text-primary-light/10 text-9xl pointer-events-none select-none">🌿</div>

      <div className="max-w-2xl w-full space-y-8 glassmorphism p-8 sm:p-10 rounded-3xl shadow-xl border border-white/20 relative z-10 text-left">
        
        {/* Header */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 justify-center mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-md shadow-primary/20">
              <span>🌾</span>
            </div>
            <span className="text-2xl font-extrabold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              FarmaDirect
            </span>
          </Link>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text-dark">Create Account</h2>
          <p className="mt-1.5 text-xs text-text-light">
            Register to join the direct producer-to-consumer marketplace
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 gap-3 p-1 bg-primary-light/50 border border-primary/10 rounded-2xl">
          <button
            type="button"
            onClick={() => setRole('consumer')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold transition-all ${
              role === 'consumer'
                ? 'bg-primary text-white shadow-md'
                : 'text-text-dark hover:bg-white/40'
            }`}
          >
            <User className="w-4 h-4" />
            Buyer (Consumer)
          </button>
          <button
            type="button"
            onClick={() => setRole('producer')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold transition-all ${
              role === 'producer'
                ? 'bg-primary text-white shadow-md'
                : 'text-text-dark hover:bg-white/40'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            Farmer (Producer)
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl p-3.5 animate-shake">
            ⚠️ {errorMsg}
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Core details column 1 */}
            <div className="space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-primary border-b border-primary/10 pb-1">
                Account Information
              </h3>
              
              <div>
                <label className="block text-[11px] font-bold text-text-dark mb-1">Full Name *</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Enter full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white/70 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 pl-9 pr-4 focus:outline-none focus:border-primary/50"
                  />
                  <User className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-text-dark mb-1">Email Address *</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/70 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 pl-9 pr-4 focus:outline-none focus:border-primary/50"
                  />
                  <Mail className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-text-dark mb-1">Password *</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="Create secure password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/70 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 pl-9 pr-4 focus:outline-none focus:border-primary/50"
                  />
                  <Lock className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-text-dark mb-1">Mobile Number</label>
                <div className="relative">
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    className="w-full bg-white/70 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 pl-9 pr-4 focus:outline-none focus:border-primary/50"
                  />
                  <Phone className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                </div>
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
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-white/70 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 px-3 focus:outline-none focus:border-primary/50"
                  >
                    <option value="">Select State</option>
                    {statesList.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-text-dark mb-1">District</label>
                  <input
                    type="text"
                    placeholder="District name"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full bg-white/70 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 px-3 focus:outline-none focus:border-primary/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-text-dark mb-1">Village/Town</label>
                  <input
                    type="text"
                    placeholder="Village name"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="w-full bg-white/70 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 px-3 focus:outline-none focus:border-primary/50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-text-dark mb-1">PIN Code</label>
                  <input
                    type="text"
                    placeholder="6-digit PIN"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="w-full bg-white/70 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 px-3 focus:outline-none focus:border-primary/50"
                  />
                </div>
              </div>

              {role === 'producer' && (
                <div>
                  <label className="block text-[11px] font-bold text-text-dark mb-1">Farming Experience (Years)</label>
                  <input
                    type="number"
                    placeholder="Years of experience"
                    value={farmingExperience}
                    onChange={(e) => setFarmingExperience(e.target.value)}
                    className="w-full bg-white/70 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 px-3 focus:outline-none focus:border-primary/50"
                  />
                </div>
              )}
            </div>

          </div>

          {/* Farmer Professional Credentials (only if role === producer) */}
          {role === 'producer' && (
            <div className="space-y-4 pt-3.5 border-t border-primary/5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-primary border-b border-primary/10 pb-1">
                Professional Farmer Credentials
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[11px] font-bold text-text-dark mb-1">Government Farmer Registration ID *</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="e.g. FARM-MH-2023-8892"
                      value={farmerId}
                      onChange={(e) => setFarmerId(e.target.value)}
                      className="w-full bg-white/70 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 pl-9 pr-4 focus:outline-none focus:border-primary/50"
                    />
                    <ClipboardList className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-text-dark mb-1">Aadhaar Card Number *</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="12-digit number"
                      value={aadhaarNumber}
                      onChange={(e) => setAadhaarNumber(e.target.value)}
                      className="w-full bg-white/70 border border-text-light/20 text-text-dark text-xs rounded-xl py-3.5 pl-9 pr-4 focus:outline-none focus:border-primary/50"
                    />
                    <Shield className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                  </div>
                  <span className="text-[9px] text-text-light mt-1 block">Aadhaar is used strictly for authentication and remains hidden.</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-text-dark mb-1">Farm Description</label>
                <textarea
                  rows={2}
                  placeholder="Describe your farm, what you harvest, organic practices, water irrigation etc."
                  value={farmDescription}
                  onChange={(e) => setFarmDescription(e.target.value)}
                  className="w-full bg-white/70 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 resize-none"
                />
              </div>
            </div>
          )}

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={formLoading || loading}
              className="w-full py-4 px-4 bg-primary hover:bg-primary-hover disabled:bg-gray-300 text-white font-bold text-sm rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none disabled:shadow-none transition-all duration-300 flex items-center justify-center gap-2"
            >
              {formLoading ? (
                <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                'Create Account'
              )}
            </button>
          </div>
        </form>

        {/* Footer Toggle */}
        <div className="text-center pt-2">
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
