'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight, Ticket } from 'lucide-react';

export default function CartPage() {
  const { cart, removeFromCart, updateCartQuantity, triggerToast } = useApp();
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0); // in Rupees
  const [couponApplied, setCouponApplied] = useState(false);
  const router = useRouter();

  const handleQtyChange = (productId: string, currentQty: number, change: number) => {
    updateCartQuantity(productId, currentQty + change);
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponApplied) {
      triggerToast('A coupon is already active.', 'info');
      return;
    }

    const code = couponCode.trim().toUpperCase();
    if (code === 'AGRI10') {
      const sub = calculateSubtotal();
      const disc = parseFloat((sub * 0.1).toFixed(2));
      setAppliedDiscount(disc);
      setCouponApplied(true);
      triggerToast('Coupon "AGRI10" applied! 10% discount credited.', 'success');
    } else if (code === 'FRESH50') {
      const sub = calculateSubtotal();
      if (sub < 200) {
        triggerToast('Coupon requires a minimum purchase of ₹200.', 'error');
        return;
      }
      setAppliedDiscount(50);
      setCouponApplied(true);
      triggerToast('Coupon "FRESH50" applied! ₹50 discount credited.', 'success');
    } else {
      triggerToast('Invalid coupon code. Try "AGRI10" or "FRESH50".', 'error');
    }
  };

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const subtotal = calculateSubtotal();
  // Delivery rules: ₹50 flat rate, free for purchases above ₹500
  const deliveryCharge = subtotal === 0 ? 0 : subtotal >= 500 ? 0 : 50;
  const total = subtotal + deliveryCharge - appliedDiscount;

  const handleProceedToCheckout = () => {
    if (cart.length === 0) return;
    // Save discount settings in local storage temporarily to load during checkout
    localStorage.setItem('agri_checkout_discount', String(appliedDiscount));
    localStorage.setItem('agri_checkout_coupon', couponApplied ? couponCode.toUpperCase() : '');
    router.push('/checkout');
  };

  return (
    <>
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <h1 className="text-3xl font-extrabold text-text-dark flex items-center gap-2 mb-2">
          🛒 Shopping Cart
        </h1>
        <p className="text-xs text-text-light mb-8">Review items, adjust quantities, and apply crop coupons before checkout</p>

        {cart.length === 0 ? (
          /* Empty state */
          <div className="py-20 text-center bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center">
            <span className="text-5xl mb-4">🧺</span>
            <h3 className="font-extrabold text-base text-text-dark">Your basket is empty</h3>
            <p className="text-xs text-text-light mt-1 max-w-sm px-4">
              Add some fresh vegetables, apples, rice, or dairy to your cart from our marketplace to proceed.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-1.5 px-6 py-3 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              Browse Fresh Produce <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          /* Cart contents */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Items List */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item) => (
                <div 
                  key={item.productId}
                  className="bg-white rounded-2xl p-4.5 border border-gray-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <img 
                      src={item.productImage} 
                      alt={item.productName}
                      className="w-16 h-16 rounded-xl object-cover border border-gray-100 flex-shrink-0"
                    />
                    <div>
                      <h4 className="font-extrabold text-xs text-text-dark hover:text-primary">
                        <Link href={`/products/${item.productId}`}>{item.productName}</Link>
                      </h4>
                      <p className="text-[10px] text-text-light mt-0.5">
                        Price: ₹{item.price} / {item.unit}
                      </p>
                      <p className="text-[10px] text-primary font-semibold mt-1">
                        Seller Farm ID: {item.producerId.slice(-6).toUpperCase()}
                      </p>
                    </div>
                  </div>

                  {/* Quantity and sub-pricing actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0">
                    <div className="flex items-center bg-gray-50 border border-gray-100 rounded-xl py-1 px-2.5">
                      <button
                        onClick={() => handleQtyChange(item.productId, item.quantity, -1)}
                        className="p-1 hover:bg-gray-200 rounded-lg text-text-light"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center font-extrabold text-xs text-text-dark">{item.quantity}</span>
                      <button
                        onClick={() => handleQtyChange(item.productId, item.quantity, 1)}
                        className="p-1 hover:bg-gray-200 rounded-lg text-text-light"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-text-light block">Item Subtotal</span>
                      <span className="text-sm font-extrabold text-primary">₹{item.price * item.quantity}</span>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="p-2 text-text-light hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              ))}
            </div>

            {/* Bill Summary Sidebar */}
            <div className="space-y-6">
              
              {/* Order summary bill */}
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
                <h3 className="font-extrabold text-sm text-text-dark border-b border-gray-50 pb-2.5 flex items-center gap-1.5">
                  <ShoppingBag className="w-4.5 h-4.5 text-primary" /> Order Summary
                </h3>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between text-text-light">
                    <span>Items Subtotal</span>
                    <span className="font-bold text-text-dark">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-text-light">
                    <span>Delivery Charges</span>
                    <span className="font-bold text-text-dark">
                      {deliveryCharge === 0 ? <span className="text-emerald-600">FREE</span> : `₹${deliveryCharge}`}
                    </span>
                  </div>
                  {appliedDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-bold">
                      <span>Coupon Discount</span>
                      <span>-₹{appliedDiscount}</span>
                    </div>
                  )}
                  
                  {/* Delivery banner notice */}
                  {deliveryCharge > 0 && (
                    <div className="bg-emerald-50 text-[10px] font-bold text-emerald-800 rounded-lg p-2.5 mt-2">
                      💡 Add ₹{500 - subtotal} more to unlock <b>FREE Delivery</b>!
                    </div>
                  )}

                  <div className="border-t border-gray-100 pt-3.5 flex justify-between items-baseline">
                    <span className="font-extrabold text-sm text-text-dark">Estimated Total</span>
                    <span className="text-2xl font-black text-primary">₹{total}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleProceedToCheckout}
                    className="w-full flex items-center justify-center gap-1.5 py-4 px-4 bg-primary hover:bg-primary-hover text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-primary/10"
                  >
                    Proceed to Checkout <ArrowRight className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>

              {/* Coupon Codes Panel */}
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
                <h4 className="font-extrabold text-xs text-text-dark flex items-center gap-1.5">
                  <Ticket className="w-4 h-4 text-primary" /> Promo Coupons
                </h4>
                
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. AGRI10"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    disabled={couponApplied}
                    className="flex-grow bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-2 px-3 focus:outline-none disabled:bg-gray-100 disabled:cursor-not-allowed uppercase"
                  />
                  <button
                    type="submit"
                    disabled={couponApplied || !couponCode.trim()}
                    className="bg-primary hover:bg-primary-hover disabled:bg-gray-200 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all"
                  >
                    Apply
                  </button>
                </form>

                {couponApplied ? (
                  <p className="text-[10px] font-bold text-emerald-600">
                    ✓ Code active! Clear cart or check out to reset.
                  </p>
                ) : (
                  <div className="text-[10px] text-text-light space-y-1">
                    <p>• Try <b>AGRI10</b> for 10% off items</p>
                    <p>• Try <b>FRESH50</b> for flat ₹50 off (min ₹200 order)</p>
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

      </main>
      
      <Footer />
    </>
  );
}
