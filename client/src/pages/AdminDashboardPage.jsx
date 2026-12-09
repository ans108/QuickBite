import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Clock,
  UtensilsCrossed,
  Tag,
  ClipboardList,
} from 'lucide-react';
import api, { formatPKR } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AdminMenuTab from '../components/admin/AdminMenuTab';
import AdminOrdersTab from '../components/admin/AdminOrdersTab';
import AdminVouchersTab from '../components/admin/AdminVouchersTab';

export default function AdminDashboardPage({ defaultTab = 'menu' }) {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    activeOrders: 0,
    totalMenuItems: 0,
  });
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const fetchAdminData = useCallback(async () => {
    if (!user || user?.role !== 'admin' || !isAdmin) return;
    setLoadingData(true);
    try {
      const [statsRes, menuRes, ordersRes, vouchersRes] = await Promise.all([
        api.get('/orders/stats'),
        api.get('/menu?all=true'),
        api.get('/orders'),
        api.get('/vouchers'),
      ]);
      setStats(statsRes.data);
      setMenuItems(Array.isArray(menuRes.data) ? menuRes.data : []);
      setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
      setVouchers(Array.isArray(vouchersRes.data) ? vouchersRes.data : []);
    } catch (error) {
      console.error('Admin fetch error:', error);
    } finally {
      setLoadingData(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (!user || user?.role !== 'admin') return;
    fetchAdminData();
  }, [user, fetchAdminData]);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    if (tab === 'orders') navigate('/admin/orders');
    else if (tab === 'menu') navigate('/admin');
    else if (tab === 'vouchers') navigate('/admin/vouchers');
  };

  const statCards = [
    {
      label: 'Total Revenue',
      value: formatPKR(stats.totalRevenue),
      icon: DollarSign,
      color: 'bg-[#E6F3FA] text-[#0078AE]',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Active Orders',
      value: stats.activeOrders,
      icon: Clock,
      color: 'bg-red-50 text-[#E31837]',
    },
    {
      label: 'Menu Items',
      value: stats.totalMenuItems,
      icon: UtensilsCrossed,
      color: 'bg-amber-50 text-amber-700',
    },
  ];

  return (
    <div className="space-y-6" data-testid="admin-dashboard-view">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-black uppercase tracking-widest text-[#E31837]">
            QuickBite Operations
          </span>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#1A1A1A]">
            {activeTab === 'orders'
              ? 'Live Order Management'
              : activeTab === 'vouchers'
              ? 'Promo Vouchers'
              : 'Admin Dashboard'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-gray-200 shadow-sm">
          <button
            type="button"
            onClick={() => handleTabSwitch('menu')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold uppercase transition-colors ${
              activeTab === 'menu'
                ? 'bg-[#0078AE] text-white'
                : 'text-gray-600 hover:text-[#1A1A1A]'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            Menu CRUD
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch('orders')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold uppercase transition-colors ${
              activeTab === 'orders'
                ? 'bg-[#0078AE] text-white'
                : 'text-gray-600 hover:text-[#1A1A1A]'
            }`}
            data-testid="admin-orders-tab"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            Live Orders ({stats.activeOrders})
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch('vouchers')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold uppercase transition-colors ${
              activeTab === 'vouchers'
                ? 'bg-[#0078AE] text-white'
                : 'text-gray-600 hover:text-[#1A1A1A]'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            Vouchers
          </button>
        </div>
      </div>

      {/* Overview KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-3.5 sm:p-5 shadow-card flex items-center justify-between gap-2.5"
          >
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-gray-500 truncate">
                {label}
              </p>
              <p className="text-lg sm:text-2xl font-black text-[#1A1A1A] mt-1 truncate">{value}</p>
            </div>
            <div
              className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl ${color} flex items-center justify-center shrink-0`}
            >
              <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
        ))}
      </section>

      {/* Active Tab Content */}
      {loadingData ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center text-sm font-bold text-gray-500">
          Loading dashboard data...
        </div>
      ) : activeTab === 'orders' ? (
        <AdminOrdersTab orders={orders} onRefresh={fetchAdminData} />
      ) : activeTab === 'vouchers' ? (
        <AdminVouchersTab vouchers={vouchers} onRefresh={fetchAdminData} />
      ) : (
        <AdminMenuTab menuItems={menuItems} onRefresh={fetchAdminData} />
      )}
    </div>
  );
}
