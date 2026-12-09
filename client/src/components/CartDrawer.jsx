import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  MapPin,
  Store,
  Tag,
  Banknote,
  ArrowRight,
} from 'lucide-react';
import api, { FALLBACK_FOOD_IMAGE, formatPKR } from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

export default function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    discountAmount,
    deliveryFee,
    totalAmount,
    deliveryType,
    selectedAddress,
    selectedBranch,
    appliedVoucher,
    applyVoucher,
    removeVoucher,
    updateQuantity,
    removeFromCart,
    clearCart,
    isCartOpen,
    setIsCartOpen,
    openCart,
    setIsDeliveryModalOpen,
  } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useBodyScrollLock(Boolean(isCartOpen && user));

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [voucherCodeInput, setVoucherCodeInput] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || '');
      setPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  if (!isCartOpen || !user) return null;

  const handleApplyVoucher = async (e) => {
    e.preventDefault();
    try {
      const res = await applyVoucher(voucherCodeInput);
      showToast(`Applied voucher ${res.voucher.code}`, 'success');
      setVoucherCodeInput('');
    } catch (error) {
      showToast(error?.response?.data?.message || error.message || 'Invalid voucher', 'error');
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!user) {
      setIsCartOpen(false);
      openCart();
      return;
    }
    if (items.length === 0) return;

    if (!phone.trim()) {
      showToast('Please enter a valid contact phone number', 'error');
      return;
    }

    const addressPayload =
      deliveryType === 'delivery'
        ? selectedAddress
        : { branchName: selectedBranch, address: selectedBranch };

    setPlacingOrder(true);
    try {
      const { data: createdOrder } = await api.post('/orders', {
        deliveryType,
        deliveryAddress: addressPayload,
        customerName: customerName.trim() || 'Customer',
        phone: phone.trim(),
        items: items.map((entry) => ({
          menuItem: entry.menuItem,
          name: entry.name,
          optionName: entry.optionName,
          quantity: entry.quantity,
          kitchenInstructions: entry.kitchenInstructions,
        })),
        voucherCode: appliedVoucher && discountAmount > 0 ? appliedVoucher.code : null,
      });

      clearCart();
      setIsCartOpen(false);
      showToast(`Order ${createdOrder.orderNumber} placed successfully!`, 'success');
      navigate(`/track/${createdOrder.orderNumber}`);
    } catch (error) {
      showToast(error?.response?.data?.message || 'Could not place order', 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-end"
      onClick={() => setIsCartOpen(false)}
      role="dialog"
      aria-modal="true"
      data-testid="cart-drawer"
    >
      <aside
        className="w-full max-w-md bg-white h-[100dvh] shadow-2xl flex flex-col animate-slide-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-gray-200 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E6F3FA] text-[#0078AE] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black uppercase tracking-tight text-[#1A1A1A]">
                Your Order
              </h2>
              <p className="text-xs font-semibold text-gray-500">
                {itemCount} {itemCount === 1 ? 'Item' : 'Items'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="w-10 h-10 rounded-full bg-[#E31837] hover:bg-[#C1122D] text-white flex items-center justify-center active:scale-90 transition-transform"
            aria-label="Close cart"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-[#F8F9FA] flex items-center justify-center text-[#0078AE] mb-4">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-black text-[#1A1A1A]">Your cart is empty</h3>
            <p className="text-sm text-gray-500 mt-1 max-w-xs">
              Add hot pizzas, creamy pasta, or wacky deals from the menu to get started.
            </p>
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="mt-6 px-6 min-h-[44px] py-2.5 rounded-xl bg-[#0078AE] text-white font-extrabold text-xs uppercase tracking-wider active:scale-95"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Delivery / Pickup Banner */}
              <div className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-gray-200 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  {deliveryType === 'delivery' ? (
                    <MapPin className="w-4 h-4 text-[#0078AE] mt-0.5 shrink-0" />
                  ) : (
                    <Store className="w-4 h-4 text-[#0078AE] mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#0078AE]">
                      {deliveryType === 'delivery' ? 'Delivering To' : 'Store Pickup'}
                    </span>
                    <p className="text-xs font-bold text-[#1A1A1A] truncate">
                      {deliveryType === 'delivery' ? selectedAddress?.address : selectedBranch}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsDeliveryModalOpen(true);
                  }}
                  className="text-xs font-extrabold text-[#0078AE] hover:underline shrink-0 py-1"
                >
                  Change
                </button>
              </div>

              {/* Cart Items */}
              <div className="space-y-3">
                {items.map((entry) => (
                  <div
                    key={entry.cartKey}
                    className="p-3.5 rounded-2xl bg-white border border-gray-200 flex gap-3 shadow-sm"
                  >
                    <img
                      src={entry.image}
                      alt={entry.name}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                      }}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-gray-100"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-xs font-extrabold uppercase text-[#1A1A1A] leading-snug">
                            {entry.name}
                          </h4>
                          <p className="text-[11px] font-semibold text-[#0078AE]">
                            {entry.optionName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(entry.cartKey)}
                          className="text-gray-400 hover:text-[#E31837] p-2 -m-1 active:scale-90"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {entry.kitchenInstructions && (
                        <p className="text-[11px] text-gray-500 italic mt-1 bg-[#F8F9FA] px-2 py-1 rounded-lg">
                          Note: {entry.kitchenInstructions}
                        </p>
                      )}

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="text-sm font-black text-[#1A1A1A]">
                          {formatPKR(entry.price * entry.quantity)}
                        </span>

                        <div className="flex items-center gap-1 bg-[#F8F9FA] rounded-xl border border-gray-200 p-0.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(entry.cartKey, -1)}
                            className="w-9 h-9 rounded-lg hover:bg-white flex items-center justify-center text-[#1A1A1A] active:scale-90"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-extrabold px-2">{entry.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(entry.cartKey, 1)}
                            className="w-9 h-9 rounded-lg hover:bg-white flex items-center justify-center text-[#1A1A1A] active:scale-90"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Voucher inside drawer */}
              {!appliedVoucher ? (
                <form onSubmit={handleApplyVoucher} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={voucherCodeInput}
                      onChange={(e) => setVoucherCodeInput(e.target.value.toUpperCase())}
                      placeholder="Voucher code (e.g. QUICK20)"
                      className="w-full pl-8 pr-3 py-2.5 text-base sm:text-xs font-semibold uppercase bg-[#F8F9FA] border border-gray-300 rounded-xl focus:outline-none focus:border-[#0078AE]"
                      data-testid="drawer-voucher-input"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 min-h-[42px] rounded-xl bg-[#0078AE] text-white text-xs font-extrabold uppercase active:scale-95 shrink-0"
                    data-testid="drawer-voucher-apply-btn"
                  >
                    Apply
                  </button>
                </form>
              ) : (
                <div className="p-3 rounded-xl bg-[#E6F3FA] border border-[#0078AE]/30 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-extrabold text-[#0078AE] block">
                      Voucher Applied: {appliedVoucher.code}
                    </span>
                    {subtotal < (appliedVoucher.minOrder || 0) && (
                      <span className="text-[11px] font-semibold text-[#E31837]">
                        Add {formatPKR((appliedVoucher.minOrder || 0) - subtotal)} more to unlock
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={removeVoucher}
                    className="text-[#E31837] font-bold hover:underline shrink-0 py-1"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Checkout Details */}
              <form
                id="cod-checkout-form"
                onSubmit={handlePlaceOrder}
                className="space-y-3 pt-2 border-t border-gray-200"
              >
                <h3 className="text-xs font-black uppercase tracking-wider text-[#1A1A1A]">
                  Contact &amp; Cash on Delivery Checkout
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your Full Name"
                    className="w-full px-3 py-2.5 text-base sm:text-xs font-semibold bg-[#F8F9FA] border border-gray-300 rounded-xl focus:bg-white focus:border-[#0078AE] outline-none"
                    data-testid="checkout-name-input"
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone (03XX-XXXXXXX)"
                    className="w-full px-3 py-2.5 text-base sm:text-xs font-semibold bg-[#F8F9FA] border border-gray-300 rounded-xl focus:bg-white focus:border-[#0078AE] outline-none"
                    data-testid="checkout-phone-input"
                  />
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Banknote className="w-4 h-4 text-emerald-700" />
                    <span className="text-xs font-extrabold text-emerald-900">
                      Cash on Delivery (COD)
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                    Selected
                  </span>
                </div>
              </form>
            </div>

            {/* Footer Totals + Place Order */}
            <div className="p-4 sm:p-5 border-t border-gray-200 bg-[#F8F9FA] space-y-2 shrink-0">
              <div className="flex justify-between text-xs font-semibold text-gray-600">
                <span>Subtotal</span>
                <span>{formatPKR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-xs font-bold text-emerald-600">
                  <span>Voucher Discount ({appliedVoucher?.code})</span>
                  <span>- {formatPKR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs font-semibold text-gray-600">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? 'FREE' : formatPKR(deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-base font-black text-[#1A1A1A] pt-2 border-t border-gray-200">
                <span>Grand Total</span>
                <span className="text-[#0078AE]">{formatPKR(totalAmount)}</span>
              </div>

              <button
                type="submit"
                form="cod-checkout-form"
                disabled={placingOrder}
                className="mt-2 w-full min-h-[48px] py-3.5 rounded-xl bg-[#0078AE] hover:bg-[#006290] disabled:opacity-60 text-white font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-colors active:scale-[0.99]"
                data-testid="place-order-button"
              >
                <span>
                  {placingOrder
                    ? 'PLACING ORDER...'
                    : `PLACE COD ORDER • ${formatPKR(totalAmount)}`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
