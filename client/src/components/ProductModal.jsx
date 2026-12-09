import { useEffect, useState } from 'react';
import { X, Minus, Plus, CheckCircle2 } from 'lucide-react';
import { FALLBACK_FOOD_IMAGE, formatPKR } from '../api/axios';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

export default function ProductModal({ item, onClose }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();

  useBodyScrollLock(Boolean(item));

  const normalizedOptions =
    Array.isArray(item?.options) && item.options.length > 0
      ? item.options
      : [{ name: 'Regular', price: item?.basePrice || 0 }];

  const [selectedOption, setSelectedOption] = useState(normalizedOptions[0]);
  const [kitchenInstructions, setKitchenInstructions] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (item) {
      const opts =
        Array.isArray(item.options) && item.options.length > 0
          ? item.options
          : [{ name: 'Regular', price: item.basePrice }];
      setSelectedOption(opts[0]);
      setKitchenInstructions('');
      setQuantity(1);
    }
  }, [item]);

  if (!item) return null;

  const unitPrice = Number(selectedOption?.price ?? item.basePrice) || 0;
  const lineTotal = unitPrice * quantity;

  const handleAddToCart = () => {
    addToCart({
      menuItem: item._id,
      name: item.name,
      image: item.image,
      optionName: selectedOption.name,
      price: unitPrice,
      quantity,
      kitchenInstructions,
    });
    showToast(`Added ${item.name} (${selectedOption.name}) to cart`, 'success');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      data-testid="product-modal"
    >
      <div
        className="bg-white rounded-t-2xl sm:rounded-3xl max-w-4xl w-full max-h-[92dvh] overflow-hidden shadow-2xl flex flex-col md:grid md:grid-cols-2 animate-sheet-up sm:animate-fade-up relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating Red Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 w-10 h-10 rounded-full bg-[#E31837] hover:bg-[#C1122D] text-white flex items-center justify-center shadow-lg transition-transform active:scale-90"
          aria-label="Close modal"
          data-testid="close-product-modal"
        >
          <X className="w-5 h-5 stroke-[2.5]" />
        </button>

        {/* Left / Top: Food Image */}
        <div className="relative bg-[#F8F9FA] h-48 sm:h-64 md:h-full md:min-h-[340px] shrink-0">
          <img
            src={item.image}
            alt={item.name}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_FOOD_IMAGE;
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex flex-wrap gap-1.5 pr-12">
            <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[#0078AE] text-[11px] font-extrabold uppercase tracking-wider shadow-sm">
              {item.category}
            </span>
            {item.badges?.map((badge) => (
              <span
                key={badge}
                className={`px-3 py-1 rounded-full text-white text-[11px] font-black uppercase tracking-wider shadow-sm ${
                  badge === 'DEAL' ? 'bg-[#0078AE]' : 'bg-[#E31837]'
                }`}
              >
                {badge}
              </span>
            ))}
          </div>
        </div>

        {/* Right / Bottom: Customization Panel */}
        <div className="flex flex-col flex-1 min-h-0 md:max-h-[85dvh] relative">
          {/* Scrollable Details */}
          <div className="p-4 sm:p-6 pb-4 overflow-y-auto flex-1">
            <div className="md:pr-12">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-[#1A1A1A]">
                  {item.name}
                </h2>
                {item.badges?.includes('NEW') && (
                  <span className="bg-[#E31837] text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-full">
                    NEW
                  </span>
                )}
              </div>

              <p className="text-lg sm:text-xl font-black text-[#0078AE] mt-1">
                {formatPKR(unitPrice)}
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
                {item.description}
              </p>
            </div>

            {/* Step 1: Choose an Option */}
            <div className="mt-5 sm:mt-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#1A1A1A]">
                  STEP 1: CHOOSE AN OPTION
                </h3>
                <span className="bg-[#E31837] text-white text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full">
                  Required
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {normalizedOptions.map((option) => {
                  const isSelected = selectedOption?.name === option.name;
                  return (
                    <button
                      key={option.name}
                      type="button"
                      onClick={() => setSelectedOption(option)}
                      className={`p-3 min-h-[52px] rounded-xl text-left transition-all flex items-center justify-between gap-2 active:scale-[0.99] ${
                        isSelected
                          ? 'border-2 border-[#E31837] bg-red-50/40 shadow-sm'
                          : 'border border-gray-200 bg-[#F8F9FA] hover:border-gray-300'
                      }`}
                      data-testid={`option-card-${option.name}`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1A1A1A] truncate">{option.name}</p>
                        <p className="text-xs font-extrabold text-[#0078AE]">
                          {formatPKR(option.price)}
                        </p>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-[#E31837] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kitchen Instructions */}
            <div className="mt-5 sm:mt-6">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="kitchen-instructions"
                  className="text-xs font-black uppercase tracking-wider text-[#1A1A1A]"
                >
                  KITCHEN INSTRUCTIONS (OPTIONAL)
                </label>
                <span className="text-[11px] font-semibold text-gray-400">
                  {kitchenInstructions.length}/200
                </span>
              </div>
              <textarea
                id="kitchen-instructions"
                rows={3}
                maxLength={200}
                value={kitchenInstructions}
                onChange={(e) => setKitchenInstructions(e.target.value)}
                placeholder="E.g. Extra crispy crust, less spicy, no onions..."
                className="w-full rounded-xl border border-gray-300 bg-[#F8F9FA] focus:bg-white focus:border-[#0078AE] outline-none p-3 text-base sm:text-sm text-[#1A1A1A] resize-none transition-colors"
                data-testid="kitchen-instructions-input"
              />
            </div>
          </div>

          {/* Sticky Bottom Blue CTA Bar */}
          <div className="sticky bottom-0 shrink-0 p-3 sm:p-4 border-t border-gray-200 bg-white">
            <div className="flex items-center gap-2 sm:gap-3 bg-[#0078AE] rounded-2xl p-1.5 text-white shadow-md">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-11 h-11 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors active:scale-95"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 min-h-[44px] py-2 font-black text-xs sm:text-sm uppercase tracking-wider text-center hover:opacity-95 active:scale-[0.99] transition-all"
                data-testid="add-to-cart-button"
              >
                ADD TO CART • RS. {lineTotal.toLocaleString('en-PK')} ({quantity})
              </button>

              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-11 h-11 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors active:scale-95"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
