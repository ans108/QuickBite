import { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import api, { formatPKR } from '../api/axios';
import { useToast } from '../context/ToastContext';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

const QUICK_REASONS = [
  'Ordered by mistake',
  'Want to change items or address',
  'Delivery time is too long',
  'Other',
];

export default function CancelOrderModal({ order, onClose, onCancelled }) {
  const { showToast } = useToast();

  const [selectedReason, setSelectedReason] = useState(QUICK_REASONS[0]);
  const [customNote, setCustomNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useBodyScrollLock(Boolean(order));

  useEffect(() => {
    if (order) {
      setSelectedReason(QUICK_REASONS[0]);
      setCustomNote('');
      setSubmitting(false);
      setErrorMessage('');
    }
  }, [order]);

  if (!order) return null;

  const trimmedNote = customNote.trim();

  const buildReasonPayload = () => {
    if (selectedReason === 'Other') {
      return trimmedNote || 'Other';
    }
    if (trimmedNote) {
      return `${selectedReason} — ${trimmedNote}`.slice(0, 200);
    }
    return selectedReason;
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setErrorMessage('');

    try {
      const targetId = order._id || order.orderNumber;
      const { data: updatedOrder } = await api.patch(`/orders/${encodeURIComponent(targetId)}/cancel`, {
        reason: buildReasonPayload(),
      });

      showToast(`Order ${order.orderNumber} has been cancelled`, 'info');
      if (onCancelled) {
        onCancelled(updatedOrder);
      }
      onClose();
    } catch (error) {
      const msg = error?.response?.data?.message || 'Unable to cancel this order right now.';
      setErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => !submitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-order-modal-title"
      data-testid="cancel-order-modal"
    >
      <div
        className="bg-white rounded-t-2xl sm:rounded-3xl max-w-lg w-full max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl animate-sheet-up sm:animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-red-50 text-[#E31837] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="cancel-order-modal-title"
                className="text-base sm:text-lg font-black uppercase tracking-tight text-[#1A1A1A] truncate"
              >
                Cancel Order
              </h2>
              <p className="text-xs font-bold text-gray-500">
                #{order.orderNumber} &bull;{' '}
                <span className="text-[#0078AE]">{formatPKR(order.totalAmount)}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#F8F9FA] hover:bg-red-50 text-gray-500 hover:text-[#E31837] flex items-center justify-center shrink-0 active:scale-90 transition-colors"
            aria-label="Close cancel modal"
            data-testid="cancel-modal-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleConfirm} className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Let us know why you want to cancel <strong className="text-[#1A1A1A]">#{order.orderNumber}</strong>.
              Orders can only be cancelled online before baking begins.
            </p>

            {errorMessage && (
              <div
                className="p-3 rounded-xl bg-red-50 border border-[#E31837]/30 text-xs font-bold text-[#E31837]"
                role="alert"
                data-testid="cancel-modal-error"
              >
                {errorMessage}
              </div>
            )}

            {/* Quick-Select Reason Pills */}
            <div>
              <span className="block text-[11px] font-black uppercase tracking-wider text-gray-500 mb-2">
                Select a Reason
              </span>
              <div className="flex flex-wrap gap-2">
                {QUICK_REASONS.map((reason) => {
                  const active = selectedReason === reason;
                  return (
                    <button
                      key={reason}
                      type="button"
                      disabled={submitting}
                      onClick={() => setSelectedReason(reason)}
                      className={`px-3.5 min-h-[40px] py-2 rounded-xl text-xs font-bold text-left transition-all border active:scale-[0.98] ${
                        active
                          ? 'bg-red-50 text-[#E31837] border-[#E31837] shadow-sm'
                          : 'bg-[#F8F9FA] text-[#1A1A1A] border-gray-200 hover:border-gray-300'
                      }`}
                      data-testid={`cancel-reason-pill-${reason}`}
                    >
                      {reason}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Note */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="cancel-order-note"
                  className="text-[11px] font-black uppercase tracking-wider text-gray-500"
                >
                  {selectedReason === 'Other'
                    ? 'Please share details (Optional)'
                    : 'Additional Note (Optional)'}
                </label>
                <span className="text-[11px] font-semibold text-gray-400">
                  {customNote.length}/200
                </span>
              </div>
              <textarea
                id="cancel-order-note"
                rows={3}
                maxLength={200}
                disabled={submitting}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder={
                  selectedReason === 'Other'
                    ? 'Tell us why you are cancelling this order...'
                    : 'Add any extra details for our team (optional)...'
                }
                className="w-full rounded-xl border border-gray-300 bg-[#F8F9FA] focus:bg-white focus:border-[#0078AE] outline-none p-3 text-base sm:text-sm text-[#1A1A1A] resize-none transition-colors"
                data-testid="cancel-reason-note-input"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-gray-100 bg-[#F8F9FA] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 shrink-0">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="w-full sm:w-auto px-5 min-h-[44px] py-2.5 rounded-xl bg-white border border-gray-300 hover:border-[#0078AE] text-xs font-black uppercase tracking-wider text-[#1A1A1A] transition-colors active:scale-95"
              data-testid="keep-order-btn"
            >
              Keep Order
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[44px] py-2.5 rounded-xl bg-[#E31837] hover:bg-[#C1122D] disabled:opacity-60 text-white text-xs font-black uppercase tracking-wider shadow-md transition-colors active:scale-95"
              data-testid="confirm-cancellation-btn"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Cancelling...' : 'Confirm Cancellation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
