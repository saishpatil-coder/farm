'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { 
  Package, 
  TrendingUp, 
  DollarSign, 
  Layers, 
  Plus, 
  Edit, 
  Trash2, 
  Check, 
  X, 
  MessageSquare,
  Sprout,
  Calendar,
  Sparkles,
  BarChart3,
  ListTodo,
  ShoppingBag,
  Truck,
  Star
} from 'lucide-react';

export default function ProducerDashboardPage() {
  const { user, profile, loading, triggerToast } = useApp();
  const router = useRouter();

  // Navigation redirect check
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/auth/login?redirect=/producer-dashboard');
      } else if (user.role !== 'producer') {
        router.push(user.role === 'admin' ? '/admin' : '/buyer-dashboard');
      }
    }
  }, [user, loading]);

  // States
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'orders' | 'reviews'>('analytics');
  const [myProducts, setMyProducts] = useState<any[]>([]);
  const [incomingOrders, setIncomingOrders] = useState<any[]>([]);
  const [farmerReviews, setFarmerReviews] = useState<any[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Add/Edit Product form state
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [formInputs, setFormInputs] = useState({
    name: '',
    category: 'Vegetables',
    subcategory: '',
    description: '',
    quantityAvailable: '',
    price: '',
    unit: 'Kg',
    harvestDate: '',
    isOrganic: true,
    deliveryAvailable: true,
    freshness: 'Freshly Harvested',
    imageUrl: ''
  });
  const [formSubmitting, setFormSubmitting] = useState(false);

  const categories = ['Vegetables', 'Fruits', 'Grains', 'Pulses', 'Dairy', 'Spices', 'Flowers', 'Seeds', 'Fertilizers', 'Organic Products'];
  const units = ['Kg', 'Quintal', 'Ton', 'Litre', 'Piece', 'Dozen'];
  const freshnessOptions = ['Freshly Harvested', '1-2 Days Old', '3-5 Days Old'];

  const fetchData = async () => {
    if (!user) return;
    setDataLoading(true);
    try {
      // 1. Fetch my products
      const prodRes = await fetch(`/api/products?producerId=${user.id}`);
      const prodData = await prodRes.json();
      if (prodData.products) setMyProducts(prodData.products);

      // 2. Fetch incoming orders
      const orderRes = await fetch('/api/orders');
      const orderData = await orderRes.json();
      if (orderData.orders) setIncomingOrders(orderData.orders);

      // 3. Fetch reviews (Gather reviews matching my products)
      if (prodData.products?.length > 0) {
        const reviewRes = await fetch('/api/products?limit=100'); // get all reviews by fetching products
        const myProdIds = prodData.products.map((p: any) => p.id);
        
        // We will fetch reviews directly by polling each product or calling api if we had reviews endpoint
        // Let's call /api/reviews or mock fetch of reviews matching my products.
        // Actually, since reviews are inside db, let's fetch reviews matching myProdIds
        // Let's write a simple loop or gather from product detail. For local simplicity, we can query reviews by fetching the products one-by-one or listing reviews.
        // Since we created /api/products/[id] which returns reviews, we can load them or let's mock load them from initial seed since they are loaded.
        // Let's query my products' details.
        const allReviews: any[] = [];
        for (const pid of myProdIds.slice(0, 5)) {
          const detailRes = await fetch(`/api/products/${pid}`);
          const detailData = await detailRes.json();
          if (detailData.reviews) {
            allReviews.push(...detailData.reviews);
          }
        }
        setFarmerReviews(allReviews);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'producer') {
      fetchData();
    }
  }, [user]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-bg-sand flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-3 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  // Analytics tallies
  const totalProducts = myProducts.length;
  
  // Calculate total earnings from items belonging to this farmer in non-cancelled paid orders
  let totalRevenue = 0;
  let ordersReceivedCount = 0;
  
  incomingOrders.forEach(order => {
    if (order.orderStatus !== 'Cancelled') {
      const myItems = order.items.filter((item: any) => item.producerId === user.id);
      if (myItems.length > 0) {
        ordersReceivedCount++;
        const itemSum = myItems.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
        totalRevenue += itemSum;
      }
    }
  });

  const totalInventory = myProducts.reduce((sum, p) => sum + p.quantityAvailable, 0);

  // Handle Product Form
  const handleOpenAddForm = () => {
    setEditingProduct(null);
    setFormInputs({
      name: '',
      category: 'Vegetables',
      subcategory: '',
      description: '',
      quantityAvailable: '',
      price: '',
      unit: 'Kg',
      harvestDate: new Date().toISOString().split('T')[0],
      isOrganic: true,
      deliveryAvailable: true,
      freshness: 'Freshly Harvested',
      imageUrl: ''
    });
    setShowForm(true);
  };

  const handleOpenEditForm = (prod: any) => {
    setEditingProduct(prod);
    setFormInputs({
      name: prod.name,
      category: prod.category,
      subcategory: prod.subcategory || '',
      description: prod.description || '',
      quantityAvailable: String(prod.quantityAvailable),
      price: String(prod.price),
      unit: prod.unit,
      harvestDate: prod.harvestDate,
      isOrganic: prod.isOrganic,
      deliveryAvailable: prod.deliveryAvailable,
      freshness: prod.freshness,
      imageUrl: prod.images[0] || ''
    });
    setShowForm(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);

    const payload = {
      name: formInputs.name,
      category: formInputs.category,
      subcategory: formInputs.subcategory || formInputs.category,
      description: formInputs.description,
      quantityAvailable: Number(formInputs.quantityAvailable),
      price: Number(formInputs.price),
      unit: formInputs.unit,
      harvestDate: formInputs.harvestDate,
      isOrganic: formInputs.isOrganic,
      deliveryAvailable: formInputs.deliveryAvailable,
      freshness: formInputs.freshness,
      images: formInputs.imageUrl ? [formInputs.imageUrl] : []
    };

    try {
      const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        triggerToast(
          editingProduct ? 'Produce listing updated!' : 'New produce listed successfully!',
          'success'
        );
        setShowForm(false);
        fetchData();
      } else {
        const json = await res.json();
        triggerToast(json.error || 'Failed to save product', 'error');
      }
    } catch (error) {
      triggerToast('Server communication error', 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this listing? This action is permanent.')) return;
    
    try {
      const res = await fetch(`/api/products/${productId}`, { method: 'DELETE' });
      if (res.ok) {
        triggerToast('Produce listing deleted.', 'info');
        fetchData();
      } else {
        triggerToast('Failed to delete listing', 'error');
      }
    } catch (e) {
      triggerToast('Error deleting listing', 'error');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status })
      });
      if (res.ok) {
        triggerToast(`Order status updated to "${status}"`, 'success');
        fetchData();
      } else {
        const json = await res.json();
        triggerToast(json.error || 'Failed to update order status', 'error');
      }
    } catch (e) {
      triggerToast('Error updating order', 'error');
    }
  };

  return (
    <>
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-text-dark flex items-center gap-1.5">
              🧑‍🌾 Producer Dashboard
            </h1>
            <p className="text-xs text-text-light mt-1">
              Welcome back, farmer <b>{user.name}</b>. Monitor your farm products, logistics, and sales metrics.
            </p>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={handleOpenAddForm}
              className="flex items-center gap-1.5 py-2.5 px-4 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              <Plus className="w-4.5 h-4.5" /> List New Crop
            </button>
            <button
              onClick={() => router.push('/profile')}
              className="py-2.5 px-4 bg-white border border-gray-100 hover:bg-gray-50 text-text-dark font-bold text-xs rounded-xl shadow-xs transition-all"
            >
              Edit Farm Profile
            </button>
          </div>
        </div>

        {/* Analytics Counters */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Total Sales</span>
              <span className="text-lg font-black text-primary">₹{totalRevenue}</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Orders Received</span>
              <span className="text-lg font-black text-text-dark">{ordersReceivedCount}</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Active Listings</span>
              <span className="text-lg font-black text-text-dark">{totalProducts}</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Total Stock (Units)</span>
              <span className="text-lg font-black text-text-dark">{totalInventory}</span>
            </div>
          </div>
        </section>

        {/* Tab Selection */}
        <div className="flex border-b border-gray-200 mb-8 space-x-6 text-sm font-bold">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'analytics' 
                ? 'border-primary text-primary font-black' 
                : 'border-transparent text-text-light hover:text-text-dark'
            }`}
          >
            📊 Sales Charts
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'products' 
                ? 'border-primary text-primary font-black' 
                : 'border-transparent text-text-light hover:text-text-dark'
            }`}
          >
            🌽 Manage Listings ({myProducts.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'orders' 
                ? 'border-primary text-primary font-black' 
                : 'border-transparent text-text-light hover:text-text-dark'
            }`}
          >
            📥 Incoming Orders ({incomingOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'reviews' 
                ? 'border-primary text-primary font-black' 
                : 'border-transparent text-text-light hover:text-text-dark'
            }`}
          >
            ⭐ Customer Reviews ({farmerReviews.length})
          </button>
        </div>

        {/* DATA CONTAINER */}
        {dataLoading ? (
          <div className="py-12 text-center">
            <div className="w-8 h-8 rounded-full border-3 border-primary/30 border-t-primary animate-spin mx-auto" />
          </div>
        ) : (
          <>
            {/* ANALYTICS CHARTS TAB */}
            {activeTab === 'analytics' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* SVG Revenue Line Graph */}
                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
                  <h3 className="text-sm font-extrabold text-text-dark flex items-center gap-1.5">
                    <TrendingUp className="w-5 h-5 text-primary" /> Monthly Revenue Trend (Simulated)
                  </h3>
                  <div className="w-full h-64 border border-gray-50 bg-bg-sand/35 rounded-2xl flex items-center justify-center p-4">
                    {/* SVG Line Graph */}
                    <svg viewBox="0 0 500 220" className="w-full h-full">
                      {/* Grid Lines */}
                      <line x1="40" y1="20" x2="480" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="40" y1="80" x2="480" y2="80" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="40" y1="140" x2="480" y2="140" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="40" y1="200" x2="480" y2="200" stroke="#cbd5e1" strokeWidth="1.5" />
                      
                      {/* Graph Line */}
                      <path
                        d="M 60,180 Q 140,160 220,130 T 380,60 T 460,30"
                        fill="none"
                        stroke="#1b4332"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                      
                      {/* Data Dots */}
                      <circle cx="60" cy="180" r="5" fill="#e5a93b" stroke="#1b4332" strokeWidth="2" />
                      <circle cx="220" cy="130" r="5" fill="#e5a93b" stroke="#1b4332" strokeWidth="2" />
                      <circle cx="380" cy="60" r="5" fill="#e5a93b" stroke="#1b4332" strokeWidth="2" />
                      <circle cx="460" cy="30" r="5" fill="#e5a93b" stroke="#1b4332" strokeWidth="2" />

                      {/* X Axis Labels */}
                      <text x="60" y="215" fill="#6b7c6b" fontSize="10" textAnchor="middle" fontWeight="bold">April</text>
                      <text x="220" y="215" fill="#6b7c6b" fontSize="10" textAnchor="middle" fontWeight="bold">May</text>
                      <text x="380" y="215" fill="#6b7c6b" fontSize="10" textAnchor="middle" fontWeight="bold">June</text>
                      <text x="460" y="215" fill="#6b7c6b" fontSize="10" textAnchor="middle" fontWeight="bold">July</text>
                      
                      {/* Y Axis Labels */}
                      <text x="30" y="200" fill="#6b7c6b" fontSize="9" textAnchor="end">₹0</text>
                      <text x="30" y="140" fill="#6b7c6b" fontSize="9" textAnchor="end">₹1k</text>
                      <text x="30" y="80" fill="#6b7c6b" fontSize="9" textAnchor="end">₹2.5k</text>
                      <text x="30" y="20" fill="#6b7c6b" fontSize="9" textAnchor="end">₹5k</text>
                    </svg>
                  </div>
                </div>

                {/* SVG Crop Performance Bar Chart */}
                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
                  <h3 className="text-sm font-extrabold text-text-dark flex items-center gap-1.5">
                    <BarChart3 className="w-5 h-5 text-primary" /> Product Performance (Sales Volume)
                  </h3>
                  <div className="w-full h-64 border border-gray-50 bg-bg-sand/35 rounded-2xl flex items-center justify-center p-4">
                    {/* SVG Bar Chart */}
                    <svg viewBox="0 0 500 220" className="w-full h-full">
                      {/* Grid Lines */}
                      <line x1="40" y1="20" x2="480" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="40" y1="110" x2="480" y2="110" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="40" y1="200" x2="480" y2="200" stroke="#cbd5e1" strokeWidth="1.5" />

                      {/* Bars */}
                      {/* Bar 1: Mangoes */}
                      <rect x="80" y="50" width="40" height="150" fill="url(#greenGradient)" rx="4" />
                      {/* Bar 2: Apples */}
                      <rect x="180" y="80" width="40" height="120" fill="url(#greenGradient)" rx="4" />
                      {/* Bar 3: Rice */}
                      <rect x="280" y="110" width="40" height="90" fill="url(#greenGradient)" rx="4" />
                      {/* Bar 4: Spices */}
                      <rect x="380" y="140" width="40" height="60" fill="url(#greenGradient)" rx="4" />

                      {/* Gradients */}
                      <defs>
                        <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#4c9a2a" />
                          <stop offset="100%" stopColor="#1b4332" />
                        </linearGradient>
                      </defs>

                      {/* X Labels */}
                      <text x="100" y="215" fill="#6b7c6b" fontSize="10" textAnchor="middle" fontWeight="bold">Mangoes</text>
                      <text x="200" y="215" fill="#6b7c6b" fontSize="10" textAnchor="middle" fontWeight="bold">Apples</text>
                      <text x="300" y="215" fill="#6b7c6b" fontSize="10" textAnchor="middle" fontWeight="bold">Basmati</text>
                      <text x="400" y="215" fill="#6b7c6b" fontSize="10" textAnchor="middle" fontWeight="bold">Spices</text>

                      {/* Y Labels */}
                      <text x="30" y="200" fill="#6b7c6b" fontSize="9" textAnchor="end">0</text>
                      <text x="30" y="110" fill="#6b7c6b" fontSize="9" textAnchor="end">50 units</text>
                      <text x="30" y="20" fill="#6b7c6b" fontSize="9" textAnchor="end">100+ units</text>
                    </svg>
                  </div>
                </div>

              </div>
            )}

            {/* PRODUCT CRUD LIST TAB */}
            {activeTab === 'products' && (
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                  <h3 className="text-sm font-extrabold text-text-dark flex items-center gap-1.5">
                    <ListTodo className="w-5 h-5 text-primary" /> Active Crop Listings
                  </h3>
                  <span className="text-[10px] text-text-light font-bold uppercase">Total Listed: {myProducts.length}</span>
                </div>

                {myProducts.length === 0 ? (
                  <div className="py-12 text-center text-xs text-text-light">
                    No farm produce listed yet. Click "List New Crop" above to start selling!
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myProducts.map(p => (
                      <div 
                        key={p.id}
                        className="bg-bg-sand/35 rounded-2xl p-4.5 border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <img 
                            src={p.images[0]} 
                            alt={p.name}
                            className="w-14 h-14 rounded-xl object-cover border border-gray-100 flex-shrink-0"
                          />
                          <div>
                            <h4 className="font-extrabold text-xs text-text-dark">{p.name}</h4>
                            <p className="text-[10px] text-text-light mt-0.5">
                              Price: <b>₹{p.price}</b> / {p.unit} <span className="mx-1">•</span> Category: {p.category}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                p.stockStatus === 'In Stock' 
                                  ? 'bg-emerald-50 text-emerald-700' 
                                  : p.stockStatus === 'Low Stock'
                                    ? 'bg-amber-50 text-amber-700 animate-pulse'
                                    : 'bg-red-50 text-red-700'
                              }`}>
                                {p.stockStatus} ({p.quantityAvailable} left)
                              </span>
                              {p.isOrganic && (
                                <span className="px-2 py-0.5 rounded badge-organic text-[9px] font-bold uppercase">
                                  Organic
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2.5 sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0">
                          <button
                            onClick={() => handleOpenEditForm(p)}
                            className="flex items-center gap-1.5 py-2 px-3.5 bg-gray-100 hover:bg-gray-200 text-text-dark font-bold text-xs rounded-xl transition-all"
                          >
                            <Edit className="w-3.5 h-3.5 text-text-light" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="flex items-center gap-1.5 py-2 px-3.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs rounded-xl transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* INCOMING ORDERS TAB */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                {incomingOrders.length === 0 ? (
                  <div className="py-16 text-center bg-white rounded-3xl border border-gray-100 shadow-sm">
                    <span className="text-4xl block mb-3">📦</span>
                    <h3 className="font-extrabold text-base text-text-dark">No orders received</h3>
                    <p className="text-xs text-text-light mt-1">
                      You haven't received any orders for your farm crops yet. Make sure your prices are competitive!
                    </p>
                  </div>
                ) : (
                  incomingOrders.map(order => {
                    const myItems = order.items.filter((item: any) => item.producerId === user.id);
                    const mySubtotal = myItems.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
                    
                    return (
                      <div 
                        key={order.id}
                        className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-5"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-50 pb-3">
                          <div>
                            <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">New Order</span>
                            <h4 className="font-extrabold text-sm text-text-dark">
                              Order ID: {order.id} <span className="text-gray-300 font-normal mx-1">|</span> Your Earnings: ₹{mySubtotal}
                            </h4>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              order.orderStatus === 'Pending' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                              order.orderStatus === 'Accepted' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                              order.orderStatus === 'Shipped' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                              order.orderStatus === 'Delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                              'bg-red-50 text-red-700 border border-red-100'
                            }`}>
                              Status: {order.orderStatus}
                            </span>
                            
                            {/* Status Modifier Actions */}
                            {order.orderStatus === 'Pending' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(order.id, 'Accepted')}
                                className="flex items-center gap-1 py-1 px-3 bg-primary text-white font-bold text-[10px] rounded-xl hover:bg-primary-hover shadow-sm transition-all"
                              >
                                <Check className="w-3.5 h-3.5" /> Accept Order
                              </button>
                            )}
                            {order.orderStatus === 'Accepted' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(order.id, 'Shipped')}
                                className="flex items-center gap-1 py-1 px-3 bg-primary text-white font-bold text-[10px] rounded-xl hover:bg-primary-hover shadow-sm transition-all"
                              >
                                <Truck className="w-3.5 h-3.5" /> Ship Order
                              </button>
                            )}
                            {order.orderStatus === 'Shipped' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(order.id, 'Delivered')}
                                className="flex items-center gap-1 py-1 px-3 bg-emerald-600 text-white font-bold text-[10px] rounded-xl hover:bg-emerald-700 shadow-sm transition-all"
                              >
                                <Check className="w-3.5 h-3.5" /> Mark Delivered
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Order info details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                          {/* Items listing */}
                          <div className="space-y-3">
                            <p className="text-[10px] text-text-light uppercase tracking-wider font-bold">Your Crops Ordered</p>
                            {myItems.map((item: any, idx: number) => (
                              <div key={idx} className="flex items-center gap-3">
                                <img 
                                  src={item.productImage} 
                                  alt={item.productName}
                                  className="w-10 h-10 rounded-lg object-cover border border-gray-100 flex-shrink-0"
                                />
                                <div>
                                  <p className="font-bold text-text-dark">{item.productName}</p>
                                  <p className="text-[10px] text-text-light">
                                    Quantity: <b>{item.quantity} {item.unit}</b> @ ₹{item.price}/{item.unit}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Shipping address info */}
                          <div className="space-y-1.5 md:border-l md:border-gray-50 md:pl-6">
                            <p className="text-[10px] text-text-light uppercase tracking-wider font-bold">Shipment Destination</p>
                            <p className="font-bold text-text-dark">{order.shippingAddress.fullName}</p>
                            <p className="text-text-light leading-relaxed">
                              {order.shippingAddress.streetAddress ? `${order.shippingAddress.streetAddress}, ` : ''}
                              {order.shippingAddress.village ? `${order.shippingAddress.village}, ` : ''}
                              {order.shippingAddress.district ? `${order.shippingAddress.district}, ` : ''}
                              {order.shippingAddress.state} - <b>{order.shippingAddress.pinCode}</b>
                            </p>
                            <p className="text-text-dark font-semibold">📞 Customer Mobile: {order.shippingAddress.mobileNumber}</p>
                            <p className="text-[10px] text-text-light pt-1">
                              Payment: <b>{order.paymentMethod}</b> ({order.paymentStatus})
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* CUSTOMER REVIEWS TAB */}
            {activeTab === 'reviews' && (
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
                <h3 className="text-sm font-extrabold text-text-dark border-b border-gray-50 pb-3 flex items-center gap-1.5">
                  <MessageSquare className="w-5 h-5 text-primary" /> Product Feedbacks & Ratings
                </h3>

                {farmerReviews.length === 0 ? (
                  <div className="py-12 text-center text-xs text-text-light">
                    No customer reviews received yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {farmerReviews.map((rev) => (
                      <div key={rev.id} className="bg-bg-sand/35 rounded-2xl p-5 border border-gray-50 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h5 className="text-xs font-bold text-text-dark">Buyer: {rev.buyerName}</h5>
                            <span className="text-[9px] text-text-light block mt-0.5">
                              {new Date(rev.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex text-amber-500">
                            {[...Array(rev.rating)].map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 fill-current" />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-text-light italic leading-relaxed">
                          "{rev.comment}"
                        </p>
                        <div className="pt-2 border-t border-gray-50 flex justify-between items-center text-[10px] font-bold text-primary">
                          <span>Product Ref ID:</span>
                          <span>{rev.productId.slice(-6).toUpperCase()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

      </main>

      {/* POPUP MODAL: CREATE / EDIT PRODUCT FORM */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-2xl relative text-left my-8 animate-scale-in">
            
            <button 
              onClick={() => setShowForm(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-50 text-text-light hover:text-text-dark transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-black text-text-dark border-b border-gray-100 pb-3 mb-6 flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-accent" />
              {editingProduct ? 'Edit Produce Specification' : 'List New Crop for Sale'}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Crop Name */}
                <div>
                  <label className="block text-xs font-bold text-text-dark mb-1">Crop/Product Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Organic Ratnagiri Mangoes"
                    value={formInputs.name}
                    onChange={(e) => setFormInputs({ ...formInputs, name: e.target.value })}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-4 focus:outline-none focus:border-primary/50"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-bold text-text-dark mb-1">Market Category *</label>
                  <select
                    value={formInputs.category}
                    onChange={(e) => setFormInputs({ ...formInputs, category: e.target.value })}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none"
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Quantity */}
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold text-text-dark mb-1">Quantity *</label>
                  <input
                    type="number"
                    required
                    placeholder="Available quantity"
                    value={formInputs.quantityAvailable}
                    onChange={(e) => setFormInputs({ ...formInputs, quantityAvailable: e.target.value })}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none"
                  />
                </div>
                
                {/* Pricing Unit */}
                <div>
                  <label className="block text-xs font-bold text-text-dark mb-1">Pricing Unit *</label>
                  <select
                    value={formInputs.unit}
                    onChange={(e) => setFormInputs({ ...formInputs, unit: e.target.value })}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-2 focus:outline-none"
                  >
                    {units.map(u => <option key={u} value={u}>/{u}</option>)}
                  </select>
                </div>

                {/* Price */}
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold text-text-dark mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    placeholder="Price per unit"
                    value={formInputs.price}
                    onChange={(e) => setFormInputs({ ...formInputs, price: e.target.value })}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none"
                  />
                </div>

                {/* Freshness Option */}
                <div>
                  <label className="block text-xs font-bold text-text-dark mb-1">Freshness *</label>
                  <select
                    value={formInputs.freshness}
                    onChange={(e) => setFormInputs({ ...formInputs, freshness: e.target.value })}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-2 focus:outline-none"
                  >
                    {freshnessOptions.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Harvest date */}
                <div>
                  <label className="block text-xs font-bold text-text-dark mb-1 flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-primary" /> Harvest Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formInputs.harvestDate}
                    onChange={(e) => setFormInputs({ ...formInputs, harvestDate: e.target.value })}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-4 focus:outline-none"
                  />
                </div>

                {/* Image URL mockup */}
                <div>
                  <label className="block text-xs font-bold text-text-dark mb-1">Product Image Link</label>
                  <input
                    type="text"
                    placeholder="Unsplash image URL or leave blank for default"
                    value={formInputs.imageUrl}
                    onChange={(e) => setFormInputs({ ...formInputs, imageUrl: e.target.value })}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-4 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                {/* Organic Checkbox */}
                <label className="flex items-center gap-2 bg-bg-sand/40 border border-gray-100 rounded-xl p-3.5 cursor-pointer text-xs font-bold text-text-dark select-none">
                  <input
                    type="checkbox"
                    checked={formInputs.isOrganic}
                    onChange={(e) => setFormInputs({ ...formInputs, isOrganic: e.target.checked })}
                    className="w-4.5 h-4.5 rounded text-primary focus:ring-primary/20 accent-primary"
                  />
                  Organic (Chemical-Free)
                </label>

                {/* Shipping check */}
                <label className="flex items-center gap-2 bg-bg-sand/40 border border-gray-100 rounded-xl p-3.5 cursor-pointer text-xs font-bold text-text-dark select-none">
                  <input
                    type="checkbox"
                    checked={formInputs.deliveryAvailable}
                    onChange={(e) => setFormInputs({ ...formInputs, deliveryAvailable: e.target.checked })}
                    className="w-4.5 h-4.5 rounded text-primary focus:ring-primary/20 accent-primary"
                  />
                  Direct Shipping Available
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-text-dark mb-1">Product Description</label>
                <textarea
                  rows={3}
                  placeholder="Enter crop description, detailing how it was harvested, soil details, compost usage, packing parameters etc..."
                  value={formInputs.description}
                  onChange={(e) => setFormInputs({ ...formInputs, description: e.target.value })}
                  className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-4 focus:outline-none resize-none"
                />
              </div>

              {/* Actions */}
              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="py-3 px-6 bg-gray-100 hover:bg-gray-200 text-text-dark font-bold text-xs rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="py-3 px-6 bg-primary hover:bg-primary-hover disabled:bg-gray-300 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                >
                  {formSubmitting ? 'Saving...' : 'List Product'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
