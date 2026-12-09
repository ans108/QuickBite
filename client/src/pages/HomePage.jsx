import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { Flame, Search, Sparkles, ShoppingBag, ArrowRight, X } from 'lucide-react';
import { formatPKR } from '../api/axios';
import SubHeader from '../components/SubHeader';
import HeroCarousel from '../components/HeroCarousel';
import CategoryBar, { CATEGORY_LIST } from '../components/CategoryBar';
import MenuCard from '../components/MenuCard';
import ProductModal from '../components/ProductModal';
import { useCart } from '../context/CartContext';

const CATEGORY_ORDER = CATEGORY_LIST.map((c) => c.key);

export default function HomePage() {
  const outlet = useOutletContext() || {};
  const searchQuery = outlet.searchQuery ?? '';
  const setSearchQuery = outlet.setSearchQuery ?? (() => {});
  const menuItems = outlet.menuItems ?? [];
  const loading = outlet.menuLoading ?? false;
  const error = outlet.menuError ?? '';
  const refetchMenu = outlet.refetchMenu ?? (() => {});
  const quickSelectedItem = outlet.quickSelectedItem ?? null;
  const setQuickSelectedItem = outlet.setQuickSelectedItem ?? (() => {});

  const { itemCount, totalAmount, isCartOpen, openCart } = useCart();

  const [activeCategory, setActiveCategory] = useState('PASTA');
  const [selectedItem, setSelectedItem] = useState(null);
  const [isPinned, setIsPinned] = useState(false);

  const location = useLocation();
  const sentinelRef = useRef(null);
  const sectionRefs = useRef({});
  const manualScrollLockUntil = useRef(0);
  const prevSearchTrimRef = useRef('');

  const isSearching = searchQuery.trim().length > 0;

  // Sync product picked directly from Navbar instant search dropdown
  useEffect(() => {
    if (quickSelectedItem) {
      setSelectedItem(quickSelectedItem);
      setQuickSelectedItem(null);
    }
  }, [quickSelectedItem, setQuickSelectedItem]);

  // Smooth scroll to top when entering search mode so results appear immediately in view
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length > 0) {
      setIsPinned(false);
      if (prevSearchTrimRef.current !== trimmed) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
    prevSearchTrimRef.current = trimmed;
  }, [searchQuery]);

  // IntersectionObserver sentinel pattern for pinning CategoryBar under 64px Navbar
  useEffect(() => {
    if (isSearching) {
      setIsPinned(false);
      return undefined;
    }
    const sentinel = sentinelRef.current;
    if (!sentinel) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const scrolledPast = !entry.isIntersecting && entry.boundingClientRect.top <= 64;
        setIsPinned(scrolledPast);
      },
      {
        rootMargin: '-64px 0px 0px 0px',
        threshold: 0,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [isSearching]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return menuItems;
    return menuItems.filter(
      (item) =>
        item.name?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.subCategory?.toLowerCase().includes(q)
    );
  }, [menuItems, searchQuery]);

  const groupedCategories = useMemo(() => {
    const map = new Map();
    for (const item of filteredItems) {
      const cat = (item.category || 'OTHER').toUpperCase();
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(item);
    }

    const sortedKeys = Array.from(map.keys()).sort((a, b) => {
      const idxA = CATEGORY_ORDER.indexOf(a);
      const idxB = CATEGORY_ORDER.indexOf(b);
      if (idxA === -1 && idxB === -1) return a.localeCompare(b);
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });

    return sortedKeys.map((cat) => {
      const catItems = map.get(cat);
      const subMap = new Map();
      for (const entry of catItems) {
        const sub = entry.subCategory ? entry.subCategory.toUpperCase() : '';
        if (!subMap.has(sub)) subMap.set(sub, []);
        subMap.get(sub).push(entry);
      }

      const subGroups = Array.from(subMap.entries()).map(([subTitle, items]) => ({
        subTitle,
        items,
      }));

      return { category: cat, subGroups };
    });
  }, [filteredItems]);

  const availableCategoryKeys = useMemo(
    () => groupedCategories.map((g) => g.category),
    [groupedCategories]
  );

  const scrollToElement = useCallback((elementId) => {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectCategory = useCallback(
    (categoryKey) => {
      setActiveCategory(categoryKey);
      manualScrollLockUntil.current = Date.now() + 700;
      scrollToElement(`category-${categoryKey}`);
    },
    [scrollToElement]
  );

  useEffect(() => {
    if (location.state?.scrollTo && !loading && !isSearching) {
      setTimeout(() => scrollToElement(location.state.scrollTo), 120);
    }
  }, [location.state, loading, isSearching, scrollToElement]);

  // Smooth scroll-spy using IntersectionObserver
  useEffect(() => {
    if (isSearching || groupedCategories.length === 0) return undefined;

    const visibleSet = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < manualScrollLockUntil.current) return;
        for (const entry of entries) {
          const cat = entry.target.getAttribute('data-category');
          if (!cat) continue;
          if (entry.isIntersecting) {
            visibleSet.add(cat);
          } else {
            visibleSet.delete(cat);
          }
        }
        if (visibleSet.size > 0) {
          const topVisible = groupedCategories.find((g) => visibleSet.has(g.category));
          if (topVisible) {
            setActiveCategory(topVisible.category);
          }
        }
      },
      {
        rootMargin: '-145px 0px -60% 0px',
        threshold: 0,
      }
    );

    for (const { category } of groupedCategories) {
      const node = sectionRefs.current[category];
      if (node) observer.observe(node);
    }

    return () => observer.disconnect();
  }, [groupedCategories, isSearching]);

  const showFloatingCart = itemCount > 0 && !isCartOpen;

  return (
    <div className={`bg-white ${showFloatingCart ? 'pb-20 md:pb-16' : ''}`}>
      <SubHeader />

      {/* Temporarily hide HeroCarousel & CategoryBar while searching so results appear right at the top */}
      {!isSearching && (
        <>
          <HeroCarousel
            onAction={(targetId) => {
              if (targetId.startsWith('category-')) {
                setActiveCategory(targetId.replace('category-', ''));
                manualScrollLockUntil.current = Date.now() + 700;
              }
              scrollToElement(targetId);
            }}
          />

          <div
            ref={sentinelRef}
            className="h-px w-full mt-3 sm:mt-4 pointer-events-none"
            aria-hidden="true"
          />
          {isPinned && <div className="h-[58px]" aria-hidden="true" />}
          <CategoryBar
            isPinned={isPinned}
            activeCategory={activeCategory}
            onSelectCategory={handleSelectCategory}
            availableCategories={availableCategoryKeys}
          />
        </>
      )}

      <section id="menu-section" className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 scroll-mt-36">
        {/* Prominent Search Results Header */}
        {isSearching && (
          <div
            className="mb-6 bg-[#F8F9FA] border border-gray-200 rounded-2xl px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 shadow-sm"
            data-testid="search-results-header"
          >
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#E6F3FA] text-[#0078AE] flex items-center justify-center shrink-0">
                <Search className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-black text-[#1A1A1A] break-words">
                  Search Results for &ldquo;{searchQuery.trim()}&rdquo;
                </h1>
                <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full bg-[#0078AE] text-white text-[11px] font-extrabold">
                  {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} found
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-white border border-gray-300 hover:border-[#E31837] text-xs font-black uppercase text-[#E31837] transition-colors active:scale-95"
              data-testid="clear-search-btn"
            >
              <X className="w-3.5 h-3.5" />
              Clear Search
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div
                key={idx}
                className="h-32 sm:h-36 rounded-2xl bg-[#F8F9FA] border border-gray-200 animate-pulse p-3 sm:p-4 flex items-center gap-3 sm:gap-4"
              >
                <div className="w-24 h-24 rounded-full bg-gray-200 shrink-0" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-14 bg-[#F8F9FA] rounded-3xl border border-gray-200 px-4">
            <p className="text-base font-bold text-[#E31837]">{error}</p>
            <button
              type="button"
              onClick={refetchMenu}
              className="mt-4 px-5 min-h-[44px] rounded-xl bg-[#0078AE] text-white text-xs font-extrabold uppercase active:scale-95"
            >
              Retry
            </button>
          </div>
        ) : groupedCategories.length === 0 ? (
          <div className="text-center py-14 bg-[#F8F9FA] rounded-3xl border border-gray-200 px-4">
            <p className="text-lg font-black text-[#1A1A1A]">
              No dishes matched &lsquo;{searchQuery.trim()}&rsquo;
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Try searching for Tikka, Alfredo, Lava Cake, or Wings.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-4 px-5 min-h-[44px] rounded-xl bg-[#0078AE] hover:bg-[#006290] text-white text-xs font-extrabold uppercase active:scale-95"
              data-testid="view-full-menu-btn"
            >
              View Full Menu
            </button>
          </div>
        ) : (
          <div className="space-y-10 sm:space-y-12">
            {groupedCategories.map(({ category, subGroups }) => {
              const showSubHeadings =
                category === 'PIZZAS' ||
                subGroups.length > 1 ||
                (subGroups[0]?.subTitle && subGroups[0].subTitle !== category);

              return (
                <div
                  key={category}
                  id={`category-${category}`}
                  data-category={category}
                  className="scroll-mt-36"
                  ref={(el) => {
                    sectionRefs.current[category] = el;
                  }}
                >
                  {/* Category Heading */}
                  <div className="flex items-center justify-between border-b-2 border-gray-100 pb-2 mb-4 sm:mb-5">
                    <div className="flex items-center gap-2.5">
                      <span className="w-1.5 h-6 sm:h-7 rounded-full bg-[#0078AE]" />
                      <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-[#1A1A1A]">
                        {category}
                      </h2>
                      {category === 'DEALS' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E31837] text-white text-[10px] font-black uppercase">
                          <Flame className="w-3 h-3" /> HOT
                        </span>
                      )}
                      {category === 'PASTA' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E6F3FA] text-[#0078AE] text-[10px] font-black uppercase">
                          <Sparkles className="w-3 h-3" /> OVEN BAKED
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Inline Flavor Subgroups */}
                  <div className="space-y-6 sm:space-y-8">
                    {subGroups.map(({ subTitle, items }) => (
                      <div key={`${category}-${subTitle || 'default'}`}>
                        {showSubHeadings && subTitle && (
                          <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#0078AE] mb-3 sm:mb-4 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#E31837]" />
                            {subTitle}
                          </h3>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                          {items.map((item) => (
                            <MenuCard
                              key={item._id}
                              item={item}
                              onSelect={(chosen) => setSelectedItem(chosen)}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Sticky Bottom Cart Bar: Full-width Mobile Bar + Centered Desktop Pill */}
      {showFloatingCart && (
        <>
          <div className="fixed bottom-3 left-3 right-3 z-40 md:hidden animate-fade-up">
            <button
              type="button"
              onClick={openCart}
              className="w-full min-h-[52px] px-4 py-3 rounded-2xl bg-[#0078AE] hover:bg-[#006290] text-white shadow-2xl flex items-center justify-between gap-3 active:scale-[0.98] transition-transform"
              data-testid="mobile-sticky-cart-bar"
            >
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-white/20 text-xs font-black">
                  {itemCount} {itemCount === 1 ? 'Item' : 'Items'}
                </span>
                <span className="text-sm font-black uppercase tracking-wide">View Cart</span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-black">
                {formatPKR(totalAmount)}
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          </div>

          <div className="hidden md:block fixed bottom-5 left-1/2 -translate-x-1/2 z-30 w-full max-w-md px-4 animate-fade-up">
            <button
              type="button"
              onClick={openCart}
              className="w-full py-3.5 px-5 rounded-2xl bg-[#0078AE] hover:bg-[#006290] text-white shadow-2xl flex items-center justify-between gap-3 transition-transform active:scale-[0.99]"
              data-testid="floating-proceed-cart-btn"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </span>
                <span className="text-sm font-black uppercase tracking-wide">
                  {itemCount} {itemCount === 1 ? 'Item' : 'Items'} • Proceed to Cart
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-black">
                {formatPKR(totalAmount)}
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        </>
      )}

      <ProductModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
}
