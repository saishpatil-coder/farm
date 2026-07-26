'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { Search, SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight, X, Sprout } from 'lucide-react';

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Filter States initialized from URL search params if present
  const [query, setQuery] = useState(searchParams.get('query') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [state, setState] = useState(searchParams.get('state') || 'All');
  const [organic, setOrganic] = useState(searchParams.get('organic') || 'All');
  const [freshness, setFreshness] = useState(searchParams.get('freshness') || 'All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [rating, setRating] = useState('');
  const [sort, setSort] = useState('newest');
  
  // Pagination & List States
  const [products, setProducts] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const categories = ['All', 'Vegetables', 'Fruits', 'Grains', 'Pulses', 'Dairy', 'Spices', 'Flowers', 'Organic Products'];
  const statesList = ['All', 'Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Uttar Pradesh', 'West Bengal'];
  const freshnessOptions = ['All', 'Freshly Harvested', '1-2 Days Old', '3-5 Days Old'];

  // Keep search input in sync with URL
  useEffect(() => {
    setQuery(searchParams.get('query') || '');
    setCategory(searchParams.get('category') || 'All');
    setOrganic(searchParams.get('organic') || 'All');
    const producerId = searchParams.get('producerId');
    fetchProducts(producerId);
  }, [searchParams]);

  const fetchProducts = async (prodId?: string | null) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      
      // Map filters to API params
      const currentQuery = query || searchParams.get('query');
      if (currentQuery) params.append('query', currentQuery);
      
      const currentCat = category !== 'All' ? category : searchParams.get('category');
      if (currentCat && currentCat !== 'All') params.append('category', currentCat);
      
      const currentOrganic = organic !== 'All' ? organic : searchParams.get('organic');
      if (currentOrganic && currentOrganic !== 'All') params.append('organic', currentOrganic);
      
      if (state !== 'All') params.append('state', state);
      if (freshness !== 'All') params.append('freshness', freshness);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (rating) params.append('rating', rating);
      if (sort) params.append('sort', sort);
      
      const targetProducer = prodId || searchParams.get('producerId');
      if (targetProducer) params.append('producerId', targetProducer);
      
      params.append('page', String(currentPage));
      params.append('limit', '12');

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();
      
      if (data.products) {
        setProducts(data.products);
        setTotalPages(data.pagination.pages);
        setTotalProducts(data.pagination.total);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch on filter changes
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchProducts();
    }, 300); // Debounce typing prices

    return () => clearTimeout(delayDebounce);
  }, [category, state, organic, freshness, minPrice, maxPrice, rating, sort, currentPage]);

  const handleClearFilters = () => {
    setQuery('');
    setCategory('All');
    setState('All');
    setOrganic('All');
    setFreshness('All');
    setMinPrice('');
    setMaxPrice('');
    setRating('');
    setSort('newest');
    setCurrentPage(1);
    router.push('/products');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchProducts();
  };

  return (
    <>
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        {/* Page title / stats */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-text-dark flex items-center gap-1.5">
              🌾 Produce Catalog
            </h1>
            <p className="text-xs text-text-light mt-1">
              Directly purchase from farmers, showing {products.length} of {totalProducts} items
            </p>
          </div>
          
          {/* Top Sort / Actions Bar */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white px-3 py-2.5 rounded-xl border border-gray-100 shadow-sm text-xs font-semibold">
              <ArrowUpDown className="w-4 h-4 text-text-light" />
              <span className="text-text-light">Sort:</span>
              <select 
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent text-text-dark font-bold focus:outline-none cursor-pointer"
              >
                <option value="newest">Newest Harvest</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
                <option value="ratingDesc">Best Rated</option>
                <option value="popularity">Most Popular</option>
              </select>
            </div>

            <button 
              onClick={() => setShowMobileFilters(true)}
              className="lg:hidden flex items-center gap-1.5 bg-primary text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-primary/10"
            >
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </button>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6 sticky top-24">
              
              <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
                <span className="font-extrabold text-sm text-text-dark flex items-center gap-1">
                  <SlidersHorizontal className="w-4 h-4 text-primary" /> Filter Options
                </span>
                <button 
                  onClick={handleClearFilters}
                  className="text-[10px] text-red-600 hover:text-red-500 font-bold hover:underline"
                >
                  Clear All
                </button>
              </div>

              {/* Categories */}
              <div>
                <label className="block text-xs font-extrabold text-text-dark uppercase tracking-wider mb-2.5">Category</label>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-2">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => {
                        setCategory(cat);
                        setCurrentPage(1);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                        category === cat 
                          ? 'bg-primary/10 text-primary font-bold' 
                          : 'text-text-light hover:bg-gray-50'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Organic spec */}
              <div className="border-t border-gray-50 pt-4">
                <label className="block text-xs font-extrabold text-text-dark uppercase tracking-wider mb-2.5">Agricultural Method</label>
                <div className="grid grid-cols-3 gap-2">
                  {['All', 'Organic', 'Conventional'].map(m => (
                    <button
                      key={m}
                      onClick={() => {
                        setOrganic(m === 'All' ? 'All' : m === 'Organic' ? 'true' : 'false');
                        setCurrentPage(1);
                      }}
                      className={`py-2 px-2.5 rounded-xl text-[10px] font-bold text-center border transition-all ${
                        (m === 'All' && organic === 'All') ||
                        (m === 'Organic' && organic === 'true') ||
                        (m === 'Conventional' && organic === 'false')
                          ? 'bg-primary text-white border-primary shadow-sm'
                          : 'bg-white border-gray-200 text-text-light hover:bg-gray-50'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Farm State Location */}
              <div className="border-t border-gray-50 pt-4">
                <label className="block text-xs font-extrabold text-text-dark uppercase tracking-wider mb-2">Farmer State</label>
                <select
                  value={state}
                  onChange={(e) => {
                    setState(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none"
                >
                  {statesList.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {/* Freshness selection */}
              <div className="border-t border-gray-50 pt-4">
                <label className="block text-xs font-extrabold text-text-dark uppercase tracking-wider mb-2">Freshness Badge</label>
                <select
                  value={freshness}
                  onChange={(e) => {
                    setFreshness(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none"
                >
                  {freshnessOptions.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>

              {/* Pricing constraints */}
              <div className="border-t border-gray-50 pt-4">
                <label className="block text-xs font-extrabold text-text-dark uppercase tracking-wider mb-2.5">Price Range (₹)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-2 px-3 focus:outline-none"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-2 px-3 focus:outline-none"
                  />
                </div>
              </div>

              {/* Rating selection */}
              <div className="border-t border-gray-50 pt-4">
                <label className="block text-xs font-extrabold text-text-dark uppercase tracking-wider mb-2.5">Customer Rating</label>
                <div className="space-y-1.5">
                  {['4', '3', '2'].map(r => (
                    <button
                      key={r}
                      onClick={() => {
                        setRating(rating === r ? '' : r);
                        setCurrentPage(1);
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        rating === r 
                          ? 'bg-amber-50 text-amber-800 font-bold' 
                          : 'text-text-light hover:bg-gray-50'
                      }`}
                    >
                      ⭐ {r} Stars & Above
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </aside>

          {/* Catalog Listing */}
          <section className="lg:col-span-3 space-y-8">
            
            {/* Search Console */}
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <input
                type="text"
                placeholder="Search catalog for organic apples, wheat, milk, coriander..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-white border border-gray-100 text-text-dark text-xs rounded-2xl py-4 pl-12 pr-4 shadow-xs focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all"
              />
              <Search className="w-5 h-5 text-text-light/60 absolute left-4.5 top-3.5" />
              <button
                type="submit"
                className="absolute right-3.5 top-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-sm"
              >
                Search
              </button>
            </form>

            {/* List display */}
            {loading ? (
              // Loading skeletons
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm flex flex-col gap-4">
                    <div className="w-full aspect-square rounded-2xl skeleton-loading" />
                    <div className="h-4 w-1/4 rounded skeleton-loading" />
                    <div className="h-5 w-2/3 rounded skeleton-loading" />
                    <div className="h-4 w-1/2 rounded skeleton-loading" />
                    <div className="flex justify-between items-center mt-2">
                      <div className="h-6 w-1/3 rounded skeleton-loading" />
                      <div className="h-8 w-1/3 rounded-xl skeleton-loading" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              // Empty state
              <div className="py-20 text-center bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center">
                <span className="text-5xl mb-4">🚜</span>
                <h3 className="font-extrabold text-base text-text-dark">No crops match filters</h3>
                <p className="text-xs text-text-light mt-1 max-w-sm px-4">
                  We couldn't find any products fitting these filter limits. Try clearing filters or expanding search keywords.
                </p>
                <button
                  onClick={handleClearFilters}
                  className="mt-6 px-6 py-2.5 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-xl shadow-md shadow-primary/10 transition-all"
                >
                  Clear Active Filters
                </button>
              </div>
            ) : (
              // Card Grid
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map(p => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-8 border-t border-gray-100">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className="p-2.5 bg-white border border-gray-100 hover:bg-gray-50 rounded-xl text-text-light disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-xs font-extrabold text-text-dark">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  className="p-2.5 bg-white border border-gray-100 hover:bg-gray-50 rounded-xl text-text-light disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}

          </section>

        </div>
      </div>

      {/* Mobile Drawer Filter Panel */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-sm bg-white h-full overflow-y-auto p-6 flex flex-col justify-between text-left animate-slide-left">
            <div>
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
                <span className="font-extrabold text-sm text-text-dark flex items-center gap-1">
                  <SlidersHorizontal className="w-4 h-4 text-primary" /> Filter Options
                </span>
                <button 
                  onClick={() => setShowMobileFilters(false)}
                  className="p-1 rounded-full hover:bg-gray-100"
                >
                  <X className="w-5 h-5 text-text-light" />
                </button>
              </div>

              {/* Form Content */}
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-text-dark uppercase mb-2">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none"
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-dark uppercase mb-2">Farming Method</label>
                  <select
                    value={organic}
                    onChange={(e) => setOrganic(e.target.value)}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none"
                  >
                    <option value="All">All Methods</option>
                    <option value="true">Organic (Natural)</option>
                    <option value="false">Conventional</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-dark uppercase mb-2">Farmer State</label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none"
                  >
                    {statesList.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-dark uppercase mb-2">Freshness Grade</label>
                  <select
                    value={freshness}
                    onChange={(e) => setFreshness(e.target.value)}
                    className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-2.5 px-3 focus:outline-none"
                  >
                    {freshnessOptions.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-dark uppercase mb-2">Price Limits (₹)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-2 px-3 focus:outline-none"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-xs rounded-xl py-2 px-3 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-8 pt-4 border-t border-gray-100">
              <button
                onClick={() => {
                  handleClearFilters();
                  setShowMobileFilters(false);
                }}
                className="py-3 px-4 border border-gray-200 text-text-dark font-bold text-xs rounded-xl text-center"
              >
                Clear All
              </button>
              <button
                onClick={() => {
                  setCurrentPage(1);
                  fetchProducts();
                  setShowMobileFilters(false);
                }}
                className="py-3 px-4 bg-primary text-white font-bold text-xs rounded-xl text-center shadow-md shadow-primary/10"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-bg-sand flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-3 border-primary/30 border-t-primary animate-spin" />
      </div>
    }>
      <ProductsPageContent />
    </Suspense>
  );
}
