import { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  User,
  ChevronDown,
  LogOut,
  ClipboardList,
  ShieldCheck,
  X,
  Menu as MenuIcon,
  ArrowRight,
  UtensilsCrossed,
  Percent,
  Truck,
} from 'lucide-react';
import { FALLBACK_FOOD_IMAGE, formatPKR } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import useBodyScrollLock from '../hooks/useBodyScrollLock';
import QuickBiteLogo from './QuickBiteLogo';

export default function Navbar({
  searchQuery = '',
  onSearchChange,
  onJumpSection,
  menuItems = [],
  onSelectSearchItem,
}) {
  const { user, isAdmin, logout } = useAuth();
  const { itemCount, openCart } = useCart();
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const dropdownRef = useRef(null);
  const searchBoxRef = useRef(null);
  const searchInputRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useBodyScrollLock(mobileMenuOpen);

  useEffect(() => {
    setAccountOpen(false);
    setMobileMenuOpen(false);
    setSearchFocused(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !Array.isArray(menuItems)) return [];
    return menuItems.filter(
      (item) =>
        item.name?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.subCategory?.toLowerCase().includes(q)
    );
  }, [menuItems, searchQuery]);

  const topSearchResults = useMemo(() => searchMatches.slice(0, 5), [searchMatches]);
  const showSearchDropdown = searchFocused && searchQuery.trim().length > 0;

  const handleNavSection = (sectionId) => {
    setMobileMenuOpen(false);
    if (onSearchChange && searchQuery) {
      onSearchChange('');
    }
    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: sectionId } });
      return;
    }
    if (onJumpSection) {
      onJumpSection(sectionId);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLogoClick = () => {
    setSearchFocused(false);
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    if (onSearchChange) {
      onSearchChange('');
    }
  };

  const handleSearchInput = (value) => {
    if (onSearchChange) {
      onSearchChange(value);
    }
    if (value.trim() && location.pathname !== '/') {
      navigate('/');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchFocused(false);
    setMobileSearchOpen(false);
    searchInputRef.current?.blur();
    if (location.pathname !== '/') {
      navigate('/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePickItem = (item) => {
    setSearchFocused(false);
    setMobileSearchOpen(false);
    searchInputRef.current?.blur();
    if (onSelectSearchItem) {
      onSelectSearchItem(item);
    }
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Escape') {
      setSearchFocused(false);
      setMobileSearchOpen(false);
      searchInputRef.current?.blur();
    }
  };

  const handleToggleMobileSearch = () => {
    setMobileSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => {
          searchInputRef.current?.focus();
          setSearchFocused(true);
        }, 60);
      } else {
        setSearchFocused(false);
      }
      return next;
    });
  };

  const handleNavigateFromDropdown = (targetPath) => {
    setAccountOpen(false);
    setMobileMenuOpen(false);
    navigate(targetPath);
  };

  const handleSignOut = () => {
    setAccountOpen(false);
    setMobileMenuOpen(false);
    logout();
  };

  const getDisplayPrice = (item) => {
    if (Array.isArray(item.options) && item.options.length > 0) {
      return Math.min(...item.options.map((o) => Number(o.price) || item.basePrice));
    }
    return item.basePrice;
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 h-16 w-full bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-full relative flex items-center justify-between gap-2">
          {/* Left Section: Hamburger (< md), Desktop Nav Links, Mobile Logo (< lg) */}
          <div className="flex items-center gap-2 sm:gap-3 lg:gap-6 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-11 h-11 -ml-1.5 rounded-xl flex items-center justify-center text-[#1A1A1A] hover:bg-gray-100 active:scale-95 transition-transform"
              aria-label="Open navigation menu"
              data-testid="mobile-menu-button"
            >
              <MenuIcon className="w-6 h-6" />
            </button>

            <nav className="hidden lg:flex items-center gap-6 text-[13px] font-extrabold tracking-wide uppercase">
              <button
                type="button"
                onClick={() => handleNavSection('menu-section')}
                className={`transition-colors hover:text-[#0078AE] whitespace-nowrap py-2 ${
                  location.pathname === '/' ? 'text-[#0078AE]' : 'text-[#1A1A1A]'
                }`}
              >
                MENU
              </button>
              <Link
                to="/track"
                className={`transition-colors hover:text-[#0078AE] whitespace-nowrap py-2 ${
                  location.pathname.startsWith('/track') ? 'text-[#0078AE]' : 'text-[#1A1A1A]'
                }`}
              >
                TRACK ORDER
              </Link>
              <button
                type="button"
                onClick={() => handleNavSection('category-DEALS')}
                className="text-[#E31837] hover:text-[#C1122D] transition-colors whitespace-nowrap py-2"
              >
                DEALS
              </button>
            </nav>

            {/* Compact Logo on Mobile / Tablet (< lg) */}
            <Link
              to="/"
              onClick={handleLogoClick}
              className="lg:hidden hover:opacity-95 transition-opacity shrink-0"
              data-testid="navbar-logo-mobile"
            >
              <QuickBiteLogo size="sm" />
            </Link>
          </div>

          {/* Exact Centered Logo on Desktop (lg+) */}
          <Link
            to="/"
            onClick={handleLogoClick}
            className="hidden lg:inline-flex lg:absolute lg:left-1/2 lg:-translate-x-1/2 hover:opacity-95 transition-opacity"
            data-testid="navbar-logo-desktop"
          >
            <QuickBiteLogo size="md" />
          </Link>

          {/* Right Section: Mobile Search Toggle, Single Search Bar (Desktop inline / Mobile full-width row), Cart Pill, Account */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Mobile Search Toggle (< lg) */}
            <button
              type="button"
              onClick={handleToggleMobileSearch}
              className={`lg:hidden w-10 h-10 rounded-full flex items-center justify-center transition-colors active:scale-95 ${
                mobileSearchOpen || searchQuery.trim()
                  ? 'bg-[#0078AE] text-white'
                  : 'bg-[#F8F9FA] text-[#1A1A1A] hover:bg-gray-200'
              }`}
              aria-label="Toggle search"
              data-testid="mobile-search-toggle"
            >
              {mobileSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>

            {/* Single Responsive Search Container */}
            <div
              ref={searchBoxRef}
              className={
                mobileSearchOpen
                  ? 'block fixed top-16 left-0 right-0 z-50 bg-white border-b border-gray-200 px-3 py-2.5 shadow-md lg:static lg:inset-auto lg:border-0 lg:p-0 lg:shadow-none lg:bg-transparent'
                  : 'hidden lg:block lg:relative'
              }
            >
              <form onSubmit={handleSearchSubmit}>
                <div className="flex items-center bg-[#F8F9FA] border border-gray-200 focus-within:border-[#0078AE] focus-within:bg-white rounded-full px-3.5 py-2 lg:py-1.5 w-full lg:w-44 xl:w-52 transition-colors">
                  <Search className="w-4 h-4 text-[#0078AE] shrink-0" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setSearchFocused(true);
                      handleSearchInput(e.target.value);
                    }}
                    onKeyDown={handleSearchKeyDown}
                    placeholder="Search food..."
                    aria-label="Search food"
                    className="bg-transparent text-base sm:text-sm text-[#1A1A1A] placeholder:text-gray-400 outline-none px-2 w-full min-w-0"
                    data-testid="navbar-search-input"
                  />
                  {searchQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        handleSearchInput('');
                        setSearchFocused(false);
                      }}
                      className="text-gray-400 hover:text-[#E31837] shrink-0 p-1 active:scale-95"
                      aria-label="Clear search"
                      data-testid="navbar-search-clear"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </form>

              {/* Live Instant Search Dropdown */}
              {showSearchDropdown && (
                <div
                  className="absolute left-3 right-3 lg:left-auto lg:right-0 mt-2 lg:w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-[70] animate-fade-up"
                  data-testid="navbar-search-dropdown"
                >
                  {topSearchResults.length === 0 ? (
                    <div className="p-4 text-center">
                      <p className="text-xs font-bold text-gray-600">
                        No dishes matched &ldquo;{searchQuery.trim()}&rdquo;
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
                        {topSearchResults.map((item) => (
                          <button
                            key={item._id}
                            type="button"
                            onClick={() => handlePickItem(item)}
                            className="w-full p-3 flex items-center gap-3 text-left hover:bg-[#F8F9FA] active:bg-gray-100 transition-colors min-h-[60px]"
                            data-testid={`search-dropdown-item-${item._id}`}
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              onError={(e) => {
                                e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                              }}
                              className="w-11 h-11 rounded-xl object-cover border border-gray-200 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-extrabold uppercase text-[#1A1A1A] truncate">
                                {item.name}
                              </p>
                              <div className="flex items-center justify-between gap-2 mt-1">
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#E6F3FA] text-[#0078AE]">
                                  {item.category}
                                </span>
                                <span className="text-xs font-black text-[#0078AE]">
                                  {formatPKR(getDisplayPrice(item))}
                                </span>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="w-full px-4 py-3 bg-[#F8F9FA] hover:bg-[#E6F3FA] border-t border-gray-200 text-xs font-extrabold text-[#0078AE] flex items-center justify-center gap-1.5 transition-colors min-h-[44px]"
                        data-testid="search-see-all-btn"
                      >
                        <span>See all {searchMatches.length} results</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Cart Button Pill */}
            <button
              type="button"
              onClick={openCart}
              className="flex items-center gap-1.5 px-3 sm:px-3.5 min-h-[40px] rounded-full bg-[#E6F3FA] hover:bg-[#d4ebf7] text-[#0078AE] font-extrabold text-xs sm:text-sm transition-all active:scale-95 whitespace-nowrap"
              data-testid="cart-button"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="sm:hidden font-black">{itemCount}</span>
              <span className="hidden sm:inline">
                {itemCount} {itemCount === 1 ? 'Item' : 'Items'}
              </span>
            </button>

            {/* My Account / Sign In */}
            <div className="relative" ref={dropdownRef}>
              {user ? (
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[40px] rounded-full border border-gray-200 hover:border-[#0078AE] text-xs font-extrabold uppercase tracking-wide text-[#1A1A1A] transition-all active:scale-95 whitespace-nowrap"
                  data-testid="account-menu-button"
                >
                  <User className="w-4 h-4 text-[#0078AE]" />
                  <span className="hidden xl:inline max-w-[100px] truncate">{user.name}</span>
                  <span className="xl:hidden hidden sm:inline">ACCOUNT</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                </button>
              ) : (
                <Link
                  to="/signin"
                  className="flex items-center gap-1.5 px-3 sm:px-3.5 min-h-[40px] rounded-full bg-[#0078AE] hover:bg-[#006290] text-white text-xs font-extrabold uppercase tracking-wide transition-all active:scale-95 whitespace-nowrap"
                  data-testid="my-account-login-button"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">MY ACCOUNT</span>
                </Link>
              )}

              {accountOpen && user && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-[60] animate-fade-up">
                  <div className="px-4 py-2.5 border-b border-gray-100">
                    <p className="text-sm font-bold text-[#1A1A1A] truncate">{user.name}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleNavigateFromDropdown('/my-orders')}
                    className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-[#1A1A1A] hover:bg-[#F8F9FA] hover:text-[#0078AE] min-h-[42px]"
                    data-testid="dropdown-my-orders"
                  >
                    <ClipboardList className="w-4 h-4 text-[#0078AE]" />
                    My Orders
                  </button>

                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleNavigateFromDropdown('/admin')}
                        className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-[#E31837] hover:bg-red-50 min-h-[42px]"
                        data-testid="dropdown-admin-panel"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Admin Panel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavigateFromDropdown('/admin/orders')}
                        className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-[#0078AE] hover:bg-[#F8F9FA] min-h-[42px]"
                        data-testid="dropdown-manage-orders"
                      >
                        <ClipboardList className="w-4 h-4" />
                        Manage Live Orders
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-[#E31837] border-t border-gray-100 mt-1 min-h-[42px]"
                    data-testid="dropdown-sign-out"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Left Slide-Out Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[70] bg-black/50 backdrop-blur-[2px] flex"
          onClick={() => setMobileMenuOpen(false)}
          role="dialog"
          aria-modal="true"
          data-testid="mobile-nav-drawer"
        >
          <aside
            className="w-72 max-w-[85vw] h-full bg-white shadow-2xl flex flex-col justify-between animate-slide-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              {/* Drawer Header */}
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <Link to="/" onClick={handleLogoClick}>
                  <QuickBiteLogo size="sm" />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-10 h-10 rounded-full bg-[#F8F9FA] hover:bg-red-50 text-[#E31837] flex items-center justify-center active:scale-95"
                  aria-label="Close menu drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Greeting */}
              {user && (
                <div className="mx-4 mt-4 p-3.5 rounded-2xl bg-[#E6F3FA]/70 border border-[#0078AE]/20">
                  <p className="text-xs font-black uppercase tracking-wider text-[#0078AE]">
                    Hello, {user.name}
                  </p>
                  <p className="text-[11px] text-gray-600 truncate mt-0.5">{user.email}</p>
                </div>
              )}

              {/* Navigation Links */}
              <nav className="p-4 space-y-1.5">
                <button
                  type="button"
                  onClick={() => handleNavSection('menu-section')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-extrabold uppercase text-[#1A1A1A] hover:bg-[#F8F9FA] hover:text-[#0078AE] min-h-[44px] active:scale-[0.99]"
                >
                  <UtensilsCrossed className="w-4 h-4 text-[#0078AE]" />
                  Full Menu
                </button>

                <button
                  type="button"
                  onClick={() => handleNavSection('category-DEALS')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-extrabold uppercase text-[#E31837] hover:bg-red-50 min-h-[44px] active:scale-[0.99]"
                >
                  <Percent className="w-4 h-4" />
                  Deals
                </button>

                <button
                  type="button"
                  onClick={() => handleNavigateFromDropdown('/track')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-extrabold uppercase text-[#1A1A1A] hover:bg-[#F8F9FA] hover:text-[#0078AE] min-h-[44px] active:scale-[0.99]"
                >
                  <Truck className="w-4 h-4 text-[#0078AE]" />
                  Live Order Tracker
                </button>

                <button
                  type="button"
                  onClick={() => handleNavigateFromDropdown('/my-orders')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-extrabold uppercase text-[#1A1A1A] hover:bg-[#F8F9FA] hover:text-[#0078AE] min-h-[44px] active:scale-[0.99]"
                >
                  <ClipboardList className="w-4 h-4 text-[#0078AE]" />
                  My Orders
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleNavigateFromDropdown('/admin')}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-extrabold uppercase text-[#E31837] bg-red-50/70 hover:bg-red-50 min-h-[44px] active:scale-[0.99]"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Admin Panel
                  </button>
                )}
              </nav>
            </div>

            {/* Bottom Auth Action */}
            <div className="p-4 border-t border-gray-100">
              {user ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-50 hover:bg-red-100 text-[#E31837] text-xs font-black uppercase tracking-wider min-h-[44px] active:scale-95"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              ) : (
                <Link
                  to="/signin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0078AE] hover:bg-[#006290] text-white text-xs font-black uppercase tracking-wider min-h-[44px] active:scale-95"
                >
                  <User className="w-4 h-4" />
                  Sign In / Register
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
