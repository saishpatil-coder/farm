'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { 
  Heart, 
  ShoppingCart, 
  ChevronLeft, 
  Calendar, 
  Truck, 
  ShieldCheck, 
  Star, 
  MessageSquare, 
  Plus, 
  Minus,
  Sparkles
} from 'lucide-react';

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { addToCart, wishlist, toggleWishlist, user, triggerToast } = useApp();

  // Product and loading states
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const isWishlisted = data?.product ? wishlist.includes(data.product.id) : false;

  // Review states
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchProductDetails = async () => {
    try {
      const res = await fetch(`/api/products/${id}`);
      if (!res.ok) {
        throw new Error('Product not found');
      }
      const json = await res.json();
      setData(json);
      if (json.product?.images?.length > 0) {
        setSelectedImage(json.product.images[0]);
      }
    } catch (error) {
      console.error('Failed to fetch product details:', error);
      triggerToast('Product not found or database read error', 'error');
      router.push('/products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchProductDetails();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-sand flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-3 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  if (!data || !data.product) {
    return (
      <div className="min-h-screen bg-bg-sand flex items-center justify-center">
        <p className="text-sm font-semibold text-text-light">Product not found.</p>
      </div>
    );
  }

  const { product, farmer, reviews, similarProducts } = data;
  const isOutOfStock = product.stockStatus === 'Out of Stock';

  const handleQtyChange = (val: number) => {
    const nextQty = quantity + val;
    if (nextQty < 1 || nextQty > product.quantityAvailable) return;
    setQuantity(nextQty);
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    router.push('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) {
      triggerToast('Please write some feedback before submitting.', 'error');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          rating: ratingInput,
          comment: commentInput
        })
      });
      const json = await res.json();
      if (res.ok) {
        triggerToast('Thank you! Review published.', 'success');
        setCommentInput('');
        setRatingInput(5);
        // Refresh detail list
        await fetchProductDetails();
      } else {
        triggerToast(json.error || 'Failed to submit review', 'error');
      }
    } catch (error) {
      triggerToast('Server connection error', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <>
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        
        {/* Back navigation */}
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-1 text-xs font-bold text-text-light hover:text-primary transition-colors mb-6 focus:outline-none"
        >
          <ChevronLeft className="w-4.5 h-4.5" /> Back to Products
        </button>

        {/* Product Spec Panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-xs mb-12">
          
          {/* Gallery Column */}
          <div className="space-y-4">
            <div className="relative aspect-square w-full bg-gray-50 rounded-2xl overflow-hidden border border-gray-100">
              <img
                src={selectedImage}
                alt={product.name}
                className="w-full h-full object-cover object-center"
              />
              
              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.isOrganic && (
                  <span className="px-3 py-1 text-[10px] font-extrabold tracking-wider uppercase rounded-full badge-organic shadow-sm">
                    Organic Spec
                  </span>
                )}
                <span className="px-3 py-1 text-[10px] font-extrabold rounded-full shadow-sm text-white bg-emerald-600">
                  {product.freshness}
                </span>
              </div>

              {/* Wishlist toggle */}
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`absolute top-4 right-4 p-2.5 rounded-full shadow-md transition-all duration-300 focus:outline-none ${
                  isWishlisted 
                    ? 'bg-red-50 text-red-500' 
                    : 'bg-white/80 hover:bg-white text-text-light hover:text-red-500'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>

              {isOutOfStock && (
                <div className="absolute inset-0 bg-white/70 backdrop-blur-xs flex items-center justify-center">
                  <span className="px-5 py-2 bg-red-600 text-white font-extrabold text-xs uppercase tracking-wider rounded-lg shadow-md">
                    Out of Stock
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnail selector */}
            {product.images?.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`relative w-20 aspect-square rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                      selectedImage === img ? 'border-primary shadow-xs' : 'border-transparent hover:border-gray-200'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details Column */}
          <div className="flex flex-col justify-between">
            <div className="space-y-5">
              
              <div>
                <span className="text-xs uppercase font-extrabold tracking-widest text-text-light">
                  {product.category} &gt; {product.subcategory}
                </span>
                <h1 className="text-3xl font-extrabold text-text-dark mt-1">{product.name}</h1>
                
                {/* Location & ratings summary */}
                <div className="flex flex-wrap items-center gap-4 mt-3 text-xs">
                  <div className="flex items-center text-amber-500 font-bold">
                    <Star className="w-4 h-4 fill-current mr-0.5" />
                    {product.rating > 0 ? product.rating : 'New'} 
                    <span className="text-text-light font-medium ml-1">
                      ({product.reviewsCount} reviews)
                    </span>
                  </div>
                  <span className="text-gray-300">|</span>
                  <span className="font-semibold text-text-dark">📍 {product.producerLocation}</span>
                </div>
              </div>

              {/* Price Details */}
              <div className="bg-bg-sand/40 border border-gray-50 rounded-2xl p-4.5">
                <span className="text-[10px] text-text-light font-bold uppercase tracking-wider">Direct farm price</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-3xl font-black text-primary">₹{product.price}</span>
                  <span className="text-sm font-semibold text-text-light">/ {product.unit}</span>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[11px] font-bold">
                  <span className={product.quantityAvailable <= 10 ? 'text-amber-600' : 'text-emerald-700'}>
                    🟢 Available Quantity: {product.quantityAvailable} {product.unit}(s)
                  </span>
                  <span className="text-text-light">Stock status: {product.stockStatus}</span>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-dark mb-2">Description</h3>
                <p className="text-xs text-text-light leading-relaxed font-medium">
                  {product.description || 'No farm description entered by the producer yet.'}
                </p>
              </div>

              {/* Harvest details */}
              <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-100 text-xs">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Harvest Date</span>
                    <span className="font-bold text-text-dark">{new Date(product.harvestDate).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Truck className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <span className="text-[10px] text-text-light uppercase tracking-wider block font-bold">Shipping Delivery</span>
                    <span className="font-bold text-text-dark">
                      {product.deliveryAvailable ? 'Available (Direct Ship)' : 'Self Pickup Only'}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Shopping Actions */}
            <div className="mt-8 space-y-4">
              {!isOutOfStock && (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-text-dark">Quantity:</span>
                  <div className="flex items-center bg-gray-50 border border-gray-100 rounded-xl py-1 px-2.5">
                    <button
                      onClick={() => handleQtyChange(-1)}
                      className="p-1 hover:bg-gray-200 rounded-lg text-text-light"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center font-extrabold text-xs text-text-dark">{quantity}</span>
                    <button
                      onClick={() => handleQtyChange(1)}
                      className="p-1 hover:bg-gray-200 rounded-lg text-text-light"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-[10px] text-text-light font-bold">Max: {product.quantityAvailable}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="flex items-center justify-center gap-2 py-4 px-6 bg-primary-light hover:bg-primary-light/75 disabled:bg-gray-100 text-primary font-bold text-sm rounded-xl transition-all shadow-xs"
                >
                  <ShoppingCart className="w-4.5 h-4.5" /> Add to Cart
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className="flex items-center justify-center py-4 px-6 bg-primary hover:bg-primary-hover disabled:bg-gray-300 text-white font-bold text-sm rounded-xl transition-all shadow-md"
                >
                  Buy Now
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Farmer Profile Showcase */}
        {farmer && (
          <div className="bg-primary/5 rounded-3xl p-6 sm:p-8 border border-primary/10 flex flex-col md:flex-row items-center md:items-start justify-between gap-6 mb-12">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <img 
                src={farmer.profilePicture} 
                alt={farmer.fullName}
                className="w-20 h-20 rounded-full object-cover border-3 border-white shadow-md shadow-primary/10"
              />
              <div className="space-y-1.5 text-center sm:text-left">
                <h3 className="text-lg font-extrabold text-text-dark flex items-center justify-center sm:justify-start gap-1.5">
                  🧑‍🌾 Grown by {farmer.fullName}
                  <span title="Verified Producer"><ShieldCheck className="w-5 h-5 text-emerald-600" /></span>
                </h3>
                <p className="text-xs text-text-light font-semibold">
                  📍 Niphad, Nashik, Maharashtra
                </p>
                <p className="text-xs text-text-light max-w-xl leading-relaxed">
                  "{farmer.farmDescription}"
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs font-bold pt-2">
                  <span className="px-2.5 py-0.5 bg-white border border-primary/10 text-primary rounded-lg">
                    Experience: {farmer.farmingExperience} Years
                  </span>
                  <span className="px-2.5 py-0.5 bg-white border border-primary/10 text-primary rounded-lg">
                    ⭐ Farmer Rating: {farmer.ratings} ({farmer.reviewsCount})
                  </span>
                </div>
              </div>
            </div>
            
            <div className="w-full md:w-auto flex flex-col gap-2">
              <Link 
                href={`/products?producerId=${farmer.userId}`}
                className="w-full text-center py-3 px-6 bg-white hover:bg-gray-50 border border-primary/20 text-primary font-bold text-xs rounded-xl shadow-xs transition-all"
              >
                Explore Farmer Catalog
              </Link>
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-12">
          
          {/* Reviews List */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-lg font-extrabold text-text-dark flex items-center gap-2 border-b border-gray-100 pb-3">
              <MessageSquare className="w-5 h-5 text-primary" /> Customer Feedbacks ({reviews.length})
            </h3>

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="py-12 text-center text-xs text-text-light border border-gray-100 rounded-3xl bg-white">
                  No ratings or reviews for this crop yet. Be the first to share feedback!
                </div>
              ) : (
                reviews.map((rev: any) => (
                  <div key={rev.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary-light text-primary font-bold text-xs flex items-center justify-center">
                          {rev.buyerName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h5 className="text-xs font-bold text-text-dark">{rev.buyerName}</h5>
                          <span className="text-[9px] text-text-light font-medium block">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex text-amber-500">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-text-light leading-relaxed">
                      "{rev.comment}"
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Add a Review Form */}
          <div>
            {user && user.role === 'consumer' ? (
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4 sticky top-24">
                <h4 className="font-extrabold text-sm text-text-dark border-b border-gray-50 pb-2 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-accent" /> Rate this Produce
                </h4>
                
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold text-text-dark mb-1">Star Rating</label>
                    <select
                      value={ratingInput}
                      onChange={(e) => setRatingInput(Number(e.target.value))}
                      className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none"
                    >
                      <option value="5">⭐⭐⭐⭐⭐ Excellent (5 Stars)</option>
                      <option value="4">⭐⭐⭐⭐ Good (4 Stars)</option>
                      <option value="3">⭐⭐⭐ Satisfactory (3 Stars)</option>
                      <option value="2">⭐⭐ Fair (2 Stars)</option>
                      <option value="1">⭐ Poor (1 Star)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-text-dark mb-1">Feedback Comments *</label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Share your experience (harvest freshness, taste, farmer shipping delay etc.)..."
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full py-3 px-4 bg-primary hover:bg-primary-hover disabled:bg-gray-300 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-primary/10"
                  >
                    {submittingReview ? 'Publishing...' : 'Submit Review'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-primary/5 rounded-3xl p-6 border border-primary/10 text-center space-y-3 sticky top-24">
                <span className="text-3xl block">🔒</span>
                <h4 className="font-extrabold text-xs text-text-dark">Want to write a review?</h4>
                <p className="text-[11px] text-text-light leading-relaxed">
                  Only logged-in consumers (buyers) who purchase produce can publish star reviews.
                </p>
                {!user && (
                  <Link 
                    href="/auth/login"
                    className="inline-block py-2.5 px-6 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                  >
                    Sign In to Review
                  </Link>
                )}
              </div>
            )}
          </div>

        </div>

        {/* Similar Products */}
        {similarProducts && similarProducts.length > 0 && (
          <div className="border-t border-gray-100 pt-12 text-left">
            <h3 className="text-xl font-extrabold text-text-dark mb-6">Similar Produce Items</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarProducts.map((p: any) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}

      </main>
      
      <Footer />
    </>
  );
}
