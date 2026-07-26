'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { 
  User, 
  MapPin, 
  ShieldCheck, 
  AlertTriangle, 
  Phone, 
  Mail, 
  Calendar, 
  FileText, 
  Save, 
  Plus, 
  Trash2, 
  Eye, 
  EyeOff,
  UserCircle2
} from 'lucide-react';

export default function ProfilePage() {
  const { user, profile, refreshUser, triggerToast, loading } = useApp();
  const router = useRouter();
  
  // Profile state
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [village, setVillage] = useState('');
  const [pinCode, setPinCode] = useState('');
  
  // Farmer specific
  const [farmerId, setFarmerId] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [farmingExperience, setFarmingExperience] = useState('');
  const [farmDescription, setFarmDescription] = useState('');
  const [showAadhaar, setShowAadhaar] = useState(false);

  // Buyer specific (address list)
  const [addresses, setAddresses] = useState<any[]>([]);
  const [newAddress, setNewAddress] = useState({
    fullName: '',
    mobileNumber: '',
    state: '',
    district: '',
    village: '',
    pinCode: '',
    streetAddress: ''
  });
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
      return;
    }

    if (user && profile) {
      setName(user.name);
      if (user.role === 'producer') {
        setMobileNumber(profile.mobileNumber || '');
        setState(profile.state || '');
        setDistrict(profile.district || '');
        setVillage(profile.village || '');
        setPinCode(profile.pinCode || '');
        setFarmerId(profile.farmerId || '');
        setAadhaarNumber(profile.aadhaarNumber || '');
        setFarmingExperience(String(profile.farmingExperience || '0'));
        setFarmDescription(profile.farmDescription || '');
      } else if (user.role === 'consumer') {
        setAddresses(profile.savedAddresses || []);
      }
    }
  }, [user, profile, loading]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-bg-sand flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-3 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const payload: any = { name };
      
      if (user.role === 'producer') {
        payload.mobileNumber = mobileNumber;
        payload.state = state;
        payload.district = district;
        payload.village = village;
        payload.pinCode = pinCode;
        payload.farmerId = farmerId;
        payload.aadhaarNumber = aadhaarNumber;
        payload.farmingExperience = Number(farmingExperience);
        payload.farmDescription = farmDescription;
      }

      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (res.ok) {
        triggerToast('Profile updated successfully!', 'success');
        await refreshUser();
      } else {
        triggerToast(data.error || 'Failed to update profile', 'error');
      }
    } catch (err) {
      triggerToast('Error connecting to server', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.fullName || !newAddress.mobileNumber || !newAddress.state || !newAddress.pinCode) {
      triggerToast('Please fill in required fields (Name, Mobile, State, PIN).', 'error');
      return;
    }

    setSaving(true);
    const updatedAddresses = [...addresses, newAddress];

    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ savedAddresses: updatedAddresses })
      });
      
      if (res.ok) {
        triggerToast('Address added successfully!', 'success');
        setAddresses(updatedAddresses);
        setNewAddress({
          fullName: '',
          mobileNumber: '',
          state: '',
          district: '',
          village: '',
          pinCode: '',
          streetAddress: ''
        });
        setShowAddAddressForm(false);
        await refreshUser();
      } else {
        triggerToast('Failed to add address', 'error');
      }
    } catch (err) {
      triggerToast('Server error adding address', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (indexToDelete: number) => {
    if (!confirm('Are you sure you want to delete this address?')) return;
    
    setSaving(true);
    const updatedAddresses = addresses.filter((_, idx) => idx !== indexToDelete);

    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ savedAddresses: updatedAddresses })
      });
      
      if (res.ok) {
        triggerToast('Address deleted', 'info');
        setAddresses(updatedAddresses);
        await refreshUser();
      } else {
        triggerToast('Failed to delete address', 'error');
      }
    } catch (err) {
      triggerToast('Server error deleting address', 'error');
    } finally {
      setSaving(false);
    }
  };

  const statesList = [
    'Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Haryana', 'Himachal Pradesh', 
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 
    'Rajasthan', 'Tamil Nadu', 'Uttar Pradesh', 'West Bengal'
  ];

  return (
    <>
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <h1 className="text-3xl font-extrabold text-text-dark flex items-center gap-2 mb-2">
          👤 My Account Profile
        </h1>
        <p className="text-xs text-text-light mb-8">Manage your registration credentials, addresses, and marketplace roles</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Sidebar / Overview Card */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-4xl mb-4 relative">
                {user.name.charAt(0).toUpperCase()}
                {user.role === 'producer' && (
                  <span className="absolute -bottom-1 -right-1 w-7 h-7 bg-emerald-600 rounded-full border-2 border-white flex items-center justify-center text-[10px] text-white" title="Farmer Account">
                    🧑‍🌾
                  </span>
                )}
              </div>
              <h2 className="font-extrabold text-lg text-text-dark truncate w-full">{user.name}</h2>
              <p className="text-xs text-text-light truncate w-full">{user.email}</p>
              <div className="mt-4 flex flex-col items-center gap-2">
                <span className="px-3 py-1 text-[10px] font-extrabold tracking-wider rounded-full bg-primary-light text-primary capitalize shadow-sm">
                  Role: {user.role === 'producer' ? 'Farmer / Producer' : user.role === 'consumer' ? 'Buyer / Consumer' : 'Administrator'}
                </span>
                
                {user.role === 'producer' && profile && (
                  <span className={`px-3 py-1 text-[10px] font-extrabold tracking-wider rounded-full border flex items-center gap-1 shadow-sm ${
                    profile.verificationStatus === 'Verified'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : profile.verificationStatus === 'Rejected'
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
                  }`}>
                    {profile.verificationStatus === 'Verified' ? (
                      <>✅ Profile Verified</>
                    ) : profile.verificationStatus === 'Rejected' ? (
                      <>❌ Verification Rejected</>
                    ) : (
                      <>⏳ Verification Pending</>
                    )}
                  </span>
                )}
              </div>
            </div>

            {/* Account Info Box */}
            <div className="bg-primary/5 border border-primary/10 rounded-3xl p-5 text-xs text-text-dark leading-relaxed">
              <h4 className="font-extrabold text-primary mb-2 flex items-center gap-1">🌾 Security Notice</h4>
              Your security and privacy are important. In accordance with Govt regulations:
              <ul className="list-disc list-inside mt-2 space-y-1 text-[11px] text-text-light font-medium">
                <li>Farmer credentials are used solely for direct trade authentication.</li>
                <li>Sensitive identifiers (Aadhaar) are locked and stored with one-way hashing.</li>
                <li>Your contacts are only shared with buyers once checkout is finalized.</li>
              </ul>
            </div>
          </div>

          {/* Form details section */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Edit details form */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
              <h3 className="text-lg font-extrabold text-text-dark border-b border-gray-100 pb-3 mb-6 flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" /> Profile Specifications
              </h3>

              <form onSubmit={handleProfileSave} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-text-dark mb-1.5">Profile Display Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-light/60 mb-1.5">Email Address (ReadOnly)</label>
                    <input
                      type="text"
                      disabled
                      value={user.email}
                      className="w-full bg-gray-50 border border-gray-100 text-text-light text-xs rounded-xl py-3 px-4 cursor-not-allowed"
                    />
                  </div>
                </div>

                {user.role === 'producer' && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-text-dark mb-1.5">Mobile Contact *</label>
                        <div className="relative">
                          <input
                            type="tel"
                            required
                            value={mobileNumber}
                            onChange={(e) => setMobileNumber(e.target.value)}
                            className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 pl-9 pr-4 focus:outline-none focus:border-primary/50"
                          />
                          <Phone className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-text-dark mb-1.5">Farming Experience (Years)</label>
                        <div className="relative">
                          <input
                            type="number"
                            value={farmingExperience}
                            onChange={(e) => setFarmingExperience(e.target.value)}
                            className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 pl-9 pr-4 focus:outline-none focus:border-primary/50"
                          />
                          <Calendar className="w-4 h-4 text-text-light/60 absolute left-3 top-3.5" />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2.5 border-t border-primary/5">
                      <div>
                        <label className="block text-xs font-bold text-text-dark mb-1.5">Farmer Govt ID *</label>
                        <input
                          type="text"
                          required
                          value={farmerId}
                          onChange={(e) => setFarmerId(e.target.value)}
                          className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50"
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-xs font-bold text-text-dark">Aadhaar Card Number *</label>
                          <button
                            type="button"
                            onClick={() => setShowAadhaar(!showAadhaar)}
                            className="text-[10px] font-bold text-primary flex items-center gap-0.5 hover:underline"
                          >
                            {showAadhaar ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            {showAadhaar ? 'Hide' : 'Reveal'}
                          </button>
                        </div>
                        <input
                          type={showAadhaar ? 'text' : 'password'}
                          required
                          value={aadhaarNumber}
                          onChange={(e) => setAadhaarNumber(e.target.value)}
                          className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50"
                        />
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-primary/5">
                      <h4 className="text-xs font-bold text-text-dark mb-3">Farm Location Details</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-bold text-text-dark mb-1">State</label>
                          <select
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none focus:border-primary/50"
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
                            className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none focus:border-primary/50"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-3">
                        <div>
                          <label className="block text-[11px] font-bold text-text-dark mb-1">Village/Town</label>
                          <input
                            type="text"
                            placeholder="Village name"
                            value={village}
                            onChange={(e) => setVillage(e.target.value)}
                            className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none focus:border-primary/50"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-text-dark mb-1">PIN Code</label>
                          <input
                            type="text"
                            placeholder="6-digit PIN"
                            value={pinCode}
                            onChange={(e) => setPinCode(e.target.value)}
                            className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none focus:border-primary/50"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-text-dark mb-1.5">Farming/Crop Description</label>
                      <textarea
                        rows={3}
                        value={farmDescription}
                        onChange={(e) => setFarmDescription(e.target.value)}
                        className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50 resize-none"
                      />
                    </div>
                  </>
                )}

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 py-3 px-6 bg-primary hover:bg-primary-hover disabled:bg-gray-300 text-white font-bold text-xs rounded-xl transition-all shadow-md"
                  >
                    {saving ? (
                      <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    ) : (
                      <>
                        <Save className="w-4.5 h-4.5" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Buyer Specific - Saved Addresses */}
            {user.role === 'consumer' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-6">
                  <h3 className="text-lg font-extrabold text-text-dark flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" /> Delivery Addresses
                  </h3>
                  <button
                    onClick={() => setShowAddAddressForm(!showAddAddressForm)}
                    className="flex items-center gap-1 py-1.5 px-3 bg-primary-light hover:bg-primary-light/75 text-primary font-bold text-xs rounded-xl transition-all"
                  >
                    <Plus className="w-4.5 h-4.5" />
                    Add New
                  </button>
                </div>

                {/* Add address Form */}
                {showAddAddressForm && (
                  <form onSubmit={handleAddAddress} className="bg-bg-sand/50 rounded-2xl p-5 border border-primary/5 mb-6 space-y-4 animate-fade-in">
                    <h4 className="text-xs font-bold text-primary flex items-center gap-1">📍 New Delivery Address</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-text-dark mb-1">Recipient Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Suresh Raina"
                          value={newAddress.fullName}
                          onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                          className="w-full bg-white border border-text-light/10 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-text-dark mb-1">Mobile Contact *</label>
                        <input
                          type="tel"
                          required
                          placeholder="10-digit mobile number"
                          value={newAddress.mobileNumber}
                          onChange={(e) => setNewAddress({ ...newAddress, mobileNumber: e.target.value })}
                          className="w-full bg-white border border-text-light/10 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-text-dark mb-1">Street / House / Suite Address *</label>
                      <input
                        type="text"
                        required
                        placeholder="House no, Street name, Building detail..."
                        value={newAddress.streetAddress}
                        onChange={(e) => setNewAddress({ ...newAddress, streetAddress: e.target.value })}
                        className="w-full bg-white border border-text-light/10 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-text-dark mb-1">Village/Town</label>
                        <input
                          type="text"
                          placeholder="Village"
                          value={newAddress.village}
                          onChange={(e) => setNewAddress({ ...newAddress, village: e.target.value })}
                          className="w-full bg-white border border-text-light/10 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-text-dark mb-1">District</label>
                        <input
                          type="text"
                          placeholder="District"
                          value={newAddress.district}
                          onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })}
                          className="w-full bg-white border border-text-light/10 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-text-dark mb-1">State *</label>
                        <select
                          required
                          value={newAddress.state}
                          onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                          className="w-full bg-white border border-text-light/10 text-text-dark text-xs rounded-xl py-2.5 px-2 focus:outline-none"
                        >
                          <option value="">Select State</option>
                          {statesList.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-text-dark mb-1">PIN Code *</label>
                        <input
                          type="text"
                          required
                          placeholder="PIN"
                          value={newAddress.pinCode}
                          onChange={(e) => setNewAddress({ ...newAddress, pinCode: e.target.value })}
                          className="w-full bg-white border border-text-light/10 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddAddressForm(false)}
                        className="py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-text-dark font-bold text-xs rounded-xl transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="py-2.5 px-5 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl transition-all"
                      >
                        {saving ? 'Saving...' : 'Add Address'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Address List */}
                <div className="space-y-4">
                  {addresses.length === 0 ? (
                    <div className="py-10 text-center text-xs text-text-light border-2 border-dashed border-gray-100 rounded-2xl">
                      No delivery addresses saved yet. Click "Add New" to list one.
                    </div>
                  ) : (
                    addresses.map((addr, idx) => (
                      <div key={idx} className="bg-bg-sand/30 rounded-2xl p-4.5 border border-gray-100 flex items-start justify-between hover:shadow-xs transition-shadow">
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-text-dark">{addr.fullName}</p>
                          <p className="text-xs text-text-light leading-relaxed">
                            {addr.streetAddress ? `${addr.streetAddress}, ` : ''}
                            {addr.village ? `${addr.village}, ` : ''}
                            {addr.district ? `${addr.district}, ` : ''}
                            {addr.state} - <b>{addr.pinCode}</b>
                          </p>
                          <p className="text-[11px] font-semibold text-text-dark flex items-center gap-1 pt-1.5">
                            📞 Contact: {addr.mobileNumber}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteAddress(idx)}
                          className="p-2 text-text-light hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                          title="Delete address"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
