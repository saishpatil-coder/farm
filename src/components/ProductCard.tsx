'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { Heart, ShoppingCart, ShieldCheck } from 'lucide-react';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    images: string[];
    category: string;
    price: number;
    unit: string;
    quantityAvailable: number;
    producerId: string;
    producerName: string;
    producerLocation: string;
    freshness: string;
    isOrganic: boolean;
    stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, wishlist, toggleWishlist } = useApp();
  const isWishlisted = wishlist.includes(product.id);
  const isOutOfStock = product.stockStatus === 'Out of Stock';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <div className="group relative bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover-card flex flex-col h-full">
      {/* Product Image */}
      <div className="relative aspect-square w-full bg-gray-50 overflow-hidden">
        <Link href={`/products/${product.id}`} className="block w-full h-full">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </Link>

        {/* Floating Badges */}
        <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 z-10">
          {product.isOrganic && (
            <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase rounded-full badge-organic shadow-sm">
              Organic
            </span>
          )}
          <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full shadow-sm text-white ${
            product.freshness === 'Freshly Harvested' 
              ? 'bg-emerald-600' 
              : 'bg-green-600/80'
          }`}>
            {product.freshness}
          </span>
        </div>

        {/* Wishlist Heart Toggle */}
        <button
          onClick={handleWishlist}
          className={`absolute top-3.5 right-3.5 p-2 rounded-full shadow-md transition-all duration-300 focus:outline-none z-10 ${
            isWishlisted 
              ? 'bg-red-50 text-red-500' 
              : 'bg-white/80 hover:bg-white text-text-light hover:text-red-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-xs flex items-center justify-center z-10">
            <span className="px-4 py-1.5 bg-red-600 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-md">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="p-4 flex flex-col flex-grow text-left">
        <span className="text-[10px] uppercase font-bold tracking-wider text-text-light">
          {product.category}
        </span>
        <h3 className="font-bold text-sm text-text-dark mt-1 line-clamp-1 group-hover:text-primary transition-colors">
          <Link href={`/products/${product.id}`}>{product.name}</Link>
        </h3>

        {/* Farmer Info */}
        <div className="flex items-center gap-1 mt-2 text-xs text-text-light">
          <span className="font-semibold text-text-dark flex items-center gap-0.5">
            🧑‍🌾 {product.producerName}
            <span title="Verified Farmer"><ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /></span>
          </span>
          <span className="text-gray-300">•</span>
          <span className="truncate">{product.producerLocation}</span>
        </div>

        {/* Pricing / Stock */}
        <div className="mt-4 flex items-end justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-text-light font-medium">Price</span>
            <div className="flex items-baseline gap-0.5">
              <span className="text-base font-extrabold text-primary">₹{product.price}</span>
              <span className="text-xs text-text-light">/{product.unit}</span>
            </div>
          </div>
          
          <div className="flex flex-col items-end">
            <span className={`text-[10px] font-bold ${
              product.quantityAvailable <= 10 ? 'text-amber-600' : 'text-emerald-700'
            }`}>
              {product.quantityAvailable} left
            </span>
            <span className="text-[9px] text-text-light">Direct Farm Price</span>
          </div>
        </div>

        {/* Card Footer Button */}
        <div className="mt-4 pt-3 border-t border-gray-50">
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-bold transition-all shadow-sm ${
              isOutOfStock
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-primary hover:bg-primary-hover text-white'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
