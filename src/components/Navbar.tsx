'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { 
  ShoppingBag, 
  Heart, 
  Bell, 
  User, 
  LogOut, 
  LayoutDashboard, 
  Search, 
  Menu, 
  X,
  CheckCircle,
  AlertCircle,
  Info,
  ChevronDown
} from 'lucide-react';

export default function Navbar() {
  const { user, cart, wishlist, notifications, unreadNotifCount, logout, markNotificationRead, markAllNotificationsRead } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const router = useRouter();


  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?query=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'producer') return '/producer-dashboard';
    return '/buyer-dashboard';
  };

  return (
    <header className="sticky top-0 z-40 w-full glassmorphism shadow-sm border-b border-primary/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-md shadow-primary/20 group-hover:scale-105 transition-transform duration-300">
                <span className="font-bold text-lg">🌾</span>
              </div>
              <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                FarmaDirect
              </span>
            </Link>
          </div>

          {/* Navigation Links (Desktop) */}
          <nav className="hidden md:flex space-x-8 text-sm font-medium">
            <Link href="/" className="text-text-dark hover:text-primary transition-colors">
              Home
            </Link>
            <Link href="/products" className="text-text-dark hover:text-primary transition-colors">
              Browse Products
            </Link>
            <Link href="/products?organic=true" className="text-text-dark hover:text-primary transition-colors">
              Organic
            </Link>
          </nav>

          {/* Search Bar (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <form onSubmit={handleSearch} className="relative w-full">
              <input
                type="text"
                placeholder="Search fresh vegetables, fruits, grains..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-sm rounded-full py-2.5 pl-4 pr-10 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all duration-300"
              />
              <button type="submit" className="absolute right-3.5 top-3 text-text-light hover:text-primary transition-colors">
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Action Icons (Desktop) */}
          <div className="hidden md:flex items-center space-x-5">
            {/* Wishlist */}
            <Link href="/buyer-dashboard?tab=wishlist" className="relative p-2 text-text-light hover:text-primary hover:bg-primary-light rounded-full transition-all duration-300" title="Wishlist">
              <Heart className="w-5.5 h-5.5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-secondary text-white text-[10px] font-bold flex items-center justify-center rounded-full border border-white">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Shopping Cart */}
            <Link href="/cart" className="relative p-2 text-text-light hover:text-primary hover:bg-primary-light rounded-full transition-all duration-300" title="Shopping Cart">
              <ShoppingBag className="w-5.5 h-5.5" />
              {cart.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary text-white text-[10px] font-bold flex items-center justify-center rounded-full border border-white">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </Link>

            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowUserMenu(false);
                }}
                className="relative p-2 text-text-light hover:text-primary hover:bg-primary-light rounded-full transition-all duration-300 focus:outline-none"
                title="Notifications"
              >
                <Bell className="w-5.5 h-5.5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border border-white">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 text-left">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
                    <span className="font-bold text-sm text-text-dark">Notifications</span>
                    {unreadNotifCount > 0 && (
                      <button 
                        onClick={() => markAllNotificationsRead()}
                        className="text-xs text-primary hover:text-secondary font-semibold focus:outline-none"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="py-8 text-center text-xs text-text-light">
                        No notifications yet
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => !n.isRead && markNotificationRead(n.id)}
                          className={`px-4 py-3 border-b border-gray-50 flex items-start gap-2.5 hover:bg-gray-50 transition-colors cursor-pointer ${!n.isRead ? 'bg-primary-light/30' : ''}`}
                        >
                          <div className="mt-0.5">
                            {n.type === 'success' && <CheckCircle className="w-4 h-4 text-emerald-600" />}
                            {n.type === 'error' && <AlertCircle className="w-4 h-4 text-red-500" />}
                            {n.type === 'warning' && <AlertCircle className="w-4 h-4 text-amber-500" />}
                            {n.type === 'info' && <Info className="w-4 h-4 text-blue-500" />}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-text-dark">{n.title}</p>
                            <p className="text-[11px] text-text-light leading-relaxed mt-0.5">{n.message}</p>
                            <span className="text-[9px] text-text-light/70 mt-1 block">
                              {new Date(n.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile / Menu */}
            <div className="relative">
              {user ? (
                <button
                  onClick={() => {
                    setShowUserMenu(!showUserMenu);
                    setShowNotifications(false);
                  }}
                  className="flex items-center gap-1.5 focus:outline-none text-text-light hover:text-primary transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <Link href="/auth/login" className="text-sm font-semibold text-text-dark hover:text-primary transition-colors">
                    Login
                  </Link>
                  <Link href="/auth/register" className="text-sm font-semibold text-white bg-primary hover:bg-primary-hover px-4 py-2 rounded-full transition-all shadow-sm">
                    Register
                  </Link>
                </div>
              )}

              {user && showUserMenu && (
                <div className="absolute right-0 mt-3 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 text-left">
                  <div className="px-4 py-2.5 border-b border-gray-100">
                    <p className="text-xs font-bold text-text-dark truncate">{user.name}</p>
                    <p className="text-[10px] text-text-light truncate">{user.email}</p>
                    <span className="inline-block px-2 py-0.5 text-[9px] font-bold rounded bg-primary-light text-primary capitalize mt-1.5">
                      {user.role}
                    </span>
                  </div>
                  <Link 
                    href={getDashboardLink()} 
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-xs text-text-dark hover:bg-gray-50 transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-text-light" />
                    Dashboard
                  </Link>
                  <Link 
                    href="/profile" 
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-xs text-text-dark hover:bg-gray-50 transition-colors"
                  >
                    <User className="w-4 h-4 text-text-light" />
                    My Profile
                  </Link>
                  <button 
                    onClick={() => {
                      setShowUserMenu(false);
                      logout();
                    }}
                    className="w-full border-t border-gray-50 flex items-center gap-2 px-4 py-2.5 text-xs text-red-600 hover:bg-red-50 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Hamburger Menu (Mobile) */}
          <div className="md:hidden flex items-center gap-3">
            <Link href="/cart" className="relative p-2 text-text-light" title="Cart">
              <ShoppingBag className="w-5.5 h-5.5" />
              {cart.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary text-white text-[10px] font-bold flex items-center justify-center rounded-full border border-white">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </Link>
            <button 
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="p-2 text-text-light hover:text-primary transition-colors focus:outline-none"
            >
              {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Panel */}
      {showMobileMenu && (
        <div className="md:hidden bg-white border-b border-gray-100 px-4 py-4 space-y-4 animate-fade-in text-left">
          <form onSubmit={handleSearch} className="relative w-full">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-sand/40 border border-text-light/20 text-text-dark text-sm rounded-full py-2 pl-4 pr-10 focus:outline-none focus:border-primary/50"
            />
            <button type="submit" className="absolute right-3 top-2.5 text-text-light">
              <Search className="w-4 h-4" />
            </button>
          </form>

          <nav className="flex flex-col space-y-3 font-medium text-sm">
            <Link href="/" onClick={() => setShowMobileMenu(false)} className="text-text-dark hover:text-primary py-1">
              Home
            </Link>
            <Link href="/products" onClick={() => setShowMobileMenu(false)} className="text-text-dark hover:text-primary py-1">
              Browse Products
            </Link>
            <Link href="/products?organic=true" onClick={() => setShowMobileMenu(false)} className="text-text-dark hover:text-primary py-1">
              Organic Products
            </Link>
            {user ? (
              <>
                <Link href={getDashboardLink()} onClick={() => setShowMobileMenu(false)} className="text-text-dark hover:text-primary py-1 flex items-center gap-2">
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>
                <Link href="/profile" onClick={() => setShowMobileMenu(false)} className="text-text-dark hover:text-primary py-1 flex items-center gap-2">
                  <User className="w-4 h-4" /> My Profile
                </Link>
                <button 
                  onClick={() => {
                    setShowMobileMenu(false);
                    logout();
                  }}
                  className="text-red-600 font-semibold py-1 flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link href="/auth/login" onClick={() => setShowMobileMenu(false)} className="text-center text-sm font-semibold text-text-dark hover:text-primary py-2 border border-gray-200 rounded-full">
                  Login
                </Link>
                <Link href="/auth/register" onClick={() => setShowMobileMenu(false)} className="text-center text-sm font-semibold text-white bg-primary hover:bg-primary-hover py-2 rounded-full shadow-sm">
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
