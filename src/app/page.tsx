import React from 'react';
import Link from 'next/link';
import { ensureDbConnectedAndSeeded } from '@/lib/db';
import { 
  Product as ProductModel, 
  ProducerProfile as ProducerProfileModel 
} from '@/lib/models';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { ShieldCheck, ChevronRight, Sprout, Star } from 'lucide-react';

export default async function HomePage() {
  await ensureDbConnectedAndSeeded();
  
  // Fetch featured products (first 4)
  const featuredProductsDocs = await ProductModel.find({}).limit(4);
  const featuredProducts = featuredProductsDocs.map(d => d.toObject());

  // Fetch organic products (first 4)
  const organicProductsDocs = await ProductModel.find({ isOrganic: true }).limit(4);
  const organicProducts = organicProductsDocs.map(d => d.toObject());

  // Fetch newly added (sorted by harvestDate desc, first 4)
  const newlyAddedDocs = await ProductModel.find({}).sort({ harvestDate: -1 }).limit(4);
  const newlyAdded = newlyAddedDocs.map(d => d.toObject());

  // Fetch verified producers (first 3)
  const verifiedFarmersDocs = await ProducerProfileModel.find({ verificationStatus: 'Verified' }).limit(3);
  const verifiedFarmers = verifiedFarmersDocs.map(d => d.toObject());

  const categories = [
    { name: 'Vegetables', icon: '🥦', color: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
    { name: 'Fruits', icon: '🍎', color: 'bg-red-50 text-red-700 border-red-100' },
    { name: 'Grains', icon: '🌾', color: 'bg-amber-50 text-amber-700 border-amber-100' },
    { name: 'Pulses', icon: '🫘', color: 'bg-yellow-50 text-yellow-700 border-yellow-100' },
    { name: 'Dairy', icon: '🥛', color: 'bg-blue-50 text-blue-700 border-blue-100' },
    { name: 'Spices', icon: '🌶️', color: 'bg-orange-50 text-orange-700 border-orange-100' },
    { name: 'Flowers', icon: '🌻', color: 'bg-pink-50 text-pink-700 border-pink-100' },
    { name: 'Organic Products', icon: '🍃', color: 'bg-green-50 text-green-700 border-green-100' }
  ];

  const testimonials = [
    {
      name: "Rajesh Joshi",
      role: "Consumer, Mumbai",
      quote: "FarmaDirect has completely changed how we buy vegetables. The tomatoes and mangoes taste like they were just picked. Delivery is prompt and we know exactly which farmer we are supporting.",
      rating: 5
    },
    {
      name: "Dr. Meera Sen",
      role: "Nutritionist, Delhi",
      quote: "Finding genuine chemical-free dairy and pulses was hard until I started ordering Sunita Devi apples and Baldev Singh organic lentils. High quality, direct, and completely transparent.",
      rating: 5
    },
    {
      name: "Amit Patil",
      role: "Restaurant Owner, Pune",
      quote: "We buy organic spices and grains in bulk directly from Ramesh Kumar. The quality is consistent, prices are fairer since we bypassed middlemen, and invoice logs are clean.",
      rating: 5
    }
  ];

  return (
    <>
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-primary text-white py-24 sm:py-32">
        {/* Decorative background shapes */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(76,154,42,0.15),transparent)] pointer-events-none" />
        <div className="absolute -bottom-48 left-0 right-0 h-48 bg-gradient-to-t from-bg-sand to-transparent pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-accent mb-6 animate-pulse">
              <Sprout className="w-4 h-4" /> Direct Producer-to-Consumer Marketplace
            </div>
            
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
              Fresh from Farms, <br />
              <span className="text-accent">Direct to Your Doorstep.</span>
            </h1>
            
            <p className="mt-6 text-lg text-primary-light/80 leading-relaxed max-w-xl">
              Eliminate middle-agents. Connect directly with verified Indian farmers. Get fresh organic crops, fruits, whole grains, dairy, and spices at honest prices.
            </p>

            {/* CTAs */}
            <div className="mt-10 flex flex-wrap gap-4">
              <Link 
                href="/products" 
                className="bg-accent hover:bg-accent-hover text-primary font-bold px-8 py-4 rounded-full shadow-lg transition-all transform hover:-translate-y-0.5 duration-300 text-sm"
              >
                Shop Fresh Produce
              </Link>
              <Link 
                href="/auth/register?role=producer" 
                className="bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold px-8 py-4 rounded-full transition-all duration-300 text-sm"
              >
                Sell as a Farmer
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-left">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-text-dark">Browse by Category</h2>
            <p className="text-xs text-text-light mt-1">Explore our range of premium agricultural products</p>
          </div>
          <Link href="/products" className="text-xs font-bold text-primary hover:text-secondary flex items-center gap-0.5 group">
            View All <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {categories.map((cat, idx) => (
            <Link 
              key={idx}
              href={`/products?category=${encodeURIComponent(cat.name)}`}
              className={`flex flex-col items-center justify-center p-5 rounded-2xl border transition-all duration-300 hover:scale-102 hover:shadow-md ${cat.color}`}
            >
              <span className="text-3xl mb-3">{cat.icon}</span>
              <span className="text-xs font-extrabold text-center tracking-tight truncate w-full">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-white/50 border-y border-gray-100 py-16 text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-extrabold text-text-dark">Featured Products</h2>
              <p className="text-xs text-text-light mt-1">Directly sourced top-performing agricultural items</p>
            </div>
            <Link href="/products" className="text-xs font-bold text-primary hover:text-secondary flex items-center gap-0.5 group">
              See More <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map(p => (
              <ProductCard key={p.id} product={p as any} />
            ))}
          </div>
        </div>
      </section>

      {/* Organic Products Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-left">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-text-dark">100% Certified Organic</h2>
            <p className="text-xs text-text-light mt-1">Grown naturally without harmful chemical pesticides</p>
          </div>
          <Link href="/products?organic=true" className="text-xs font-bold text-primary hover:text-secondary flex items-center gap-0.5 group">
            See More Organic <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {organicProducts.map(p => (
            <ProductCard key={p.id} product={p as any} />
          ))}
        </div>
      </section>

      {/* Newly Harvested */}
      <section className="bg-primary-light/10 border-y border-primary/5 py-16 text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-extrabold text-text-dark">Newly Harvested</h2>
              <p className="text-xs text-text-light mt-1">Dispatched immediately after harvesting from fields</p>
            </div>
            <Link href="/products?sort=newest" className="text-xs font-bold text-primary hover:text-secondary flex items-center gap-0.5 group">
              See Fresh Arrivals <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newlyAdded.map(p => (
              <ProductCard key={p.id} product={p as any} />
            ))}
          </div>
        </div>
      </section>

      {/* Verified Farmers Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-left">
        <div className="mb-10">
          <h2 className="text-2xl font-extrabold text-text-dark">Meet Our Verified Farmers</h2>
          <p className="text-xs text-text-light mt-1">Supporting local farming communities across regions</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {verifiedFarmers.map(farmer => (
            <div 
              key={farmer.userId}
              className="bg-white rounded-3xl p-6 border border-gray-100 hover-card flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4">
                  <img 
                    src={farmer.profilePicture} 
                    alt={farmer.fullName}
                    className="w-16 h-16 rounded-full object-cover border-2 border-primary/10 shadow-sm"
                  />
                  <div>
                    <h3 className="font-extrabold text-base text-text-dark flex items-center gap-1.5">
                      {farmer.fullName}
                      <span title="Verified Producer"><ShieldCheck className="w-4.5 h-4.5 text-emerald-600" /></span>
                    </h3>
                    <p className="text-xs text-text-light font-semibold">
                      📍 {farmer.village}, {farmer.state}
                    </p>
                  </div>
                </div>
                
                <p className="mt-4 text-xs text-text-light leading-relaxed line-clamp-3">
                  "{farmer.farmDescription}"
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2.5 py-3.5 border-y border-gray-50 text-xs">
                  <div>
                    <span className="text-[10px] text-text-light uppercase tracking-wider block">Experience</span>
                    <span className="font-bold text-text-dark">{farmer.farmingExperience} Years</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-text-light uppercase tracking-wider block">Rating</span>
                    <span className="font-bold text-text-dark flex items-center gap-0.5">
                      ⭐ {farmer.ratings} ({farmer.reviewsCount})
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <Link 
                  href={`/products?producerId=${farmer.userId}`}
                  className="w-full block text-center py-2.5 px-4 bg-primary-light hover:bg-primary-light/75 text-primary font-bold text-xs rounded-xl transition-all"
                >
                  View Farmer Listings
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="bg-white border-t border-gray-100 py-16 text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl font-extrabold text-text-dark">Customer Reviews</h2>
            <p className="text-xs text-text-light mt-1.5">What buyers say about direct agricultural shipping</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div key={idx} className="bg-bg-sand/40 rounded-3xl p-6 border border-gray-100 flex flex-col justify-between">
                <div>
                  <div className="flex gap-0.5 mb-4 text-amber-500">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4.5 h-4.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs italic text-text-dark/90 leading-relaxed">
                    "{t.quote}"
                  </p>
                </div>
                
                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-extrabold text-xs">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-text-dark">{t.name}</h4>
                    <p className="text-[10px] text-text-light font-semibold">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
