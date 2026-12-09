import { Heart, Plus } from 'lucide-react';
import { FALLBACK_FOOD_IMAGE, formatPKR } from '../api/axios';
import { useCart } from '../context/CartContext';

export default function MenuCard({ item, onSelect }) {
  const { favorites, toggleFavorite } = useCart();
  const isFavorite = favorites.includes(item._id);

  const displayPrice =
    Array.isArray(item.options) && item.options.length > 0
      ? Math.min(...item.options.map((o) => Number(o.price) || item.basePrice))
      : item.basePrice;

  const hasMultiplePrices =
    Array.isArray(item.options) &&
    item.options.length > 1 &&
    new Set(item.options.map((o) => o.price)).size > 1;

  return (
    <article
      onClick={() => onSelect(item)}
      className="group bg-[#F8F9FA] hover:bg-white rounded-2xl border border-gray-200/80 hover:border-[#0078AE]/50 p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-card hover:shadow-card-hover transition-all cursor-pointer relative active:scale-[0.99]"
      data-testid={`menu-card-${item._id}`}
    >
      {/* Left Circular Food Image */}
      <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0">
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_FOOD_IMAGE;
          }}
          className="w-full h-full rounded-full object-cover border-2 border-white shadow-sm group-hover:scale-105 transition-transform duration-300"
        />
        {item.badges?.length > 0 && (
          <div className="absolute -top-1 -left-1 flex flex-wrap gap-1">
            {item.badges.slice(0, 2).map((badge) => (
              <span
                key={badge}
                className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full text-white shadow-sm ${
                  badge === 'DEAL' ? 'bg-[#0078AE]' : 'bg-[#E31837]'
                }`}
              >
                {badge}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Right Content */}
      <div className="flex-1 min-w-0">
        <h3 className="text-sm sm:text-[15px] font-extrabold uppercase tracking-tight text-[#1A1A1A] leading-snug line-clamp-2 sm:line-clamp-1 pr-8 group-hover:text-[#0078AE] transition-colors">
          {item.name}
        </h3>

        <p className="text-xs text-gray-600 line-clamp-2 mt-1 leading-relaxed">
          {item.description}
        </p>

        <div className="mt-2.5 sm:mt-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            {hasMultiplePrices && (
              <span className="text-[10px] font-semibold uppercase text-gray-400 block leading-none">
                From
              </span>
            )}
            <span className="text-sm sm:text-base font-black text-[#0078AE]">
              {formatPKR(displayPrice)}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 px-3 min-h-[36px] rounded-xl bg-[#E6F3FA] text-[#0078AE] group-hover:bg-[#0078AE] group-hover:text-white text-xs font-extrabold transition-colors shrink-0">
            <Plus className="w-3.5 h-3.5" />
            ADD
          </span>
        </div>
      </div>

      {/* Favorite Heart Button (40x40 tap target) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          toggleFavorite(item._id);
        }}
        className="absolute top-2 right-2 w-9 h-9 rounded-full flex items-center justify-center hover:bg-gray-100 active:scale-90 transition-all"
        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      >
        <Heart
          className={`w-4 h-4 transition-colors ${
            isFavorite ? 'fill-[#E31837] text-[#E31837]' : 'text-gray-400 hover:text-[#E31837]'
          }`}
        />
      </button>
    </article>
  );
}
