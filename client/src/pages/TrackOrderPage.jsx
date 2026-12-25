import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  ChefHat,
  Flame,
  ShieldCheck,
  Truck,
  PackageCheck,
  Clock,
  MapPin,
  Store,
  Search,
  RefreshCw,
  XCircle,
  Ban,
  Phone,
  Info,
} from 'lucide-react';
import api, { formatPKR } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import CancelOrderModal from '../components/CancelOrderModal';

const TRACKER_STEPS = [
  {
    key: 'Order Placed',
    label: 'Order Placed',
    subtitle: 'Received by kitchen',
    icon: ClipboardCheck,
  },
  {
    key: 'Prep',
    label: 'Prep',
    subtitle: 'Preparing your food',
    icon: ChefHat,
  },
  {
    key: 'Bake',
    label: 'Bake',
    subtitle: 'In the oven / Cooking',
    icon: Flame,
  },
  {
    key: 'Quality Check',
    label: 'Quality Check',
    subtitle: 'Packing & checking',
    icon: ShieldCheck,
  },
  {
    key: 'Out for Delivery',
    label: 'Out for Delivery',
    subtitle: 'On the way to you',
    icon: Truck,
  },
];

const STAGE_INDEX_MAP = {
  'Order Placed': 0,
  Prep: 1,
  Bake: 2,
  'Quality Check': 3,
  'Out for Delivery': 4,
  Delivered: 5,
};

