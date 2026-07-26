'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, AlertTriangle, Info as InfoIcon } from 'lucide-react';

export interface CartItem {
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
  unit: string;
  producerId: string;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: 'producer' | 'consumer' | 'admin';
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: string;
}

interface AppContextType {
  user: UserSession | null;
  profile: any | null;
  cart: CartItem[];
  wishlist: string[];
  notifications: AppNotification[];
  unreadNotifCount: number;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; user?: UserSession; error?: string }>;
  register: (details: any) => Promise<{ success: boolean; user?: UserSession; error?: string }>;
  logout: () => Promise<void>;
  addToCart: (product: any, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  refreshUser: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  triggerToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const router = useRouter();

  // Load user session on mount
  const refreshUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        setProfile(data.profile);
        if (data.user.role === 'consumer' && data.profile) {
          setWishlist(data.profile.wishlist || []);
        }
        // Fetch notifications
        fetchNotifications();
      } else {
        setUser(null);
        setProfile(null);
        setNotifications([]);
      }
    } catch (error) {
      console.error('Error refreshing user session:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (data.notifications) {
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  useEffect(() => {
    refreshUser();
    // Load cart from localStorage
    const savedCart = localStorage.getItem('agri_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        localStorage.removeItem('agri_cart');
      }
    }
  }, []);

  // Persist cart
  useEffect(() => {
    if (cart.length > 0) {
      localStorage.setItem('agri_cart', JSON.stringify(cart));
    } else {
      localStorage.removeItem('agri_cart');
    }
  }, [cart]);

  // Toast handler
  const triggerToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Auth Operations
  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        await refreshUser();
        triggerToast(`Welcome back, ${data.user.name}!`, 'success');
        return { success: true, user: data.user };
      } else {
        return { success: false, error: data.error || 'Invalid credentials. Please try again.' };
      }
    } catch (error) {
      return { success: false, error: 'Network error. Please check your connection and try again.' };
    }
  };

  const register = async (details: any) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details)
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        await refreshUser();
        triggerToast('Account created successfully! Welcome to FarmaDirect.', 'success');
        return { success: true, user: data.user };
      } else {
        return { success: false, error: data.error || 'Failed to create account.' };
      }
    } catch (error) {
      return { success: false, error: 'Network error. Please check your connection and try again.' };
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setProfile(null);
      setNotifications([]);
      setCart([]);
      localStorage.removeItem('agri_cart');
      triggerToast('Logged out successfully', 'info');
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Cart Operations
  const addToCart = (product: any, quantity: number) => {
    setCart(prevCart => {
      const existingItemIndex = prevCart.findIndex(item => item.productId === product.id);
      if (existingItemIndex > -1) {
        const updatedCart = [...prevCart];
        const newQty = updatedCart[existingItemIndex].quantity + quantity;
        if (newQty > product.quantityAvailable) {
          triggerToast(`Cannot add. Only ${product.quantityAvailable} units available.`, 'error');
          return prevCart;
        }
        updatedCart[existingItemIndex].quantity = newQty;
        triggerToast(`Updated quantity for ${product.name}`, 'success');
        return updatedCart;
      } else {
        if (quantity > product.quantityAvailable) {
          triggerToast(`Cannot add. Only ${product.quantityAvailable} units available.`, 'error');
          return prevCart;
        }
        triggerToast(`${product.name} added to cart`, 'success');
        return [...prevCart, {
          productId: product.id,
          productName: product.name,
          productImage: product.images[0],
          quantity,
          price: product.price,
          unit: product.unit,
          producerId: product.producerId
        }];
      }
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.productId !== productId));
    triggerToast('Item removed from cart', 'info');
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('agri_cart');
  };

  // Wishlist Operations
  const toggleWishlist = async (productId: string) => {
    if (!user) {
      triggerToast('Please log in to save items to wishlist', 'info');
      return;
    }
    
    let updatedWishlist = [...wishlist];
    if (updatedWishlist.includes(productId)) {
      updatedWishlist = updatedWishlist.filter(id => id !== productId);
      triggerToast('Removed from wishlist', 'info');
    } else {
      updatedWishlist.push(productId);
      triggerToast('Added to wishlist', 'success');
    }
    
    setWishlist(updatedWishlist);

    // Save to profile
    if (user.role === 'consumer') {
      try {
        await fetch('/api/auth/me', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ wishlist: updatedWishlist })
        });
      } catch (error) {
        console.error('Failed to sync wishlist to backend:', error);
      }
    }
  };

  // Notification Operations
  const markNotificationRead = async (id: string) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId: id })
      });
      const data = await res.json();
      if (data.notifications) {
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error('Failed to mark notification read:', error);
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true })
      });
      const data = await res.json();
      if (data.notifications) {
        setNotifications(data.notifications);
        triggerToast('All notifications marked as read', 'success');
      }
    } catch (error) {
      console.error('Failed to mark all notifications read:', error);
    }
  };

  const unreadNotifCount = notifications.filter(n => !n.isRead).length;

  return (
    <AppContext.Provider value={{
      user,
      profile,
      cart,
      wishlist,
      notifications,
      unreadNotifCount,
      loading,
      login,
      register,
      logout,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      toggleWishlist,
      refreshUser,
      markNotificationRead,
      markAllNotificationsRead,
      triggerToast,
      toast
    }}>
      {children}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-2xl border border-white/20 glassmorphism animate-bounce-short">
          {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
          {toast.type === 'error' && <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />}
          {toast.type === 'info' && <InfoIcon className="w-5 h-5 text-blue-600 shrink-0" />}
          <span className="text-xs font-bold text-text-dark">{toast.message}</span>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
