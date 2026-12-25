import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, ArrowRight, Package, Lock, Ban } from 'lucide-react';
import api, { formatPKR } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import CancelOrderModal from '../components/CancelOrderModal';

export default function MyOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get('/orders/my-orders')
      .then(({ data }) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="bg-[#F8F9FA] min-h-[calc(100vh-4rem)]">
      <div className="max-w-5xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#1A1A1A]">
              My Orders
            </h1>
            <p className="text-xs sm:text-sm text-gray-500">
              View your past orders and jump directly to live tracking.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 rounded-xl bg-[#0078AE] text-white text-xs font-extrabold uppercase active:scale-95"
          >
            Order Food
          </Link>
        </div>

        {!user ? (
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-8 sm:p-10 text-center shadow-card">
            <Lock className="w-10 h-10 text-[#0078AE] mx-auto mb-3" />
            <h2 className="text-lg font-black text-[#1A1A1A]">Sign in to view your orders</h2>
            <p className="text-sm text-gray-500 mt-1">
              Orders placed while signed in appear here automatically.
            </p>
            <Link
              to="/signin"
              state={{ from: '/my-orders' }}
              className="inline-flex items-center justify-center min-h-[44px] mt-5 px-6 py-2.5 rounded-xl bg-[#0078AE] text-white text-xs font-extrabold uppercase tracking-wider active:scale-95"
            >
              Sign In Now
            </Link>
          </div>
        ) : loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-32 rounded-2xl sm:rounded-3xl bg-white border border-gray-200 animate-pulse" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-8 sm:p-10 text-center shadow-card">
            <Package className="w-10 h-10 text-[#0078AE] mx-auto mb-3" />
            <h2 className="text-lg font-black text-[#1A1A1A]">No orders placed yet</h2>
            <p className="text-sm text-gray-500 mt-1">
              Try our Creamy Chicken Alfredo Pasta or Wacky Deal today!
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center min-h-[44px] mt-5 px-6 py-2.5 rounded-xl bg-[#0078AE] text-white text-xs font-extrabold uppercase active:scale-95"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {orders.map((order) => {
              const isDelivered = order.status === 'Delivered';
              const isCancelled = order.status === 'Cancelled';
              const canCancel = ['Order Placed', 'Prep'].includes(order.status);
              return (
                <div
                  key={order._id}
                  className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  data-testid={`my-order-card-${order.orderNumber}`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-black text-[#0078AE] flex items-center gap-1.5">
                        <ClipboardList className="w-4 h-4 shrink-0" />
                        #{order.orderNumber}
                      </span>
                      <span
                        className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                          isDelivered
                            ? 'bg-emerald-100 text-emerald-800'
                            : isCancelled
                            ? 'bg-red-100 text-[#E31837]'
                            : 'bg-[#E6F3FA] text-[#0078AE]'
                        }`}
                      >
                        {order.status}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(order.createdAt).toLocaleString('en-PK')}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm font-semibold text-[#1A1A1A] break-words">
                      {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                    </p>

                    {isCancelled && order.cancelReason && (
                      <p className="text-xs font-semibold text-[#E31837]/90 break-words">
                        Cancelled{order.cancelledBy === 'admin' ? ' by Admin' : ''}: {order.cancelReason}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100">
                    <div className="flex items-center justify-between sm:block sm:text-right">
                      <span className="text-[11px] uppercase font-bold text-gray-400 block">
                        Total ({order.paymentMethod})
                      </span>
                      <span className="text-base font-black text-[#1A1A1A]">
                        {formatPKR(order.totalAmount)}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(order)}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] py-2.5 rounded-xl bg-white border border-[#E31837] text-[#E31837] hover:bg-red-50 text-xs font-extrabold uppercase tracking-wide active:scale-95 transition-colors"
                          data-testid={`my-orders-cancel-btn-${order.orderNumber}`}
                        >
                          <Ban className="w-3.5 h-3.5 shrink-0" />
                          Cancel Order
                        </button>
                      )}

                      <Link
                        to={`/track/${order.orderNumber}`}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] py-2.5 rounded-xl bg-[#0078AE] hover:bg-[#006290] text-white text-xs font-extrabold uppercase tracking-wide active:scale-95"
                      >
                        Track Live
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <CancelOrderModal
        order={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onCancelled={(updated) => {
          setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
        }}
      />
    </div>
  );
}
