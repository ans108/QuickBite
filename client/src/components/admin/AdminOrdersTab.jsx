import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, Store, ExternalLink, RefreshCw } from 'lucide-react';
import api, { formatPKR } from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const ALL_STATUSES = [
  'Order Placed',
  'Prep',
  'Bake',
  'Quality Check',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const FILTERS = ['All', 'Active', 'Delivered', 'Cancelled'];

export default function AdminOrdersTab({ orders, onRefresh }) {
  const { showToast } = useToast();
  const [filter, setFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);

  const visibleOrders = orders.filter((order) => {
    if (filter === 'All') return true;
    if (filter === 'Active') {
      return order.status !== 'Delivered' && order.status !== 'Cancelled';
    }
    return order.status === filter;
  });

  const handleAdvanceStage = async (order) => {
    setUpdatingId(order._id);
    try {
      const { data } = await api.patch(`/orders/${order._id}/status`, { action: 'advance' });
      showToast(`Order ${data.orderNumber} advanced to ${data.status}`, 'success');
      onRefresh();
    } catch (error) {
      showToast(error?.response?.data?.message || 'Failed to advance stage', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStatusChange = async (order, nextStatus) => {
    setUpdatingId(order._id);
    try {
      const { data } = await api.patch(`/orders/${order._id}/status`, { status: nextStatus });
      showToast(`Order ${data.orderNumber} set to ${data.status}`, 'success');
      onRefresh();
    } catch (error) {
      showToast(error?.response?.data?.message || 'Failed to update status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-4 min-h-[40px] py-2 rounded-xl text-xs font-extrabold uppercase tracking-wide whitespace-nowrap shrink-0 transition-colors active:scale-95 ${
                filter === f
                  ? 'bg-[#0078AE] text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-[#0078AE]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[40px] py-2 rounded-xl bg-white border border-gray-200 text-xs font-extrabold text-[#0078AE] hover:bg-[#E6F3FA] active:scale-95 shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Orders
        </button>
      </div>

      {/* Orders List */}
      {visibleOrders.length === 0 ? (
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-10 sm:p-12 text-center shadow-card">
          <p className="text-base font-black text-[#1A1A1A]">No {filter.toLowerCase()} orders</p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {visibleOrders.map((order) => {
            const isFinal = order.status === 'Delivered' || order.status === 'Cancelled';
            const addressText =
              typeof order.deliveryAddress === 'string'
                ? order.deliveryAddress
                : order.deliveryAddress?.address || order.deliveryAddress?.branchName || 'N/A';

            return (
              <div
                key={order._id}
                className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-6 shadow-card space-y-4"
                data-testid={`admin-order-card-${order.orderNumber}`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-black text-[#0078AE]">
                        #{order.orderNumber}
                      </span>
                      <span
                        className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                          order.status === 'Delivered'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.status === 'Cancelled'
                            ? 'bg-red-100 text-[#E31837]'
                            : 'bg-[#E6F3FA] text-[#0078AE]'
                        }`}
                      >
                        {order.status}
                      </span>
                      {order.status === 'Cancelled' && (
                        <span
                          className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#E31837] text-white"
                          data-testid={`admin-cancelled-by-${order.orderNumber}`}
                        >
                          {order.cancelledBy === 'admin'
                            ? 'Cancelled by Admin'
                            : 'Cancelled by Customer'}
                        </span>
                      )}
                      <span className="text-xs text-gray-400">
                        {new Date(order.createdAt).toLocaleString('en-PK')}
                      </span>
                      <Link
                        to={`/track/${order.orderNumber}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0078AE] hover:underline"
                      >
                        Tracker <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>

                    {order.status === 'Cancelled' && order.cancelReason && (
                      <p
                        className="mt-2 text-xs font-semibold text-[#E31837] bg-red-50 border border-red-100 rounded-xl px-3 py-1.5 inline-block break-words"
                        data-testid={`admin-cancel-reason-${order.orderNumber}`}
                      >
                        Cancel Reason: {order.cancelReason}
                      </p>
                    )}

                    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1.5 sm:gap-4 mt-2.5 text-xs text-gray-600">
                      <span className="font-bold text-[#1A1A1A]">
                        {order.customerName || order.user?.name || 'Guest'}
                      </span>
                      <a
                        href={`tel:${order.phone}`}
                        className="inline-flex items-center gap-1.5 font-bold text-[#0078AE] hover:underline py-0.5"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        {order.phone}
                      </a>
                      <span className="inline-flex items-start gap-1.5 break-words">
                        {order.deliveryType === 'delivery' ? (
                          <MapPin className="w-3.5 h-3.5 text-[#E31837] shrink-0 mt-0.5" />
                        ) : (
                          <Store className="w-3.5 h-3.5 text-[#0078AE] shrink-0 mt-0.5" />
                        )}
                        <span>{addressText}</span>
                      </span>
                    </div>
                  </div>

                  {/* Action Controls (Full-width touch friendly on mobile) */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                    {!isFinal && (
                      <button
                        type="button"
                        disabled={updatingId === order._id}
                        onClick={() => handleAdvanceStage(order)}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] py-2.5 rounded-xl bg-[#0078AE] hover:bg-[#006290] disabled:opacity-60 text-white text-xs font-black uppercase tracking-wider shadow-sm active:scale-95"
                        data-testid={`advance-stage-btn-${order.orderNumber}`}
                      >
                        Advance Stage
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <select
                      value={order.status}
                      disabled={updatingId === order._id}
                      onChange={(e) => handleStatusChange(order, e.target.value)}
                      className="w-full sm:w-auto min-h-[44px] px-3 py-2 rounded-xl bg-[#F8F9FA] border border-gray-300 text-base sm:text-xs font-bold text-[#1A1A1A] outline-none focus:border-[#0078AE]"
                      data-testid={`status-select-${order.orderNumber}`}
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Items & Total */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-center">
                  <div className="md:col-span-9 space-y-1.5">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="text-xs flex flex-wrap items-center gap-2">
                        <span className="font-black text-[#1A1A1A]">
                          {item.quantity}x {item.name}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#F8F9FA] border border-gray-200 font-semibold text-[#0078AE]">
                          {item.optionName}
                        </span>
                        {item.kitchenInstructions && (
                          <span className="text-[#E31837] font-semibold italic">
                            &ldquo;{item.kitchenInstructions}&rdquo;
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="md:col-span-3 flex items-center justify-between md:block md:text-right border-t md:border-t-0 pt-2.5 md:pt-0 border-gray-100">
                    <div>
                      {order.voucherCode && (
                        <p className="text-[11px] font-bold text-emerald-600">
                          Voucher: {order.voucherCode} (-{formatPKR(order.discount)})
                        </p>
                      )}
                      <p className="text-[11px] font-semibold text-gray-400 md:hidden">
                        {order.paymentMethod}
                      </p>
                    </div>
                    <div>
                      <p className="text-base font-black text-[#0078AE]">
                        {formatPKR(order.totalAmount)}
                      </p>
                      <p className="hidden md:block text-[11px] font-semibold text-gray-400">
                        {order.paymentMethod}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
