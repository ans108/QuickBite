import { useEffect, useRef } from 'react';
import {
  UtensilsCrossed,
  Pizza,
  Percent,
  Package,
  Sandwich,
  Croissant,
  Drumstick,
  CakeSlice,
  CupSoda,
  Droplets,
} from 'lucide-react';

export const CATEGORY_LIST = [
  { key: 'PASTA', label: 'PASTA', icon: UtensilsCrossed },
  { key: 'PIZZAS', label: 'PIZZAS', icon: Pizza },
  { key: 'DEALS', label: 'DEALS', icon: Percent },
  { key: 'BOX MEALS', label: 'BOX MEALS', icon: Package },
  { key: 'ROLLS', label: 'ROLLS', icon: Sandwich },
  { key: 'SIDES', label: 'SIDES', icon: Croissant },
  { key: 'CHICKEN', label: 'CHICKEN', icon: Drumstick },
  { key: 'DESSERTS', label: 'DESSERTS', icon: CakeSlice },
  { key: 'DIPS', label: 'DIPS', icon: Droplets },
  { key: 'DRINKS', label: 'DRINKS', icon: CupSoda },
];

export default function CategoryBar({
  activeCategory,
  onSelectCategory,
  availableCategories,
  isPinned = false,
}) {
  const btnRefs = useRef({});

  const categories = availableCategories?.length
    ? CATEGORY_LIST.filter((c) => availableCategories.includes(c.key))
    : CATEGORY_LIST;

  // Auto-center active category pill smoothly inside the horizontal strip
  useEffect(() => {
    const activeEl = btnRefs.current[activeCategory];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeCategory]);

  return (
    <nav
      aria-label="Menu Categories"
      className={
        isPinned
          ? 'fixed top-16 left-0 right-0 z-40 h-[58px] flex items-center bg-white border-b border-gray-200 shadow-md'
          : 'relative z-30 h-[58px] flex items-center bg-white border-b border-gray-200 shadow-sm'
      }
      data-testid="category-bar"
    >
      <div className="max-w-7xl w-full mx-auto px-3 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar py-1.5">
          {categories.map(({ key, label, icon: Icon }) => {
            const isActive = activeCategory === key;
            return (
              <button
                key={key}
                ref={(el) => {
                  btnRefs.current[key] = el;
                }}
                type="button"
                onClick={() => onSelectCategory(key)}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 min-h-[40px] py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wide whitespace-nowrap transition-all shrink-0 border-2 active:scale-95 ${
                  isActive
                    ? 'bg-red-50/70 text-[#E31837] border-[#E31837] shadow-sm'
                    : 'bg-[#F8F9FA] text-[#1A1A1A] border-transparent hover:border-gray-200 hover:text-[#0078AE]'
                }`}
                data-testid={`category-btn-${key}`}
              >
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-[#E31837]' : 'text-[#0078AE]'
                  }`}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