function formatTime(dateInput) {
  if (!dateInput) return '';
  return new Date(dateInput).toLocaleTimeString('en-PK', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function TrackOrderPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [lookupInput, setLookupInput] = useState(orderId || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [error, setError] = useState('');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  const fetchOrder = useCallback(async (targetId, silent = false) => {
    if (!targetId) return;
    if (!silent) setLoading(true);
    try {
      const { data } = await api.get(`/orders/${encodeURIComponent(targetId)}`);
      setOrder(data);
      setError('');
    } catch (err) {
      if (!silent) {
        setOrder(null);
        setError(err?.response?.data?.message || 'Order not found. Check your Order ID.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLookupInput(orderId || '');
    if (orderId) {
      fetchOrder(orderId, false);
    } else {
      setOrder(null);
      setLoading(false);
      setError('');
    }
  }, [orderId, fetchOrder]);

  useEffect(() => {
    if (!orderId || !order) return undefined;
    if (order.status === 'Delivered' || order.status === 'Cancelled') {
      return undefined;
    }

    const intervalId = setInterval(() => {
      fetchOrder(orderId, true);
    }, 5000);

    return () => clearInterval(intervalId);
  }, [orderId, order, fetchOrder]);

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    const trimmed = lookupInput.trim();
    if (!trimmed) return;
    navigate(`/track/${encodeURIComponent(trimmed)}`);
  };

  const currentStageIndex = order ? STAGE_INDEX_MAP[order.status] ?? 0 : 0;
  const isDelivered = order?.status === 'Delivered';
  const isCancelled = order?.status === 'Cancelled';
  const isActive = order && !isDelivered && !isCancelled;

  const orderOwnerId = order?.user?._id || order?.user;
  const isOrderOwner = Boolean(
    user && ((orderOwnerId && String(orderOwnerId) === String(user._id)) || user.role === 'admin')
  );
  const canCancelOnline = isOrderOwner && ['Order Placed', 'Prep'].includes(order?.status);
  const isPastCancelStage =
    isOrderOwner && ['Bake', 'Quality Check', 'Out for Delivery'].includes(order?.status);

  const getTimestampForStage = (stageKey) => {
    const entry = order?.statusHistory?.find((h) => h.status === stageKey);
    return entry ? formatTime(entry.timestamp) : null;
  };

  const progressWidthPercent = isDelivered
    ? 100
    : Math.min(100, Math.round((currentStageIndex / (TRACKER_STEPS.length - 1)) * 100));

  return (
    <div className="bg-[#F8F9FA] min-h-[calc(100vh-4rem)]">
      <div className="max-w-5xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8">
        {/* Order Lookup Header */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-6 shadow-card mb-5 sm:mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#1A1A1A]">
                QuickBite Live Order Tracker
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Track every stage from kitchen prep to your doorstep in real time.
              </p>
            </div>

            <form
              onSubmit={handleLookupSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto"
            >
              <div className="relative flex-1 md:w-56">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value.toUpperCase())}
                  placeholder="Order ID (e.g. QB-1001)"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 focus:bg-white focus:border-[#0078AE] outline-none text-base sm:text-sm font-bold uppercase"
                  data-testid="track-lookup-input"
                />
              </div>
              <button
                type="submit"
                className="px-5 min-h-[44px] py-2.5 rounded-xl bg-[#0078AE] hover:bg-[#006290] text-white text-xs font-extrabold uppercase tracking-wider shrink-0 active:scale-95 transition-transform"
                data-testid="track-lookup-btn"
              >
                TRACK ORDER
              </button>
            </form>
          </div>
        </div>

        {loading && (
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-10 sm:p-12 text-center shadow-card">
            <RefreshCw className="w-8 h-8 text-[#0078AE] animate-spin mx-auto mb-3" />
            <p className="text-sm font-bold text-gray-600">Loading live order status...</p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-red-200 p-8 sm:p-10 text-center shadow-card">
            <XCircle className="w-10 h-10 text-[#E31837] mx-auto mb-3" />
            <h2 className="text-lg font-black text-[#1A1A1A]">{error}</h2>
            <p className="text-sm text-gray-500 mt-1">
              Double-check your order number (for example, QB-1001) or place a new order.
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center min-h-[44px] mt-5 px-6 py-2.5 rounded-xl bg-[#0078AE] text-white text-xs font-extrabold uppercase active:scale-95"
            >
              Back to Menu
            </Link>
          </div>
        )}

        {!loading && !error && !order && (
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-8 sm:p-10 text-center shadow-card">
            <p className="text-sm sm:text-base font-extrabold text-[#1A1A1A]">
              Enter your QuickBite Order Number above (e.g.{' '}
              <span className="text-[#0078AE]">QB-1001</span>)
            </p>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              You can also view all your orders under{' '}
              <Link to="/my-orders" className="text-[#0078AE] font-bold hover:underline">
                My Orders
              </Link>
              .
            </p>
          </div>
        )}

        {!loading && order && (
          <div className="space-y-5 sm:space-y-6">
            {/* 5-Stage Domino's-Style Tracker Card */}
            <section
              className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-8 shadow-card"
              data-testid="live-tracker-card"
            >
              {/* Status Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-gray-100">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-[#E6F3FA] text-[#0078AE]">
                      Order #{order.orderNumber}
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                        Live • Updating every 5s
                      </span>
                    )}
                    {isDelivered && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-white bg-emerald-600 px-3 py-1 rounded-full">
                        <PackageCheck className="w-3.5 h-3.5" />
                        Delivered
                      </span>
                    )}
                    {isCancelled && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-white bg-[#E31837] px-3 py-1 rounded-full">
                        Cancelled
                      </span>
                    )}
                  </div>
                  <h2
                    className="text-xl sm:text-3xl font-black text-[#1A1A1A] mt-3"
                    data-testid="tracker-current-status"
                  >
                    {isDelivered
                      ? 'Delivered — Enjoy your QuickBite meal!'
                      : isCancelled
                      ? 'This order was cancelled'
                      : `Current Stage: ${order.status}`}
                  </h2>
                </div>

                <div className="flex flex-col sm:items-end gap-2.5 self-start sm:self-auto w-full sm:w-auto">
                  <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto sm:justify-end">
                    <div className="bg-[#F8F9FA] border border-gray-200 rounded-2xl px-4 py-3 flex items-center gap-3">
                      <Clock className="w-5 h-5 text-[#0078AE] shrink-0" />
                      <div>
                        <p className="text-[11px] font-bold uppercase text-gray-500">
                          {isDelivered ? 'Completed At' : isCancelled ? 'Cancelled At' : 'Estimated Time'}
                        </p>
                        <p className="text-sm font-black text-[#1A1A1A]">
                          {isDelivered
                            ? getTimestampForStage('Delivered') || formatTime(order.updatedAt)
                            : isCancelled
                            ? getTimestampForStage('Cancelled') || formatTime(order.updatedAt)
                            : order.deliveryType === 'pickup'
                            ? '15 - 20 mins'
                            : '25 - 35 mins'}
                        </p>
                      </div>
                    </div>

                    {canCancelOnline && (
                      <button
                        type="button"
                        onClick={() => setCancelModalOpen(true)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] py-2.5 rounded-xl bg-white border border-[#E31837] text-[#E31837] hover:bg-red-50 text-xs font-extrabold uppercase tracking-wider transition-colors active:scale-95"
                        data-testid="track-cancel-order-btn"
                      >
                        <Ban className="w-3.5 h-3.5 shrink-0" />
                        Cancel Order
                      </button>
                    )}
                  </div>

                  {canCancelOnline && (
                    <p className="text-[11px] font-semibold text-gray-500 sm:text-right">
                      Free cancellation available until baking begins.
                    </p>
                  )}

                  {isPastCancelStage && (
                    <div
                      className="inline-flex items-start gap-2 px-3 py-2 rounded-xl bg-[#F8F9FA] border border-gray-200 text-[11px] font-semibold text-gray-600 max-w-sm"
                      data-testid="cancel-locked-notice"
                    >
                      <Info className="w-3.5 h-3.5 text-[#0078AE] shrink-0 mt-0.5" />
                      <span>
                        Your order is already being prepared/baked and can no longer be cancelled
                        online. Need help? Call{' '}
                        <a
                          href="tel:03001112233"
                          className="font-extrabold text-[#0078AE] hover:underline whitespace-nowrap"
                        >
                          0300-1112233
                        </a>
                        .
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Mobile Vertical Timeline Stepper (< md) */}
              {!isCancelled && (
                <div className="mt-6 md:hidden">
                  {TRACKER_STEPS.map((step, index) => {
                    const StepIcon = step.icon;
                    const isCompleted = isDelivered || index < currentStageIndex;
                    const isCurrent = !isDelivered && index === currentStageIndex;
                    const stageTime =
                      getTimestampForStage(step.key) ||
                      (index === 4 && isDelivered ? getTimestampForStage('Delivered') : null);
                    const isLast = index === TRACKER_STEPS.length - 1;

                    const displaySubtitle =
                      index === 4 && order.deliveryType === 'pickup'
                        ? 'Ready for Pickup'
                        : index === 4 && isDelivered
                        ? 'Delivered!'
                        : step.subtitle;

                    return (
                      <div key={step.key} className="flex gap-3.5 relative">
                        {/* Left Icon + Vertical Connecting Line */}
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all border-2 z-10 ${
                              isCompleted
                                ? 'bg-[#0078AE] border-[#0078AE] text-white shadow-sm'
                                : isCurrent
                                ? 'bg-[#E31837] border-[#E31837] text-white shadow-md ring-4 ring-red-100'
                                : 'bg-[#F8F9FA] border-gray-200 text-gray-400'
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-5 h-5" />
                            ) : (
                              <StepIcon className={`w-5 h-5 ${isCurrent ? 'animate-pulse' : ''}`} />
                            )}
                          </div>
                          {!isLast && (
                            <div
                              className={`w-1 flex-1 min-h-[26px] my-1 rounded-full ${
                                isCompleted ? 'bg-[#0078AE]' : 'bg-gray-200'
                              }`}
                            />
                          )}
                        </div>

                        {/* Right Stage Label & Timestamp */}
                        <div className={`flex-1 ${isLast ? 'pb-1' : 'pb-5'} pt-1`}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p
                              className={`text-sm font-black uppercase tracking-tight ${
                                isCurrent
                                  ? 'text-[#E31837]'
                                  : isCompleted
                                  ? 'text-[#0078AE]'
                                  : 'text-gray-400'
                              }`}
                            >
                              {index === 4 ? 'Out for Delivery → Delivered' : step.label}
                            </p>
                            {stageTime && (
                              <span className="px-2.5 py-0.5 rounded-full bg-[#E6F3FA] text-[#0078AE] text-[10px] font-extrabold">
                                {stageTime}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">{displaySubtitle}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Desktop Horizontal 5-Stage Stepper (md+) */}
              {!isCancelled && (
                <div className="hidden md:block mt-8 relative">
                  <div className="absolute top-7 left-[10%] right-[10%] h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#0078AE] via-[#0088CC] to-[#E31837] transition-all duration-700 ease-out"
                      style={{ width: `${progressWidthPercent}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-5 gap-3 relative z-10">
                    {TRACKER_STEPS.map((step, index) => {
                      const StepIcon = step.icon;
                      const isCompleted = isDelivered || index < currentStageIndex;
                      const isCurrent = !isDelivered && index === currentStageIndex;
                      const stageTime =
                        getTimestampForStage(step.key) ||
                        (index === 4 && isDelivered ? getTimestampForStage('Delivered') : null);

                      const displaySubtitle =
                        index === 4 && order.deliveryType === 'pickup'
                          ? 'Ready for Pickup'
                          : index === 4 && isDelivered
                          ? 'Delivered!'
                          : step.subtitle;

                      return (
                        <div
                          key={step.key}
                          className="flex flex-col items-center text-center gap-2.5"
                          data-testid={`tracker-step-${step.key}`}
                        >
                          <div
                            className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-300 border-2 ${
                              isCompleted
                                ? 'bg-[#0078AE] border-[#0078AE] text-white shadow-md'
                                : isCurrent
                                ? 'bg-[#E31837] border-[#E31837] text-white shadow-lg scale-105 ring-4 ring-red-100'
                                : 'bg-[#F8F9FA] border-gray-200 text-gray-400'
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-6 h-6" />
                            ) : (
                              <StepIcon className={`w-6 h-6 ${isCurrent ? 'animate-pulse' : ''}`} />
                            )}
                          </div>

                          <div>
                            <p
                              className={`text-sm font-black uppercase tracking-tight ${
                                isCurrent
                                  ? 'text-[#E31837]'
                                  : isCompleted
                                  ? 'text-[#0078AE]'
                                  : 'text-gray-400'
                              }`}
                            >
                              {index === 4 ? 'Out for Delivery → Delivered' : step.label}
                            </p>
                            <p className="text-[11px] text-gray-500 mt-0.5">{displaySubtitle}</p>
                            {stageTime && (
                              <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#E6F3FA] text-[#0078AE] text-[10px] font-extrabold">
                                {stageTime}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Delivered Banner */}
              {isDelivered && (
                <div className="mt-6 sm:mt-8 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <PackageCheck className="w-6 h-6 text-emerald-700 shrink-0" />
                    <div>
                      <p className="text-sm font-black text-emerald-900">
                        Order Completed &amp; Delivered
                      </p>
                      <p className="text-xs text-emerald-700">
                        Delivered at{' '}
                        {getTimestampForStage('Delivered') || formatTime(order.updatedAt)}
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/"
                    className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold uppercase active:scale-95"
                  >
                    Order Again
                  </Link>
                </div>
              )}

              {/* Cancelled Banner */}
              {isCancelled && (
                <div
                  className="mt-6 p-4 sm:p-5 rounded-2xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  data-testid="order-cancelled-banner"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <XCircle className="w-6 h-6 text-[#E31837] shrink-0 mt-0.5" />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-black uppercase tracking-tight text-[#1A1A1A]">
                          Order Cancelled
                        </p>
                        <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#E31837] text-white">
                          {order.cancelledBy === 'admin'
                            ? 'Cancelled by Admin'
                            : 'Cancelled by Customer'}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-gray-600">
                        Cancelled at{' '}
                        {getTimestampForStage('Cancelled') || formatTime(order.updatedAt)}
                      </p>
                      {order.cancelReason && (
                        <p className="text-xs text-[#E31837] font-bold break-words">
                          Reason: {order.cancelReason}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href="tel:03001112233"
                      className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-gray-300 text-xs font-extrabold text-[#1A1A1A] hover:border-[#0078AE]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#0078AE]" />
                      Support
                    </a>
                    <Link
                      to="/"
                      className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 rounded-xl bg-[#0078AE] hover:bg-[#006290] text-white text-xs font-extrabold uppercase tracking-wide active:scale-95"
                      data-testid="cancelled-order-again-btn"
                    >
                      Order Again / Back to Menu
                    </Link>
                  </div>
                </div>
              )}
            </section>

            {/* Order Summary & Delivery Details */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
              <div className="md:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-6 shadow-card">
                <h3 className="text-sm font-black uppercase tracking-wider text-[#1A1A1A] mb-4">
                  Items Ordered ({order.items.length})
                </h3>
                <div className="divide-y divide-gray-100">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="py-3 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#1A1A1A]">
                          {item.quantity}x {item.name}
                        </p>
                        <p className="text-xs font-semibold text-[#0078AE]">{item.optionName}</p>
                        {item.kitchenInstructions && (
                          <p className="text-xs text-gray-500 italic mt-0.5">
                            Kitchen Note: {item.kitchenInstructions}
                          </p>
                        )}
                      </div>
                      <span className="text-sm font-black text-[#1A1A1A] shrink-0">
                        {formatPKR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 space-y-1.5 text-xs">
                  {order.discount > 0 && (
                    <div className="flex justify-between font-bold text-emerald-600">
                      <span>Voucher Discount ({order.voucherCode})</span>
                      <span>- {formatPKR(order.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-gray-600">
                    <span>Delivery Fee</span>
                    <span>{order.deliveryFee === 0 ? 'FREE' : formatPKR(order.deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between text-base font-black text-[#1A1A1A] pt-2">
                    <span>Total ({order.paymentMethod})</span>
                    <span className="text-[#0078AE]">{formatPKR(order.totalAmount)}</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-6 shadow-card space-y-5">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-[#1A1A1A] mb-3">
                    {order.deliveryType === 'delivery' ? 'Delivery Details' : 'Pickup Details'}
                  </h3>
                  <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-gray-200 space-y-2 text-xs">
                    <div className="flex items-start gap-2.5">
                      {order.deliveryType === 'delivery' ? (
                        <MapPin className="w-4 h-4 text-[#0078AE] mt-0.5 shrink-0" />
                      ) : (
                        <Store className="w-4 h-4 text-[#0078AE] mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-bold text-[#1A1A1A] break-words">
                          {typeof order.deliveryAddress === 'string'
                            ? order.deliveryAddress
                            : order.deliveryAddress?.address || order.deliveryAddress?.branchName}
                        </p>
                        {order.deliveryAddress?.area && (
                          <p className="text-gray-500 mt-0.5">
                            {[order.deliveryAddress.floor, order.deliveryAddress.area]
                              .filter(Boolean)
                              .join(' • ')}
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="font-semibold text-gray-600 pt-1">
                      Customer: <span className="text-[#1A1A1A]">{order.customerName}</span> •{' '}
                      {order.phone}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-2.5">
                    Stage Timeline
                  </h3>
                  <div className="space-y-2">
                    {order.statusHistory?.map((entry, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-[#F8F9FA]"
                      >
                        <span className="font-bold text-[#1A1A1A]">{entry.status}</span>
                        <span className="font-semibold text-[#0078AE]">
                          {formatTime(entry.timestamp)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <CancelOrderModal
        order={cancelModalOpen ? order : null}
        onClose={() => setCancelModalOpen(false)}
        onCancelled={(updated) => setOrder(updated)}
      />
    </div>
  );
}
