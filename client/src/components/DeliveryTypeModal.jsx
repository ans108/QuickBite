import { X, Bike, Store, MapPin, Plus, CheckCircle2 } from 'lucide-react';
import { PICKUP_BRANCHES, useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

export default function DeliveryTypeModal() {
  const {
    isDeliveryModalOpen,
    setIsDeliveryModalOpen,
    setIsAddressModalOpen,
    deliveryType,
    setDeliveryType,
    selectedAddress,
    setSelectedAddress,
    localAddresses,
    selectedBranch,
    setSelectedBranch,
  } = useCart();
  const { user } = useAuth();

  useBodyScrollLock(isDeliveryModalOpen);

  if (!isDeliveryModalOpen) return null;

  const combinedAddresses = [];
  const seen = new Set();
  for (const addr of [...(user?.savedAddresses || []), ...localAddresses]) {
    const key = addr.address?.toLowerCase();
    if (key && !seen.has(key)) {
      seen.add(key);
      combinedAddresses.push(addr);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setIsDeliveryModalOpen(false)}
      role="dialog"
      aria-modal="true"
      data-testid="delivery-type-modal"
    >
      <div
        className="bg-white rounded-t-2xl sm:rounded-3xl max-w-lg w-full max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl animate-sheet-up sm:animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
          <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-[#1A1A1A]">
            Order Mode &amp; Location
          </h2>
          <button
            type="button"
            onClick={() => setIsDeliveryModalOpen(false)}
            className="w-10 h-10 rounded-full bg-[#E31837] hover:bg-[#C1122D] text-white flex items-center justify-center active:scale-90 transition-transform"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {/* DELIVERY vs PICKUP Toggle */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 p-1.5 bg-[#F8F9FA] rounded-2xl border border-gray-200">
            <button
              type="button"
              onClick={() => setDeliveryType('delivery')}
              className={`flex items-center justify-center gap-2 min-h-[44px] py-2.5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wide transition-all active:scale-95 ${
                deliveryType === 'delivery'
                  ? 'bg-[#0078AE] text-white shadow-md'
                  : 'text-gray-600 hover:text-[#1A1A1A]'
              }`}
              data-testid="mode-delivery-btn"
            >
              <Bike className="w-4 h-4" />
              DELIVERY
            </button>
            <button
              type="button"
              onClick={() => setDeliveryType('pickup')}
              className={`flex items-center justify-center gap-2 min-h-[44px] py-2.5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wide transition-all active:scale-95 ${
                deliveryType === 'pickup'
                  ? 'bg-[#0078AE] text-white shadow-md'
                  : 'text-gray-600 hover:text-[#1A1A1A]'
              }`}
              data-testid="mode-pickup-btn"
            >
              <Store className="w-4 h-4" />
              PICKUP
            </button>
          </div>

          {deliveryType === 'delivery' ? (
            <div className="mt-5">
              <div className="flex items-center justify-between mb-3 gap-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500">
                  Saved Delivery Addresses
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setIsDeliveryModalOpen(false);
                    setIsAddressModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0078AE] hover:underline py-1.5"
                  data-testid="open-new-address-modal-btn"
                >
                  <Plus className="w-3.5 h-3.5" />
                  ADD NEW ADDRESS
                </button>
              </div>

              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {combinedAddresses.map((addr, idx) => {
                  const isActive =
                    selectedAddress?.address?.toLowerCase() === addr.address?.toLowerCase();
                  return (
                    <button
                      key={addr._id || idx}
                      type="button"
                      onClick={() => {
                        setSelectedAddress(addr);
                        setIsDeliveryModalOpen(false);
                      }}
                      className={`w-full p-3.5 min-h-[56px] rounded-2xl text-left flex items-start justify-between gap-3 transition-all active:scale-[0.99] ${
                        isActive
                          ? 'border-2 border-[#E31837] bg-red-50/30'
                          : 'border border-gray-200 bg-[#F8F9FA] hover:border-[#0078AE]'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <MapPin
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            isActive ? 'text-[#E31837]' : 'text-[#0078AE]'
                          }`}
                        />
                        <div className="min-w-0">
                          <span className="text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-white border border-gray-200 text-[#1A1A1A]">
                            {addr.label || 'Home'}
                          </span>
                          <p className="text-sm font-bold text-[#1A1A1A] mt-1.5 break-words">
                            {addr.address}
                          </p>
                          {(addr.area || addr.floor) && (
                            <p className="text-xs text-gray-500 mt-0.5">
                              {[addr.floor, addr.area].filter(Boolean).join(' • ')}
                            </p>
                          )}
                        </div>
                      </div>
                      {isActive && <CheckCircle2 className="w-5 h-5 text-[#E31837] shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsDeliveryModalOpen(false);
                  setIsAddressModalOpen(true);
                }}
                className="mt-4 w-full min-h-[46px] py-3 rounded-xl bg-[#0078AE] hover:bg-[#006290] text-white font-extrabold text-xs uppercase tracking-wider transition-colors active:scale-[0.99]"
              >
                ADD OR PIN NEW ADDRESS ON MAP
              </button>
            </div>
          ) : (
            <div className="mt-5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-3">
                Select QuickBite Pickup Branch
              </h3>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {PICKUP_BRANCHES.map((branch) => {
                  const isActive = selectedBranch === branch;
                  return (
                    <button
                      key={branch}
                      type="button"
                      onClick={() => setSelectedBranch(branch)}
                      className={`w-full p-3.5 min-h-[52px] rounded-2xl text-left flex items-center justify-between gap-3 transition-all active:scale-[0.99] ${
                        isActive
                          ? 'border-2 border-[#E31837] bg-red-50/30'
                          : 'border border-gray-200 bg-[#F8F9FA] hover:border-[#0078AE]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Store
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#E31837]' : 'text-[#0078AE]'
                          }`}
                        />
                        <span className="text-sm font-bold text-[#1A1A1A]">{branch}</span>
                      </div>
                      {isActive && <CheckCircle2 className="w-5 h-5 text-[#E31837] shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsDeliveryModalOpen(false)}
                className="mt-4 w-full min-h-[46px] py-3 rounded-xl bg-[#0078AE] hover:bg-[#006290] text-white font-extrabold text-xs uppercase tracking-wider transition-colors active:scale-[0.99]"
              >
                CONFIRM PICKUP BRANCH
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
