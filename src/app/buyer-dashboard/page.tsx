'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { 
  ShoppingBag, 
  Heart, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  Truck, 
  XCircle, 
  FileSpreadsheet, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';

function BuyerDashboardContent() {
  const { user, wishlist, loading, triggerToast } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Tab state
  const [activeTab, setActiveTab] = useState<'orders' | 'history' | 'wishlist'>('orders');
  const [orders, setOrders] = useState<any[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // Sync tab from URL if present (e.g. ?tab=wishlist)
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'wishlist') setActiveTab('wishlist');
    else if (tabParam === 'history') setActiveTab('history');
  }, [searchParams]);

  // Auth redirect check
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/auth/login?redirect=/buyer-dashboard');
      } else if (user.role !== 'consumer') {
        router.push(user.role === 'admin' ? '/admin' : '/producer-dashboard');
      }
    }
  }, [user, loading]);

  const fetchOrders = async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (data.orders) {
        setOrders(data.orders);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setOrdersLoading(false);
    }
  };

  const fetchWishlistProducts = async () => {
    if (wishlist.length === 0) {
      setWishlistProducts([]);
      return;
    }
    try {
      // Fetch products and filter local
      const res = await fetch('/api/products?limit=100');
      const data = await res.json();
      if (data.products) {
        const filtered = data.products.filter((p: any) => wishlist.includes(p.id));
        setWishlistProducts(filtered);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (user && user.role === 'consumer') {
      fetchOrders();
    }
  }, [user]);

  useEffect(() => {
    if (user && user.role === 'consumer') {
      fetchWishlistProducts();
    }
  }, [wishlist, user]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-bg-sand flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-3 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: 'Cancelled' })
      });
      const data = await res.json();
      if (res.ok) {
        triggerToast(`Order ${orderId} cancelled.`, 'info');
        fetchOrders();
      } else {
        triggerToast(data.error || 'Failed to cancel order', 'error');
      }
    } catch (e) {
      triggerToast('Error cancelling order', 'error');
    }
  };

  // Group orders
  const activeOrders = orders.filter(o => o.orderStatus !== 'Delivered' && o.orderStatus !== 'Cancelled');
  const pastOrders = orders.filter(o => o.orderStatus === 'Delivered' || o.orderStatus === 'Cancelled');

  const getStatusStep = (status: string) => {
    switch (status) {
      case 'Pending': return 1;
      case 'Accepted': return 2;
      case 'Shipped': return 3;
      case 'Delivered': return 4;
      default: return 0; // Cancelled
    }
  };

  return (
    <>
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-text-dark">👋 Buyer Dashboard</h1>
            <p className="text-xs text-text-light mt-1">
              Welcome back, <b>{user.name}</b>. Track your active direct farm shipments.
            </p>
          </div>
          <button
            onClick={() => router.push('/profile')}
            className="flex items-center gap-1 py-2.5 px-4 bg-white border border-gray-100 hover:bg-gray-50 text-text-dark font-bold text-xs rounded-xl shadow-xs transition-all"
          >
            <MapPin className="w-4 h-4 text-text-light" />
            Manage Shipping Addresses
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 mb-8 space-x-6 text-sm font-bold">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'orders' 
                ? 'border-primary text-primary font-black' 
                : 'border-transparent text-text-light hover:text-text-dark'
            }`}
          >
            📦 Active Shipments ({activeOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'history' 
                ? 'border-primary text-primary font-black' 
                : 'border-transparent text-text-light hover:text-text-dark'
            }`}
          >
            📜 Purchase History ({pastOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('wishlist')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'wishlist' 
                ? 'border-primary text-primary font-black' 
                : 'border-transparent text-text-light hover:text-text-dark'
            }`}
          >
            ❤️ Wishlist ({wishlist.length})
          </button>
        </div>

        {/* Tab contents */}
        {ordersLoading && activeTab !== 'wishlist' ? (
          <div className="py-12 text-center">
            <div className="w-8 h-8 rounded-full border-3 border-primary/30 border-t-primary animate-spin mx-auto" />
          </div>
        ) : (
          <>
            {/* ACTIVE ORDERS */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                {activeOrders.length === 0 ? (
                  <div className="py-16 text-center bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center">
                    <span className="text-4xl mb-4">🚜</span>
                    <h3 className="font-extrabold text-base text-text-dark">No active orders</h3>
                    <p className="text-xs text-text-light mt-1.5 max-w-sm px-4">
                      You do not have any pending shipments right now. Go to products and support our farmers!
                    </p>
                    <Link
                      href="/products"
                      className="mt-6 inline-flex items-center gap-1 py-2.5 px-5 bg-primary text-white font-bold text-xs rounded-xl shadow-md"
                    >
                      Shop Fresh Produce <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  activeOrders.map((order) => {
                    const currentStep = getStatusStep(order.orderStatus);
                    return (
                      <div 
                        key={order.id}
                        className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-6 text-left"
                      >
                        {/* Order info header */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-50 pb-4">
                          <div>
                            <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Order Placement</span>
                            <h3 className="font-extrabold text-sm text-text-dark">
                              ID: {order.id} <span className="text-gray-300 font-normal mx-1.5">|</span> ₹{order.total}
                            </h3>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className="inline-block px-3 py-1 text-[10px] font-bold rounded-full bg-primary-light text-primary uppercase">
                              Status: {order.orderStatus}
                            </span>
                            {order.orderStatus === 'Pending' && (
                              <button
                                onClick={() => handleCancelOrder(order.id)}
                                className="text-[10px] font-bold text-red-600 hover:text-red-500 border border-red-200 hover:bg-red-50 px-3 py-1 rounded-xl transition-all"
                              >
                                Cancel Order
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Order Timeline Progress Graph */}
                        <div className="py-4">
                          <p className="text-[10px] text-text-light uppercase tracking-wider font-bold mb-4">Shipment Progress</p>
                          <div className="relative">
                            
                            {/* Horizontal Line background */}
                            <div className="absolute top-4 left-4 right-4 h-1 bg-gray-100 -z-10 rounded" />
                            <div 
                              className="absolute top-4 left-4 h-1 bg-primary -z-10 rounded transition-all duration-500" 
                              style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                            />

                            <div className="grid grid-cols-4 text-center">
                              
                              {/* Step 1: Pending */}
                              <div className="flex flex-col items-center">
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center border-3 transition-all ${
                                  currentStep >= 1 ? 'bg-primary border-primary text-white' : 'bg-white border-gray-200 text-text-light'
                                }`}>
                                  <Clock className="w-4 h-4" />
                                </div>
                                <span className={`text-[10px] font-bold mt-2 ${currentStep >= 1 ? 'text-primary' : 'text-text-light'}`}>
                                  Pending
                                </span>
                              </div>

                              {/* Step 2: Accepted */}
                              <div className="flex flex-col items-center">
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center border-3 transition-all ${
                                  currentStep >= 2 ? 'bg-primary border-primary text-white' : 'bg-white border-gray-200 text-text-light'
                                }`}>
                                  <CheckCircle2 className="w-4 h-4" />
                                </div>
                                <span className={`text-[10px] font-bold mt-2 ${currentStep >= 2 ? 'text-primary' : 'text-text-light'}`}>
                                  Accepted
                                </span>
                              </div>

                              {/* Step 3: Shipped */}
                              <div className="flex flex-col items-center">
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center border-3 transition-all ${
                                  currentStep >= 3 ? 'bg-primary border-primary text-white' : 'bg-white border-gray-200 text-text-light'
                                }`}>
                                  <Truck className="w-4 h-4" />
                                </div>
                                <span className={`text-[10px] font-bold mt-2 ${currentStep >= 3 ? 'text-primary' : 'text-text-light'}`}>
                                  Shipped
                                </span>
                              </div>

                              {/* Step 4: Delivered */}
                              <div className="flex flex-col items-center">
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center border-3 transition-all ${
                                  currentStep >= 4 ? 'bg-primary border-primary text-white' : 'bg-white border-gray-200 text-text-light'
                                }`}>
                                  <CheckCircle2 className="w-4 h-4" />
                                </div>
                                <span className={`text-[10px] font-bold mt-2 ${currentStep >= 4 ? 'text-primary' : 'text-text-light'}`}>
                                  Delivered
                                </span>
                              </div>

                            </div>
                          </div>
                        </div>

                        {/* Items list in order */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-50">
                          
                          {/* Left: Products list */}
                          <div className="space-y-3">
                            <p className="text-[10px] text-text-light uppercase tracking-wider font-bold">Crops Ordered</p>
                            {order.items.map((item: any, idx: number) => (
                              <div key={idx} className="flex items-center gap-3">
                                <img 
                                  src={item.productImage} 
                                  alt={item.productName}
                                  className="w-10 h-10 rounded-lg object-cover border border-gray-100 flex-shrink-0"
                                />
                                <div className="text-xs">
                                  <p className="font-bold text-text-dark">{item.productName}</p>
                                  <p className="text-[10px] text-text-light">
                                    Qty: {item.quantity} {item.unit} @ ₹{item.price}/{item.unit}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Right: Shipping Address details */}
                          <div className="text-xs space-y-1.5 md:border-l md:border-gray-50 md:pl-6">
                            <p className="text-[10px] text-text-light uppercase tracking-wider font-bold">Shipping Address</p>
                            <p className="font-bold text-text-dark">{order.shippingAddress.fullName}</p>
                            <p className="text-text-light leading-relaxed">
                              {order.shippingAddress.streetAddress ? `${order.shippingAddress.streetAddress}, ` : ''}
                              {order.shippingAddress.village ? `${order.shippingAddress.village}, ` : ''}
                              {order.shippingAddress.district ? `${order.shippingAddress.district}, ` : ''}
                              {order.shippingAddress.state} - <b>{order.shippingAddress.pinCode}</b>
                            </p>
                            <p className="text-text-dark font-semibold">📞 Mobile: {order.shippingAddress.mobileNumber}</p>
                            <div className="pt-2">
                              <span className="px-2 py-0.5 rounded bg-gray-100 text-[10px] font-bold text-text-dark">
                                Payment: {order.paymentMethod} ({order.paymentStatus})
                              </span>
                            </div>
                          </div>

                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* PURCHASE HISTORY */}
            {activeTab === 'history' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm text-left">
                <h3 className="text-sm font-extrabold text-text-dark border-b border-gray-50 pb-3 mb-6 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-5 h-5 text-primary" /> Past Transaction Logs
                </h3>

                {pastOrders.length === 0 ? (
                  <div className="py-12 text-center text-xs text-text-light">
                    No transaction records in your history yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-gray-100 text-text-light font-extrabold uppercase">
                          <th className="py-3 px-2">Order ID</th>
                          <th className="py-3 px-2">Date</th>
                          <th className="py-3 px-2">Items</th>
                          <th className="py-3 px-2">Amount Paid</th>
                          <th className="py-3 px-2">Payment Mode</th>
                          <th className="py-3 px-2 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {pastOrders.map((o) => (
                          <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                            <td className="py-4 px-2 font-bold text-text-dark">{o.id}</td>
                            <td className="py-4 px-2 text-text-light">
                              {new Date(o.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-4 px-2 text-text-dark max-w-xs truncate">
                              {o.items.map((i: any) => `${i.quantity}x ${i.productName}`).join(', ')}
                            </td>
                            <td className="py-4 px-2 font-bold text-primary">₹{o.total}</td>
                            <td className="py-4 px-2 uppercase text-text-light font-semibold">{o.paymentMethod}</td>
                            <td className="py-4 px-2 text-right">
                              <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                                o.orderStatus === 'Delivered' 
                                  ? 'bg-emerald-50 text-emerald-700' 
                                  : 'bg-red-50 text-red-700'
                              }`}>
                                {o.orderStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* WISHLIST */}
            {activeTab === 'wishlist' && (
              <div>
                {wishlistProducts.length === 0 ? (
                  <div className="py-16 text-center bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center">
                    <span className="text-4xl mb-4">❤️</span>
                    <h3 className="font-extrabold text-base text-text-dark">Your wishlist is empty</h3>
                    <p className="text-xs text-text-light mt-1 max-w-sm px-4">
                      Like some products while browsing to keep them stored here for quick purchase.
                    </p>
                    <Link
                      href="/products"
                      className="mt-6 inline-flex items-center gap-1 py-2.5 px-5 bg-primary text-white font-bold text-xs rounded-xl shadow-md"
                    >
                      Browse Produce <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {wishlistProducts.map(p => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

      </main>
      
      <Footer />
    </>
  );
}

export default function BuyerDashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-bg-sand flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-3 border-primary/30 border-t-primary animate-spin" />
      </div>
    }>
      <BuyerDashboardContent />
    </Suspense>
  );
}
