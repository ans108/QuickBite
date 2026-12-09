import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

export const PICKUP_BRANCHES = [
  'Gulberg III Flagship — Main Boulevard, Lahore',
  'DHA Phase 5 — Raya Commercial, Lahore',
  'Johar Town — Expo Avenue, Lahore',
  'Clifton Block 4 — Marine Drive, Karachi',
  'F-7 Markaz — Jinnah Super, Islamabad',
];

const DEFAULT_ADDRESS = {
  label: 'Home',
  address: 'Main Boulevard, Gulberg III, Lahore',
  street: 'Main Boulevard',
  area: 'Gulberg III',
  floor: '',
  lat: 31.5105,
  lng: 74.3487,
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [items, setItems] = useState(() => readJSON('quickbite_cart', []));
  const [deliveryType, setDeliveryType] = useState(
    () => localStorage.getItem('quickbite_delivery_type') || 'delivery'
  );
  const [selectedAddress, setSelectedAddress] = useState(() =>
    readJSON('quickbite_selected_address', DEFAULT_ADDRESS)
  );
  const [localAddresses, setLocalAddresses] = useState(() =>
    readJSON('quickbite_local_addresses', [DEFAULT_ADDRESS])
  );
  const [selectedBranch, setSelectedBranch] = useState(
    () => localStorage.getItem('quickbite_branch') || PICKUP_BRANCHES[0]
  );
  const [appliedVoucher, setAppliedVoucher] = useState(() =>
    readJSON('quickbite_voucher', null)
  );
  const [favorites, setFavorites] = useState(() => readJSON('quickbite_favorites', []));

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  // Close drawers and modals instantaneously on sign out
  useEffect(() => {
    const handleLogoutEvent = () => {
      setIsCartOpen(false);
      setIsDeliveryModalOpen(false);
      setIsAddressModalOpen(false);
    };
    window.addEventListener('quickbite:logout', handleLogoutEvent);
    return () => window.removeEventListener('quickbite:logout', handleLogoutEvent);
  }, []);

  useEffect(() => {
    localStorage.setItem('quickbite_cart', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('quickbite_delivery_type', deliveryType);
  }, [deliveryType]);

  useEffect(() => {
    localStorage.setItem('quickbite_selected_address', JSON.stringify(selectedAddress));
  }, [selectedAddress]);

  useEffect(() => {
    localStorage.setItem('quickbite_local_addresses', JSON.stringify(localAddresses));
  }, [localAddresses]);

  useEffect(() => {
    localStorage.setItem('quickbite_branch', selectedBranch);
  }, [selectedBranch]);

  useEffect(() => {
    localStorage.setItem('quickbite_voucher', JSON.stringify(appliedVoucher));
  }, [appliedVoucher]);

  useEffect(() => {
    localStorage.setItem('quickbite_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const openCart = useCallback(() => {
    if (!user) {
      showToast('Please sign in to view your cart and track your orders.', 'info');
      navigate('/signin', {
        state: { from: location.pathname, openCartAfterLogin: true },
      });
      return false;
    }
    setIsCartOpen(true);
    return true;
  }, [user, showToast, navigate, location.pathname]);

  const addToCart = useCallback(
    ({ menuItem, name, image, optionName, price, quantity = 1, kitchenInstructions = '' }) => {
      const cleanNotes = String(kitchenInstructions || '').trim().slice(0, 200);
      const cleanOption = optionName || 'Regular';
      const cartKey = `${menuItem}::${cleanOption}::${cleanNotes}`;

      setItems((prev) => {
        const existingIndex = prev.findIndex((entry) => entry.cartKey === cartKey);
        if (existingIndex > -1) {
          const copy = [...prev];
          copy[existingIndex] = {
            ...copy[existingIndex],
            quantity: copy[existingIndex].quantity + quantity,
          };
          return copy;
        }
        return [
          ...prev,
          {
            cartKey,
            menuItem,
            name,
            image,
            optionName: cleanOption,
            price: Number(price),
            quantity,
            kitchenInstructions: cleanNotes,
          },
        ];
      });
    },
    []
  );

  const updateQuantity = useCallback((cartKey, delta) => {
    setItems((prev) =>
      prev
        .map((entry) =>
          entry.cartKey === cartKey ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartKey) => {
    setItems((prev) => prev.filter((entry) => entry.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedVoucher(null);
  }, []);

  const addLocalAddress = useCallback((newAddr) => {
    const withId = { ...newAddr, _id: newAddr._id || `local-${Date.now()}` };
    setLocalAddresses((prev) => [withId, ...prev.slice(0, 5)]);
    setSelectedAddress(withId);
  }, []);

  const toggleFavorite = useCallback((itemId) => {
    setFavorites((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, entry) => sum + entry.price * entry.quantity, 0),
    [items]
  );

  const discountAmount = useMemo(() => {
    if (!appliedVoucher || subtotal <= 0) return 0;
    if (subtotal < (appliedVoucher.minOrder || 0)) return 0;
    const raw =
      appliedVoucher.discountType === 'percent'
        ? Math.round((subtotal * appliedVoucher.value) / 100)
        : Math.round(appliedVoucher.value);
    return Math.max(0, Math.min(raw, subtotal));
  }, [appliedVoucher, subtotal]);

  const deliveryFee = useMemo(() => {
    if (items.length === 0) return 0;
    return deliveryType === 'delivery' ? 150 : 0;
  }, [deliveryType, items.length]);

  const totalAmount = useMemo(
    () => Math.max(0, subtotal - discountAmount + deliveryFee),
    [subtotal, discountAmount, deliveryFee]
  );

  const applyVoucher = useCallback(
    async (rawCode) => {
      const code = String(rawCode || '').trim().toUpperCase();
      if (!code) {
        throw new Error('Please enter a voucher code');
      }
      const checkSubtotal = subtotal > 0 ? subtotal : 1000;
      const { data } = await api.post('/vouchers/validate', {
        code,
        subtotal: checkSubtotal,
      });
      setAppliedVoucher(data.voucher);
      return data;
    },
    [subtotal]
  );

  const removeVoucher = useCallback(() => {
    setAppliedVoucher(null);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        discountAmount,
        deliveryFee,
        totalAmount,
        deliveryType,
        setDeliveryType,
        selectedAddress,
        setSelectedAddress,
        localAddresses,
        addLocalAddress,
        selectedBranch,
        setSelectedBranch,
        appliedVoucher,
        applyVoucher,
        removeVoucher,
        favorites,
        toggleFavorite,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        openCart,
        isDeliveryModalOpen,
        setIsDeliveryModalOpen,
        isAddressModalOpen,
        setIsAddressModalOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
