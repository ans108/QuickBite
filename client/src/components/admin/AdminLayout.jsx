import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  UtensilsCrossed,
  ClipboardList,
  Tag,
  Store,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import useBodyScrollLock from '../../hooks/useBodyScrollLock';
import QuickBiteLogo from '../QuickBiteLogo';

const NAV_ITEMS = [
  { to: '/admin', label: 'Menu & Overview', icon: UtensilsCrossed, end: true },
  { to: '/admin/orders', label: 'Live Orders', icon: ClipboardList, end: false },
  { to: '/admin/vouchers', label: 'Promo Vouchers', icon: Tag, end: false },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useBodyScrollLock(sidebarOpen);

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col lg:flex-row overflow-x-clip">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-gray-200 sticky top-0 h-screen">
        <div className="p-5 border-b border-gray-100">
          <Link
            to="/"
            title="Go to QuickBite Menu"
            className="inline-block cursor-pointer hover:opacity-90 transition-opacity"
            data-testid="admin-logo-home-link"
          >
            <QuickBiteLogo size="md" />
          </Link>
          <span className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 text-[#E31837] text-[10px] font-black uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin Panel
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-extrabold uppercase tracking-wide transition-colors ${
                  isActive
                    ? 'bg-[#0078AE] text-white shadow-sm'
                    : 'text-[#1A1A1A] hover:bg-[#F8F9FA] hover:text-[#0078AE]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100 space-y-2">
          <div className="px-3 py-2 rounded-xl bg-[#F8F9FA]">
            <p className="text-xs font-black text-[#1A1A1A] truncate">
              {user?.name || 'Administrator'}
            </p>
            <p className="text-[11px] text-gray-500 truncate">{user?.email || ''}</p>
          </div>

          <Link
            to="/"
            className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wide text-[#0078AE] hover:bg-[#E6F3FA] transition-colors"
            data-testid="admin-view-storefront"
          >
            <Store className="w-4 h-4" />
            View Storefront
          </Link>

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wide text-[#E31837] hover:bg-red-50 transition-colors"
            data-testid="admin-signout-btn"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sticky Topbar + Quick Tab Strip (< lg) */}
      <div className="lg:hidden sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <header className="h-16 px-3 sm:px-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="w-11 h-11 -ml-1.5 rounded-xl text-[#1A1A1A] hover:bg-gray-100 flex items-center justify-center active:scale-95"
              aria-label="Toggle admin menu"
              data-testid="mobile-admin-menu-btn"
            >
              <Menu className="w-6 h-6" />
            </button>
            <Link
              to="/"
              title="Go to QuickBite Menu"
              className="inline-block cursor-pointer hover:opacity-90 transition-opacity shrink-0"
            >
              <QuickBiteLogo size="sm" />
            </Link>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-red-50 text-[#E31837] text-[10px] font-black uppercase">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1 px-2.5 min-h-[38px] rounded-xl bg-[#E6F3FA] text-[#0078AE] text-[11px] font-extrabold uppercase active:scale-95"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Menu</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 px-2.5 min-h-[38px] rounded-xl bg-red-50 text-[#E31837] text-[11px] font-extrabold uppercase active:scale-95"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Quick Mobile Tab Switcher */}
        <nav className="px-3 py-2 border-t border-gray-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl text-xs font-extrabold uppercase whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#0078AE] text-white shadow-sm'
                    : 'bg-[#F8F9FA] text-gray-600 hover:text-[#0078AE]'
                }`
              }
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Mobile Slide-Out Admin Drawer */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex"
          onClick={() => setSidebarOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <aside
            className="w-72 max-w-[85vw] bg-white h-full p-4 flex flex-col justify-between shadow-2xl animate-slide-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <Link
                  to="/"
                  onClick={() => setSidebarOpen(false)}
                  title="Go to QuickBite Menu"
                >
                  <QuickBiteLogo size="sm" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="w-10 h-10 rounded-full bg-[#F8F9FA] text-[#E31837] flex items-center justify-center active:scale-90"
                  aria-label="Close admin menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1.5">
                {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 min-h-[44px] py-3 rounded-xl text-xs font-extrabold uppercase ${
                        isActive ? 'bg-[#0078AE] text-white' : 'text-[#1A1A1A] hover:bg-[#F8F9FA]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="space-y-2 border-t border-gray-100 pt-4">
              <div className="px-3 py-2 rounded-xl bg-[#F8F9FA]">
                <p className="text-xs font-black text-[#1A1A1A] truncate">
                  {user?.name || 'Administrator'}
                </p>
                <p className="text-[11px] text-gray-500 truncate">{user?.email || ''}</p>
              </div>
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2.5 px-4 min-h-[44px] py-2.5 rounded-xl text-xs font-extrabold uppercase text-[#0078AE] hover:bg-[#E6F3FA]"
              >
                <Store className="w-4 h-4" />
                View Storefront
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2.5 px-4 min-h-[44px] py-2.5 rounded-xl text-xs font-extrabold uppercase text-[#E31837] hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="hidden lg:flex h-16 bg-white border-b border-gray-200 px-8 items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-wider text-gray-500">
            QuickBite Management Console
          </h2>
          <div className="flex items-center gap-3 text-xs">
            <span className="font-bold text-[#1A1A1A] mr-2">
              Signed in as <span className="text-[#0078AE]">{user?.name || 'Admin'}</span>
            </span>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#E6F3FA] hover:bg-[#d4ebf7] text-[#0078AE] font-extrabold uppercase transition-colors"
            >
              <Store className="w-3.5 h-3.5" />
              View Storefront
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-[#E31837] font-extrabold uppercase transition-colors"
              data-testid="admin-topbar-signout-btn"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        <main className="flex-1 p-3 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
