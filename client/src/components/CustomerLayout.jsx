import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from './Navbar';
import Footer from './Footer';
import DeliveryTypeModal from './DeliveryTypeModal';
import NewAddressModal from './NewAddressModal';
import CartDrawer from './CartDrawer';
import QuickBiteChatWidget from './QuickBiteChatWidget';

export default function CustomerLayout() {
  const [searchQuery, setSearchQuery] = useState('');
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState('');
  const [quickSelectedItem, setQuickSelectedItem] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  const fetchMenu = useCallback(() => {
    setMenuLoading(true);
    api
      .get('/menu')
      .then(({ data }) => {
        setMenuItems(Array.isArray(data) ? data : []);
        setMenuError('');
      })
      .catch((err) => {
        setMenuError(err?.response?.data?.message || 'Unable to load menu right now.');
      })
      .finally(() => {
        setMenuLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  const scrollToElement = useCallback((elementId) => {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectSearchItem = useCallback(
    (item) => {
      if (!item) return;
      setQuickSelectedItem(item);
      if (location.pathname !== '/') {
        navigate('/');
      }
    },
    [location.pathname, navigate]
  );

  return (
    <div className="min-h-screen flex flex-col bg-white overflow-x-clip">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onJumpSection={scrollToElement}
        menuItems={menuItems}
        onSelectSearchItem={handleSelectSearchItem}
      />
      {/* Spacer for fixed top-0 h-16 Navbar */}
      <div className="h-16 shrink-0" aria-hidden="true" />

      <main className="flex-1">
        <Outlet
          context={{
            searchQuery,
            setSearchQuery,
            menuItems,
            menuLoading,
            menuError,
            refetchMenu: fetchMenu,
            quickSelectedItem,
            setQuickSelectedItem,
            scrollToElement,
          }}
        />
      </main>

      <Footer />
      <DeliveryTypeModal />
      <NewAddressModal />
      <CartDrawer />
      <QuickBiteChatWidget onClearSearch={() => setSearchQuery('')} />
    </div>
  );
}
