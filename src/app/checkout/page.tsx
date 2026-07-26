'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { 
  CreditCard, 
  MapPin, 
  ShoppingBag, 
  ChevronRight, 
  CheckCircle,
  Truck,
  Sparkles
} from 'lucide-react';

export default function CheckoutPage() {
  const { cart, profile, user, clearCart, triggerToast, loading } = useApp();
  const router = useRouter();

  // Navigation redirect checks
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/auth/login?redirect=/checkout');
      } else if (cart.length === 0) {
        router.push('/cart');
      }
    }
  }, [user, cart, loading]);

  // Pricing values from local storage (applied coupons)
  const [discount, setDiscount] = useState(0);
  const [couponCode, setCouponCode] = useState('');

  useEffect(() => {
    const savedDiscount = localStorage.getItem('agri_checkout_discount');
    const savedCoupon = localStorage.getItem('agri_checkout_coupon');
    if (savedDiscount) setDiscount(Number(savedDiscount));
    if (savedCoupon) setCouponCode(savedCoupon);
  }, []);

  // Shipping Address Form State
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [useCustomAddress, setUseCustomAddress] = useState(false);
  const [customAddress, setCustomAddress] = useState({
    fullName: '',
    mobileNumber: '',
    state: '',
    district: '',
    village: '',
    pinCode: '',
    streetAddress: ''
  });

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'UPI' | 'Card' | 'Net Banking'>('COD');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  
  // Checkout Processing States
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);
  const [orderCompleteData, setOrderCompleteData] = useState<any>(null);

  if (loading || !user || cart.length === 0) {
    return (
      <div className="min-h-screen bg-bg-sand flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-3 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  // Invoice calculations
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryCharge = subtotal >= 500 ? 0 : 50;
  const total = subtotal + deliveryCharge - discount;

  const getShippingAddress = () => {
    if (useCustomAddress) {
      return customAddress;
    }
    return profile?.savedAddresses?.[selectedAddressIndex] || customAddress;
  };

  const handleValidateStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    const addr = getShippingAddress();
    if (!addr.fullName || !addr.mobileNumber || !addr.state || !addr.pinCode) {
      triggerToast('Please complete all required shipping fields.', 'error');
      return;
    }
    setCheckoutStep(2);
  };

  const handleValidateStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'UPI' && !upiId.includes('@')) {
      triggerToast('Please enter a valid UPI ID (e.g. user@okaxis).', 'error');
      return;
    }
    if (paymentMethod === 'Card' && (!cardNumber || cardNumber.length < 16)) {
      triggerToast('Please enter a valid 16-digit card number.', 'error');
      return;
    }
    setCheckoutStep(3);
  };

  const handlePlaceOrder = async () => {
    setSubmitting(true);
    const shippingAddress = getShippingAddress();
    const items = cart.map(item => ({
      productId: item.productId,
      quantity: item.quantity
    }));

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          shippingAddress,
          paymentMethod
        })
      });
      
      const json = await res.json();
      if (res.ok && json.order) {
        setOrderCompleteData(json.order);
        clearCart(); // clear state
        // Clear checkouts settings
        localStorage.removeItem('agri_checkout_discount');
        localStorage.removeItem('agri_checkout_coupon');
        triggerToast('Order confirmed! Happy farming.', 'success');
      } else {
        triggerToast(json.error || 'Failed to place order', 'error');
      }
    } catch (error) {
      triggerToast('Network error while placing order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const statesList = [
    'Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Haryana', 'Himachal Pradesh', 
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 
    'Rajasthan', 'Tamil Nadu', 'Uttar Pradesh', 'West Bengal'
  ];

  // Render Success screen if order completed
  if (orderCompleteData) {
    return (
      <>
        <Navbar />
        <main className="max-w-xl mx-auto px-4 py-20 text-center flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-6 shadow-sm">
            <CheckCircle className="w-12 h-12" />
          </div>
          
          <h1 className="text-3xl font-black text-text-dark">Order Confirmed!</h1>
          <p className="text-xs text-text-light mt-1.5 max-w-sm">
            Your transaction was processed successfully. Thank you for purchasing directly from farmers!
          </p>

          <div className="w-full bg-white rounded-3xl p-6 border border-gray-100 shadow-sm mt-8 text-left space-y-4">
            <h4 className="font-extrabold text-xs text-primary border-b border-gray-50 pb-2">Receipt Details</h4>
            <div className="grid grid-cols-2 gap-y-2 text-xs">
              <span className="text-text-light">Order ID:</span>
              <span className="font-bold text-text-dark text-right">{orderCompleteData.id}</span>
              
              <span className="text-text-light">Payment Method:</span>
              <span className="font-bold text-text-dark text-right uppercase">{orderCompleteData.paymentMethod}</span>
              
              <span className="text-text-light">Total Paid:</span>
              <span className="font-extrabold text-primary text-right">₹{orderCompleteData.total}</span>
              
              <span className="text-text-light">Shipping To:</span>
              <span className="font-semibold text-text-dark text-right truncate">
                {orderCompleteData.shippingAddress.fullName} ({orderCompleteData.shippingAddress.pinCode})
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 w-full">
            <button
              onClick={() => router.push('/buyer-dashboard')}
              className="flex-1 py-3 px-6 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              Track Order on Dashboard
            </button>
            <button
              onClick={() => router.push('/products')}
              className="flex-1 py-3 px-6 bg-gray-100 hover:bg-gray-200 text-text-dark font-bold text-xs rounded-xl transition-all"
            >
              Continue Shopping
            </button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <h1 className="text-3xl font-extrabold text-text-dark mb-2">
          🛍️ Checkout Gateway
        </h1>
        
        {/* Step Indicators */}
        <div className="flex items-center gap-2 mb-8 text-xs font-bold">
          <span className={`px-3 py-1 rounded-full ${checkoutStep >= 1 ? 'bg-primary text-white' : 'bg-gray-100 text-text-light'}`}>
            1. Shipping
          </span>
          <ChevronRight className="w-4 h-4 text-text-light/50" />
          <span className={`px-3 py-1 rounded-full ${checkoutStep >= 2 ? 'bg-primary text-white' : 'bg-gray-100 text-text-light'}`}>
            2. Payment
          </span>
          <ChevronRight className="w-4 h-4 text-text-light/50" />
          <span className={`px-3 py-1 rounded-full ${checkoutStep >= 3 ? 'bg-primary text-white' : 'bg-gray-100 text-text-light'}`}>
            3. Review
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Active Step Panel */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* STEP 1: SHIPPING ADDRESS */}
            {checkoutStep === 1 && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
                <h3 className="text-base font-extrabold text-text-dark border-b border-gray-50 pb-3 mb-6 flex items-center gap-1.5">
                  <MapPin className="w-5 h-5 text-primary" /> Delivery Address Details
                </h3>

                {profile?.savedAddresses?.length > 0 && !useCustomAddress ? (
                  <div className="space-y-4">
                    <p className="text-xs font-bold text-text-dark mb-2">Select from saved addresses:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {profile.savedAddresses.map((addr: any, idx: number) => (
                        <div 
                          key={idx}
                          onClick={() => setSelectedAddressIndex(idx)}
                          className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                            selectedAddressIndex === idx 
                              ? 'border-primary bg-primary-light/10' 
                              : 'border-gray-100 hover:border-gray-200 bg-white'
                          }`}
                        >
                          <p className="text-xs font-bold text-text-dark">{addr.fullName}</p>
                          <p className="text-[11px] text-text-light mt-1.5 leading-relaxed">
                            {addr.streetAddress ? `${addr.streetAddress}, ` : ''}
                            {addr.village ? `${addr.village}, ` : ''}
                            {addr.district ? `${addr.district}, ` : ''}
                            {addr.state} - <b>{addr.pinCode}</b>
                          </p>
                        </div>
                      ))}
                    </div>
                    
                    <button
                      onClick={() => setUseCustomAddress(true)}
                      className="text-xs font-bold text-primary hover:underline block pt-2"
                    >
                      + Use a different delivery address
                    </button>

                    <div className="pt-6 border-t border-gray-50 flex justify-end">
                      <button
                        onClick={handleValidateStep1}
                        className="py-3 px-6 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl shadow-md"
                      >
                        Continue to Payment
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Custom Address Form */
                  <form onSubmit={handleValidateStep1} className="space-y-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold text-text-dark">Enter delivery address details:</p>
                      {profile?.savedAddresses?.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setUseCustomAddress(false)}
                          className="text-xs font-bold text-primary hover:underline"
                        >
                          Use saved addresses
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-text-dark mb-1">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={customAddress.fullName}
                          onChange={(e) => setCustomAddress({ ...customAddress, fullName: e.target.value })}
                          className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-4 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-text-dark mb-1">Mobile Number *</label>
                        <input
                          type="tel"
                          required
                          value={customAddress.mobileNumber}
                          onChange={(e) => setCustomAddress({ ...customAddress, mobileNumber: e.target.value })}
                          className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-4 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-text-dark mb-1">Street Address *</label>
                      <input
                        type="text"
                        required
                        value={customAddress.streetAddress}
                        onChange={(e) => setCustomAddress({ ...customAddress, streetAddress: e.target.value })}
                        className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-4 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-text-dark mb-1">Village/Town</label>
                        <input
                          type="text"
                          value={customAddress.village}
                          onChange={(e) => setCustomAddress({ ...customAddress, village: e.target.value })}
                          className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-text-dark mb-1">District</label>
                        <input
                          type="text"
                          value={customAddress.district}
                          onChange={(e) => setCustomAddress({ ...customAddress, district: e.target.value })}
                          className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-text-dark mb-1">State *</label>
                        <select
                          required
                          value={customAddress.state}
                          onChange={(e) => setCustomAddress({ ...customAddress, state: e.target.value })}
                          className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-2 focus:outline-none"
                        >
                          <option value="">Select State</option>
                          {statesList.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-text-dark mb-1">PIN Code *</label>
                        <input
                          type="text"
                          required
                          value={customAddress.pinCode}
                          onChange={(e) => setCustomAddress({ ...customAddress, pinCode: e.target.value })}
                          className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="pt-6 border-t border-gray-50 flex justify-end">
                      <button
                        type="submit"
                        className="py-3 px-6 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl shadow-md"
                      >
                        Continue to Payment
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* STEP 2: PAYMENT METHOD */}
            {checkoutStep === 2 && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between border-b border-gray-50 pb-3 mb-6">
                  <h3 className="text-base font-extrabold text-text-dark flex items-center gap-1.5">
                    <CreditCard className="w-5 h-5 text-primary" /> Payment Method Selector
                  </h3>
                  <button
                    onClick={() => setCheckoutStep(1)}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    Edit Shipping
                  </button>
                </div>

                <form onSubmit={handleValidateStep2} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* COD */}
                    <div 
                      onClick={() => setPaymentMethod('COD')}
                      className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3.5 ${
                        paymentMethod === 'COD' 
                          ? 'border-primary bg-primary-light/10' 
                          : 'border-gray-100 hover:border-gray-200 bg-white'
                      }`}
                    >
                      <span className="text-2xl">💵</span>
                      <div>
                        <p className="text-xs font-bold text-text-dark">Cash on Delivery (COD)</p>
                        <p className="text-[10px] text-text-light mt-0.5">Pay in cash or UPI at delivery</p>
                      </div>
                    </div>

                    {/* UPI */}
                    <div 
                      onClick={() => setPaymentMethod('UPI')}
                      className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3.5 ${
                        paymentMethod === 'UPI' 
                          ? 'border-primary bg-primary-light/10' 
                          : 'border-gray-100 hover:border-gray-200 bg-white'
                      }`}
                    >
                      <span className="text-2xl">📱</span>
                      <div>
                        <p className="text-xs font-bold text-text-dark">UPI Instant Payment</p>
                        <p className="text-[10px] text-text-light mt-0.5">PhonePe, GPay, Paytm, BHIM</p>
                      </div>
                    </div>

                    {/* Card */}
                    <div 
                      onClick={() => setPaymentMethod('Card')}
                      className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3.5 ${
                        paymentMethod === 'Card' 
                          ? 'border-primary bg-primary-light/10' 
                          : 'border-gray-100 hover:border-gray-200 bg-white'
                      }`}
                    >
                      <span className="text-2xl">💳</span>
                      <div>
                        <p className="text-xs font-bold text-text-dark">Credit / Debit Card</p>
                        <p className="text-[10px] text-text-light mt-0.5">Visa, MasterCard, RuPay</p>
                      </div>
                    </div>

                    {/* Net Banking */}
                    <div 
                      onClick={() => setPaymentMethod('Net Banking')}
                      className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3.5 ${
                        paymentMethod === 'Net Banking' 
                          ? 'border-primary bg-primary-light/10' 
                          : 'border-gray-100 hover:border-gray-200 bg-white'
                      }`}
                    >
                      <span className="text-2xl">🏦</span>
                      <div>
                        <p className="text-xs font-bold text-text-dark">Net Banking</p>
                        <p className="text-[10px] text-text-light mt-0.5">Direct transfer from secure banks</p>
                      </div>
                    </div>
                  </div>

                  {/* Payment Inputs mockup */}
                  {paymentMethod === 'UPI' && (
                    <div className="bg-bg-sand/50 border border-primary/5 rounded-2xl p-5 space-y-3.5 animate-fade-in">
                      <h4 className="text-xs font-bold text-primary">UPI Credentials</h4>
                      <div>
                        <label className="block text-[10px] font-bold text-text-dark mb-1">VPA / UPI ID *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. mobile@ybl or name@okaxis"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          className="w-full max-w-sm bg-white border border-text-light/10 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'Card' && (
                    <div className="bg-bg-sand/50 border border-primary/5 rounded-2xl p-5 space-y-3.5 animate-fade-in">
                      <h4 className="text-xs font-bold text-primary">Card Credentials</h4>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[10px] font-bold text-text-dark mb-1">Card Number *</label>
                          <input
                            type="text"
                            required
                            maxLength={16}
                            placeholder="16-digit card number"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            className="w-full max-w-sm bg-white border border-text-light/10 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3.5 max-w-sm">
                          <div>
                            <label className="block text-[10px] font-bold text-text-dark mb-1">Expiry Date *</label>
                            <input
                              type="text"
                              required
                              placeholder="MM/YY"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              className="w-full bg-white border border-text-light/10 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-text-dark mb-1">CVV Security *</label>
                            <input
                              type="password"
                              required
                              maxLength={3}
                              placeholder="3-digit CVV"
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              className="w-full bg-white border border-text-light/10 text-text-dark text-xs rounded-xl py-3 px-3 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="pt-6 border-t border-gray-50 flex justify-end">
                    <button
                      type="submit"
                      className="py-3 px-6 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl shadow-md"
                    >
                      Review Order & Checkout
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* STEP 3: FINAL REVIEW */}
            {checkoutStep === 3 && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                  <h3 className="text-base font-extrabold text-text-dark flex items-center gap-1.5">
                    <CheckCircle className="w-5 h-5 text-primary" /> Final Order Review
                  </h3>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setCheckoutStep(1)}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Edit Shipping
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                      onClick={() => setCheckoutStep(2)}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Edit Payment
                    </button>
                  </div>
                </div>

                {/* Delivery details review */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs bg-bg-sand/30 border border-gray-100 rounded-2xl p-5">
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Shipping Location</span>
                    <p className="font-bold text-text-dark">{getShippingAddress().fullName}</p>
                    <p className="text-text-light leading-relaxed">
                      {getShippingAddress().streetAddress ? `${getShippingAddress().streetAddress}, ` : ''}
                      {getShippingAddress().village ? `${getShippingAddress().village}, ` : ''}
                      {getShippingAddress().district ? `${getShippingAddress().district}, ` : ''}
                      {getShippingAddress().state} - <b>{getShippingAddress().pinCode}</b>
                    </p>
                    <p className="text-text-dark font-semibold">📞 Mobile: {getShippingAddress().mobileNumber}</p>
                  </div>

                  <div className="space-y-1.5 md:border-l md:border-gray-100 md:pl-6">
                    <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Payment Setup</span>
                    <p className="font-bold text-text-dark flex items-center gap-1">
                      💳 {paymentMethod} (Simulated Processing)
                    </p>
                    {paymentMethod === 'UPI' && (
                      <p className="text-text-light">Linked VPA ID: <b>{upiId}</b></p>
                    )}
                    {paymentMethod === 'Card' && (
                      <p className="text-text-light">Card ending in: <b>{cardNumber.slice(-4)}</b></p>
                    )}
                    <span className="inline-block mt-2 px-2 py-0.5 rounded bg-primary-light text-[10px] font-bold text-primary">
                      Status: {paymentMethod === 'COD' ? 'Pay on Delivery' : 'Fully Authorized'}
                    </span>
                  </div>
                </div>

                {/* Info disclaimer */}
                <div className="bg-primary/5 rounded-2xl p-4 text-[11px] text-text-dark flex items-start gap-2.5">
                  <Truck className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-primary block">Direct Crop Shipping Logistics</span>
                    Once confirmed, farmers receive instant alerts to dispatch your goods. Tracking states are logged on your buyer dashboard. Fresh produce ships in eco-friendly bulk boxes.
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    onClick={handlePlaceOrder}
                    disabled={submitting}
                    className="py-4 px-8 bg-primary hover:bg-primary-hover disabled:bg-gray-300 text-white font-extrabold text-sm rounded-xl shadow-lg transition-all"
                  >
                    {submitting ? 'Confirming Order...' : `Pay & Complete Order (₹${total})`}
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Right Column: Mini Bill details */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm text-text-dark border-b border-gray-50 pb-2.5 flex items-center gap-1.5">
                <ShoppingBag className="w-4.5 h-4.5 text-primary" /> Invoice Summary
              </h3>

              {/* Items checklist */}
              <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                {cart.map(item => (
                  <div key={item.productId} className="flex justify-between items-start gap-3 text-xs">
                    <div className="truncate text-text-dark leading-relaxed">
                      <span className="font-bold">{item.quantity}x</span> {item.productName}
                      <span className="text-[10px] text-text-light block font-semibold">Direct from Farm</span>
                    </div>
                    <span className="font-bold text-text-dark flex-shrink-0">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Bill Details */}
              <div className="border-t border-gray-50 pt-4 space-y-2 text-xs">
                <div className="flex justify-between text-text-light">
                  <span>Items Subtotal</span>
                  <span className="font-bold text-text-dark">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-text-light">
                  <span>Delivery Charges</span>
                  <span className="font-bold text-text-dark">
                    {deliveryCharge === 0 ? <span className="text-emerald-700 font-bold">FREE</span> : `₹${deliveryCharge}`}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span className="flex items-center gap-1">🏷️ Coupon Discount ({couponCode})</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
                
                <div className="border-t border-gray-100 pt-3.5 flex justify-between items-baseline">
                  <span className="font-extrabold text-sm text-text-dark">Total Bill</span>
                  <span className="text-xl font-black text-primary">₹{total}</span>
                </div>
              </div>
              
              <div className="bg-primary-light/50 border border-primary/10 rounded-xl p-3.5 text-[10px] text-text-light font-medium text-center">
                🌾 By placing an order, you agree to direct trade terms.
              </div>
            </div>
          </div>

        </div>
      </main>
      
      <Footer />
    </>
  );
}
