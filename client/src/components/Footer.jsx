import { Link } from 'react-router-dom';
import QuickBiteLogo from './QuickBiteLogo';

export default function Footer() {
  return (
    <footer className="bg-[#F8F9FA] border-t border-gray-200 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
        <div>
          <QuickBiteLogo size="sm" />
          <p className="text-xs text-gray-600 mt-3 leading-relaxed max-w-xs">
            Oven-fresh pizzas, creamy pastas, crispy wings &amp; unbeatable deals delivered piping
            hot across Lahore, Karachi &amp; Islamabad.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-[#1A1A1A] mb-3">
            Quick Links
          </h4>
          <ul className="space-y-2 text-xs font-semibold text-gray-600">
            <li>
              <Link to="/" className="hover:text-[#0078AE]">
                Full Menu
              </Link>
            </li>
            <li>
              <Link to="/track" className="hover:text-[#0078AE]">
                Live Order Tracker
              </Link>
            </li>
            <li>
              <Link to="/my-orders" className="hover:text-[#0078AE]">
                My Order History
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-black uppercase tracking-wider text-[#1A1A1A] mb-3">
            Active Promo Codes (Apply in Cart)
          </h4>
          <div className="space-y-2 text-xs">
            <div className="px-3 py-2 rounded-xl bg-white border border-gray-200 flex items-center justify-between">
              <span className="font-black text-[#0078AE]">QUICK20</span>
              <span className="text-gray-500">20% OFF any order</span>
            </div>
            <div className="px-3 py-2 rounded-xl bg-white border border-gray-200 flex items-center justify-between">
              <span className="font-black text-[#E31837]">WELCOME200</span>
              <span className="text-gray-500">Rs. 200 OFF (Min Rs. 800)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 py-4 text-center text-[11px] font-semibold text-gray-500">
        &copy; {new Date().getFullYear()} QuickBite Pakistan. All rights reserved. Cash on Delivery
        available nationwide.
      </div>
    </footer>
  );
}
