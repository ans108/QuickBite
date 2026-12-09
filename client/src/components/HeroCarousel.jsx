import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, Sparkles } from 'lucide-react';
import { FALLBACK_FOOD_IMAGE } from '../api/axios';

const SLIDES = [
  {
    id: 'wacky-deal',
    badge: 'LIMITED TIME WACKY DEAL',
    title: 'Wacky Deal: Buy 1 Large Pizza, Get 2 Lava Cakes Free',
    priceTag: 'Rs. 1,700',
    subtitle: 'Hand-tossed Classic Large Pizza paired with 2 warm molten Choco Lava Cakes.',
    cta: 'ORDER WACKY DEAL',
    targetCategory: 'category-DEALS',
    image:
      'https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?auto=format&fit=crop&w=1200&q=80',
    accentBg: 'from-[#005E8A] via-[#0078AE] to-[#0088CC]',
  },
  {
    id: 'quick20-promo',
    badge: 'INSTANT SAVINGS CODE: QUICK20',
    title: 'Flat 20% OFF Your Entire Order Today',
    priceTag: 'CODE: QUICK20',
    subtitle: 'Apply QUICK20 inside your Cart on pizzas, pastas, wings, and combos.',
    cta: 'EXPLORE MENU',
    targetCategory: 'menu-section',
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80',
    accentBg: 'from-[#9E1025] via-[#E31837] to-[#C1122D]',
  },
  {
    id: 'alfredo-pasta',
    badge: 'CHEF SPECIALTY',
    title: 'Creamy Chicken Alfredo Pasta Baked to Perfection',
    priceTag: 'Rs. 850',
    subtitle: 'Rich garlic parmesan sauce, flame-grilled chicken strips, and bubbling mozzarella.',
    cta: 'ORDER PASTA NOW',
    targetCategory: 'category-PASTA',
    image:
      'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=1200&q=80',
    accentBg: 'from-[#1A1A1A] via-[#263238] to-[#0078AE]',
  },
];

export default function HeroCarousel({ onAction }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const current = SLIDES[activeIndex];

  const handleCta = () => {
    if (onAction) {
      onAction(current.targetCategory);
    } else {
      const el = document.getElementById(current.targetCategory);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const deltaX = touchStartX.current - endX;
    if (Math.abs(deltaX) > 40) {
      if (deltaX > 0) {
        setActiveIndex((prev) => (prev + 1) % SLIDES.length);
      } else {
        setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
      }
    }
    touchStartX.current = null;
  };

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 sm:pt-4 pb-1 sm:pb-2">
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-r ${current.accentBg} text-white shadow-lg min-h-[175px] sm:min-h-[240px] lg:min-h-[300px] flex items-center transition-all duration-500`}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 w-full items-center">
          {/* Copy Column */}
          <div className="md:col-span-7 p-4 pb-9 sm:p-8 lg:p-10 z-10">
            <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white text-[10px] sm:text-[11px] font-extrabold tracking-widest uppercase px-2.5 sm:px-3 py-1 rounded-full mb-2 sm:mb-3">
              {activeIndex === 1 ? (
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              ) : (
                <Flame className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" />
              )}
              {current.badge}
            </span>

            <h1 className="text-lg sm:text-3xl lg:text-4xl font-black leading-snug sm:leading-tight tracking-tight max-w-xl">
              {current.title}
            </h1>

            <p className="text-xs sm:text-base text-white/90 mt-1.5 sm:mt-2.5 max-w-lg line-clamp-2 sm:line-clamp-none">
              {current.subtitle}
            </p>

            <div className="mt-3.5 sm:mt-5 flex flex-wrap items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={handleCta}
                className="px-4 sm:px-5 min-h-[40px] py-2 bg-white text-[#1A1A1A] hover:bg-[#F8F9FA] font-extrabold text-[11px] sm:text-sm uppercase tracking-wide rounded-xl shadow-md transition-transform active:scale-95"
              >
                {current.cta}
              </button>
              <span className="px-3 sm:px-4 py-2 rounded-xl bg-black/25 backdrop-blur-sm font-black text-xs sm:text-base tracking-wide">
                {current.priceTag}
              </span>
            </div>
          </div>

          {/* Visual Column */}
          <div className="md:col-span-5 h-32 sm:h-48 md:h-[300px] relative overflow-hidden">
            <img
              src={current.image}
              alt={current.title}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_FOOD_IMAGE;
              }}
              className="w-full h-full object-cover object-center md:rounded-l-full scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/45 via-transparent to-transparent" />
          </div>
        </div>

        {/* Navigation Arrows (tablet/desktop) */}
        <button
          type="button"
          onClick={() => setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
          className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 text-white items-center justify-center transition-colors z-20 active:scale-95"
          aria-label="Previous promotion"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setActiveIndex((prev) => (prev + 1) % SLIDES.length)}
          className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 text-white items-center justify-center transition-colors z-20 active:scale-95"
          aria-label="Next promotion"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Indicators */}
        <div className="absolute bottom-2.5 sm:bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === activeIndex ? 'w-7 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
