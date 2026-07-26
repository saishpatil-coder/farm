import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-primary text-white mt-auto pt-16 pb-8 border-t border-primary-hover">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Logo and Tagline */}
          <div className="space-y-4 text-left">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl font-bold tracking-tight">🌾 FarmaDirect</span>
            </Link>
            <p className="text-xs text-primary-light/80 leading-relaxed max-w-sm">
              Connecting local farmers directly with buyers. We eliminate middle-agents to ensure farmers earn fair market prices while buyers receive fresher, healthier harvest crops.
            </p>
            <div className="flex space-x-3 text-sm">
              <span>🇮🇳</span>
              <span className="text-[11px] text-primary-light/60">Grown locally, delivered fresh.</span>
            </div>
          </div>

          {/* Categories */}
          <div className="text-left space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-accent">Categories</h3>
            <ul className="space-y-2.5 text-xs text-primary-light/80">
              <li>
                <Link href="/products?category=Vegetables" className="hover:text-white hover:underline transition-colors">
                  Fresh Vegetables
                </Link>
              </li>
              <li>
                <Link href="/products?category=Fruits" className="hover:text-white hover:underline transition-colors">
                  Orchard Fruits
                </Link>
              </li>
              <li>
                <Link href="/products?category=Grains" className="hover:text-white hover:underline transition-colors">
                  Whole Grains & Rice
                </Link>
              </li>
              <li>
                <Link href="/products?category=Spices" className="hover:text-white hover:underline transition-colors">
                  Earthy Spices
                </Link>
              </li>
              <li>
                <Link href="/products?category=Dairy" className="hover:text-white hover:underline transition-colors">
                  Farm Dairy Products
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="text-left space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-accent">Quick Links</h3>
            <ul className="space-y-2.5 text-xs text-primary-light/80">
              <li>
                <Link href="/products" className="hover:text-white hover:underline transition-colors">
                  Browse All Products
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-white hover:underline transition-colors">
                  My Profile
                </Link>
              </li>
              <li>
                <Link href="/auth/register?role=producer" className="hover:text-white hover:underline transition-colors">
                  Sell as a Farmer
                </Link>
              </li>
              <li>
                <Link href="/buyer-dashboard" className="hover:text-white hover:underline transition-colors">
                  Track My Orders
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white hover:underline transition-colors">
                  Admin Verification Panel
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="text-left space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-accent">Contact Details</h3>
            <p className="text-xs text-primary-light/80 leading-relaxed">
              FarmaDirect Ltd.<br />
              Krishi Bhawan Lane, Block C<br />
              New Delhi, Delhi 110001
            </p>
            <div className="space-y-1.5 text-xs text-primary-light/95 font-semibold">
              <p>📞 Phone: +91 11-2300-8800</p>
              <p>✉️ Email: support@farmadirect.in</p>
              <p>🌐 Hours: Mon-Sat, 9AM - 6PM</p>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-primary-hover flex flex-col md:flex-row items-center justify-between text-xs text-primary-light/60">
          <p>© {new Date().getFullYear()} FarmaDirect. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-white transition-colors cursor-pointer">Terms of Service</span>
            <span className="hover:text-white transition-colors cursor-pointer">Farmer Guidelines</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
