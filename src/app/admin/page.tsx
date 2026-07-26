'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { 
  Users, 
  ShieldCheck, 
  DollarSign, 
  Package, 
  AlertTriangle, 
  FileText, 
  Check, 
  X,
  ShieldAlert,
  ArrowRight,
  ClipboardList
} from 'lucide-react';

export default function AdminPage() {
  const { user, loading, triggerToast } = useApp();
  const router = useRouter();

  // Admin Data states
  const [adminData, setAdminData] = useState<any>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'verifications' | 'users' | 'complaints'>('verifications');

  // Mock complaints list
  const [complaints, setComplaints] = useState([
    { id: 'comp_1', orderId: 'ord_101', title: 'Package box damaged', reporter: 'Suresh Raina', desc: 'The tomatoes box was crushed at arrival. Fruits are fresh but packaging is ruined.', status: 'Pending' },
    { id: 'comp_2', orderId: 'ord_102', title: 'Delayed response from farmer', reporter: 'Priya Sharma', desc: 'It has been 2 days and the apple order status is still pending. Farmer Sunita is not replying.', status: 'Pending' }
  ]);

  // Auth redirect check
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/auth/login?redirect=/admin');
      } else if (user.role !== 'admin') {
        router.push(user.role === 'producer' ? '/producer-dashboard' : '/buyer-dashboard');
      }
    }
  }, [user, loading]);

  const fetchAdminStats = async () => {
    if (!user) return;
    setDataLoading(true);
    try {
      const res = await fetch('/api/admin');
      const data = await res.json();
      if (res.ok) {
        setAdminData(data);
      }
    } catch (e) {
      console.error(e);
      triggerToast('Error loading administrative records.', 'error');
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchAdminStats();
    }
  }, [user]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-bg-sand flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-3 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  const handleFarmerVerification = async (producerId: string, status: 'Verified' | 'Rejected') => {
    try {
      const res = await fetch('/api/admin', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ producerId, status })
      });
      const data = await res.json();
      if (res.ok) {
        triggerToast(`Farmer registration status updated to: ${status}`, 'success');
        fetchAdminStats(); // reload stats
      } else {
        triggerToast(data.error || 'Failed to update farmer status', 'error');
      }
    } catch (error) {
      triggerToast('Error communicating with server', 'error');
    }
  };

  const handleResolveComplaint = (id: string) => {
    setComplaints(prev => 
      prev.map(c => c.id === id ? { ...c, status: 'Resolved' } : c)
    );
    triggerToast('Complaint marked as resolved.', 'success');
  };

  const stats = adminData?.stats || {
    totalUsers: 0,
    totalProducers: 0,
    totalBuyers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0
  };

  const pendingProducers = adminData?.pendingProducers || [];
  const allProducers = adminData?.allProducers || [];

  return (
    <>
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-text-dark flex items-center gap-1.5">
            🔑 Admin Central Console
          </h1>
          <p className="text-xs text-text-light mt-1">
            System stats, farmer ID verifications, and marketplace dispute panels.
          </p>
        </div>

        {/* Global Statistics Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0">
              <DollarSign className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Total Sales</span>
              <span className="text-base font-black text-primary">₹{stats.totalRevenue}</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center flex-shrink-0">
              <Users className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Total Accounts</span>
              <span className="text-base font-black text-text-dark">{stats.totalUsers}</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center flex-shrink-0">
              <ClipboardList className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Farmers Listed</span>
              <span className="text-base font-black text-text-dark">{stats.totalProducers}</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center flex-shrink-0">
              <Package className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Crops Listed</span>
              <span className="text-base font-black text-text-dark">{stats.totalProducts}</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-700 flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Complaints</span>
              <span className="text-base font-black text-text-dark">
                {complaints.filter(c => c.status === 'Pending').length}
              </span>
            </div>
          </div>
        </section>

        {/* Tab selector */}
        <div className="flex border-b border-gray-200 mb-8 space-x-6 text-sm font-bold">
          <button
            onClick={() => setActiveTab('verifications')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'verifications' 
                ? 'border-primary text-primary font-black' 
                : 'border-transparent text-text-light hover:text-text-dark'
            }`}
          >
            🛡️ Farmer Verifications ({pendingProducers.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'users' 
                ? 'border-primary text-primary font-black' 
                : 'border-transparent text-text-light hover:text-text-dark'
            }`}
          >
            📋 Farmer Directory ({allProducers.length})
          </button>
          <button
            onClick={() => setActiveTab('complaints')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'complaints' 
                ? 'border-primary text-primary font-black' 
                : 'border-transparent text-text-light hover:text-text-dark'
            }`}
          >
            ⚠️ Complaints Dispute ({complaints.filter(c => c.status === 'Pending').length})
          </button>
        </div>

        {/* TAB CONTENTS */}
        {dataLoading ? (
          <div className="py-12 text-center">
            <div className="w-8 h-8 rounded-full border-3 border-primary/30 border-t-primary animate-spin mx-auto" />
          </div>
        ) : (
          <>
            {/* FARMER VERIFICATION TAB */}
            {activeTab === 'verifications' && (
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm text-left space-y-6">
                <h3 className="text-sm font-extrabold text-text-dark border-b border-gray-50 pb-3 flex items-center gap-1.5">
                  <ShieldCheck className="w-5 h-5 text-primary" /> Pending Farmer Verification Requests
                </h3>

                {pendingProducers.length === 0 ? (
                  <div className="py-12 text-center text-xs text-text-light">
                    No pending farmer profiles to verify right now.
                  </div>
                ) : (
                  <div className="space-y-6">
                    {pendingProducers.map((farmer: any) => (
                      <div 
                        key={farmer.userId}
                        className="bg-bg-sand/35 rounded-2xl p-5 border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-5"
                      >
                        <div className="flex items-start gap-4">
                          <img 
                            src={farmer.profilePicture} 
                            alt={farmer.fullName}
                            className="w-12 h-12 rounded-full object-cover border border-gray-100 flex-shrink-0"
                          />
                          <div className="text-xs space-y-1">
                            <h4 className="font-extrabold text-sm text-text-dark">{farmer.fullName}</h4>
                            <p className="text-text-light">Email: {farmer.email} <span className="mx-1">•</span> Phone: {farmer.mobileNumber}</p>
                            <p className="text-text-dark font-semibold">📍 Location: {farmer.village}, {farmer.district}, {farmer.state} - {farmer.pinCode}</p>
                            <div className="pt-2 grid grid-cols-2 gap-4 text-[10px] text-text-light font-medium bg-white p-2.5 rounded-lg border border-gray-50">
                              <p>Govt Farmer ID: <span className="text-text-dark font-bold">{farmer.farmerId}</span></p>
                              <p>Aadhaar Number: <span className="text-text-dark font-bold">{farmer.aadhaarNumber}</span></p>
                              <p className="col-span-2">Farming Experience: <span className="text-text-dark font-bold">{farmer.farmingExperience} Years</span></p>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 w-full md:w-auto">
                          <button
                            onClick={() => handleFarmerVerification(farmer.userId, 'Verified')}
                            className="flex-grow md:flex-grow-0 flex items-center justify-center gap-1 py-2 px-4 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                          >
                            <Check className="w-4 h-4" /> Approve
                          </button>
                          <button
                            onClick={() => handleFarmerVerification(farmer.userId, 'Rejected')}
                            className="flex-grow md:flex-grow-0 flex items-center justify-center gap-1 py-2 px-4 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs rounded-xl transition-all"
                          >
                            <X className="w-4 h-4" /> Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* FARMER DIRECTORY TAB */}
            {activeTab === 'users' && (
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm text-left">
                <h3 className="text-sm font-extrabold text-text-dark border-b border-gray-50 pb-3 mb-6 flex items-center gap-1.5">
                  <Users className="w-5 h-5 text-primary" /> Active Farmers Directory
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-gray-100 text-text-light font-extrabold uppercase">
                        <th className="py-3 px-2">Farmer Name</th>
                        <th className="py-3 px-2">Govt ID Reference</th>
                        <th className="py-3 px-2">State Location</th>
                        <th className="py-3 px-2">Experience</th>
                        <th className="py-3 px-2">Rating Score</th>
                        <th className="py-3 px-2 text-right">Verification Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {allProducers.map((p: any) => (
                        <tr key={p.userId} className="hover:bg-gray-50 transition-colors">
                          <td className="py-3.5 px-2 font-bold text-text-dark flex items-center gap-2">
                            <img src={p.profilePicture} alt="" className="w-6 h-6 rounded-full object-cover" />
                            {p.fullName}
                          </td>
                          <td className="py-3.5 px-2 text-text-light font-medium">{p.farmerId}</td>
                          <td className="py-3.5 px-2 text-text-dark">{p.state}</td>
                          <td className="py-3.5 px-2 text-text-light">{p.farmingExperience} Years</td>
                          <td className="py-3.5 px-2 font-bold text-amber-600">⭐ {p.ratings} ({p.reviewsCount})</td>
                          <td className="py-3.5 px-2 text-right">
                            <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                              p.verificationStatus === 'Verified' ? 'bg-emerald-50 text-emerald-700' :
                              p.verificationStatus === 'Rejected' ? 'bg-red-50 text-red-700' :
                              'bg-amber-50 text-amber-700 animate-pulse'
                            }`}>
                              {p.verificationStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* COMPLAINTS TAB */}
            {activeTab === 'complaints' && (
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm text-left space-y-6">
                <h3 className="text-sm font-extrabold text-text-dark border-b border-gray-50 pb-3 flex items-center gap-1.5">
                  <AlertTriangle className="w-5 h-5 text-primary" /> Dispute Resolution Tickets
                </h3>

                <div className="space-y-4">
                  {complaints.map((c) => (
                    <div 
                      key={c.id}
                      className="bg-bg-sand/35 rounded-2xl p-5 border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                    >
                      <div className="text-xs space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-sm text-text-dark">{c.title}</span>
                          <span className="text-[10px] text-text-light font-bold">Ref: {c.orderId}</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            c.status === 'Pending' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
                          }`}>
                            {c.status}
                          </span>
                        </div>
                        <p className="text-text-light">Reporter: <b>{c.reporter}</b></p>
                        <p className="text-text-light mt-2 max-w-xl font-medium leading-relaxed">
                          "{c.desc}"
                        </p>
                      </div>

                      {c.status === 'Pending' && (
                        <button
                          onClick={() => handleResolveComplaint(c.id)}
                          className="w-full md:w-auto flex items-center justify-center gap-1.5 py-2.5 px-4 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl shadow-xs transition-all"
                        >
                          Mark Resolved
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

      </main>
      
      <Footer />
    </>
  );
}
