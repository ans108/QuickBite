import { MapPin, Store, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function SubHeader() {
  const { deliveryType, selectedAddress, selectedBranch, setIsDeliveryModalOpen } = useCart();

  const activeLocationLabel =
    deliveryType === 'delivery'
      ? `Delivering to: ${selectedAddress?.address || 'Select Delivery Address'}`
      : `Pickup from: ${selectedBranch}`;

  return (
    <div className="bg-[#F8F9FA] border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between min-w-0">
        <button
          type="button"
          onClick={() => setIsDeliveryModalOpen(true)}
          className="flex items-center gap-2.5 text-left group py-1.5 px-2.5 -ml-2 rounded-xl hover:bg-white hover:shadow-sm transition-all min-w-0 w-full sm:w-auto sm:max-w-2xl min-h-[42px] active:scale-[0.99]"
          data-testid="delivery-indicator-button"
        >
          <span className="w-8 h-8 rounded-full bg-[#0078AE]/10 text-[#0078AE] flex items-center justify-center shrink-0">
            {deliveryType === 'delivery' ? (
              <MapPin className="w-4 h-4" />
            ) : (
              <Store className="w-4 h-4" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#0078AE] block leading-none mb-0.5">
              {deliveryType === 'delivery' ? 'Delivery Mode' : 'Store Pickup'}
            </span>
            <p className="text-xs sm:text-sm font-bold text-[#1A1A1A] truncate">
              {activeLocationLabel}
            </p>
          </div>
          <ChevronDown className="w-4 h-4 text-gray-500 group-hover:text-[#0078AE] shrink-0" />
        </button>
      </div>
    </div>
  );
}
