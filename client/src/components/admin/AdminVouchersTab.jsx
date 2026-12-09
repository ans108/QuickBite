import { useState } from 'react';
import { Plus, Trash2, Tag, ToggleLeft, ToggleRight } from 'lucide-react';
import api, { formatPKR } from '../../api/axios';
import { useToast } from '../../context/ToastContext';

export default function AdminVouchersTab({ vouchers, onRefresh }) {
  const { showToast } = useToast();

  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('percent');
  const [value, setValue] = useState('');
  const [minOrder, setMinOrder] = useState('0');
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/vouchers', {
        code: code.trim().toUpperCase(),
        discountType,
        value: Number(value),
        minOrder: Number(minOrder) || 0,
        isActive: true,
      });
      showToast(`Voucher ${code.toUpperCase()} created!`, 'success');
      setCode('');
      setValue('');
      setMinOrder('0');
      onRefresh();
    } catch (error) {
      showToast(error?.response?.data?.message || 'Failed to create voucher', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (voucher) => {
    try {
      await api.patch(`/vouchers/${voucher._id}`, { isActive: !voucher.isActive });
      showToast(
        `${voucher.code} is now ${!voucher.isActive ? 'Active' : 'Inactive'}`,
        'info'
      );
      onRefresh();
    } catch (error) {
      showToast(error?.response?.data?.message || 'Failed to toggle voucher', 'error');
    }
  };

  const handleDelete = async (voucher) => {
    try {
      await api.delete(`/vouchers/${voucher._id}`);
      showToast(`Deleted voucher ${voucher.code}`, 'success');
      onRefresh();
    } catch (error) {
      showToast(error?.response?.data?.message || 'Failed to delete voucher', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
      {/* Create Voucher Form */}
      <form
        onSubmit={handleCreate}
        className="lg:col-span-4 bg-white rounded-2xl sm:rounded-3xl border border-gray-200 p-4 sm:p-6 shadow-card space-y-4 h-fit"
      >
        <h3 className="text-base font-black uppercase text-[#1A1A1A] flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#0078AE]" />
          Create Promo Voucher
        </h3>

        <div>
          <label className="block text-xs font-extrabold uppercase text-gray-600 mb-1">
            Voucher Code *
          </label>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. FRIDAY25"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 text-base sm:text-sm font-bold uppercase outline-none focus:border-[#0078AE]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-extrabold uppercase text-gray-600 mb-1">
              Type
            </label>
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 text-base sm:text-sm outline-none focus:border-[#0078AE]"
            >
              <option value="percent">Percent (%)</option>
              <option value="flat">Flat (Rs.)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-extrabold uppercase text-gray-600 mb-1">
              Value *
            </label>
            <input
              type="number"
              required
              min="1"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={discountType === 'percent' ? '20' : '250'}
              className="w-full px-3 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 text-base sm:text-sm outline-none focus:border-[#0078AE]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase text-gray-600 mb-1">
            Minimum Order (Rs.)
          </label>
          <input
            type="number"
            min="0"
            value={minOrder}
            onChange={(e) => setMinOrder(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 text-base sm:text-sm outline-none focus:border-[#0078AE]"
          />
        </div>

        <button
          type="submit"
          disabled={creating}
          className="w-full min-h-[46px] py-3 rounded-xl bg-[#0078AE] hover:bg-[#006290] text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 active:scale-[0.99]"
        >
          <Plus className="w-4 h-4" />
          {creating ? 'Creating...' : 'Create Voucher'}
        </button>
      </form>

      {/* Mobile Voucher Cards (< md) */}
      <div className="block md:hidden space-y-3">
        {vouchers.map((voucher) => (
          <div
            key={voucher._id}
            className="bg-white rounded-2xl border border-gray-200 p-4 shadow-card flex items-center justify-between gap-3"
          >
            <div>
              <p className="text-base font-black text-[#0078AE]">{voucher.code}</p>
              <p className="text-sm font-bold text-[#1A1A1A]">
                {voucher.discountType === 'percent'
                  ? `${voucher.value}% OFF`
                  : `${formatPKR(voucher.value)} OFF`}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {voucher.minOrder > 0 ? `Min ${formatPKR(voucher.minOrder)}` : 'No minimum order'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleToggleActive(voucher)}
                className={`inline-flex items-center gap-1 px-3 min-h-[40px] rounded-xl text-xs font-extrabold border ${
                  voucher.isActive
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-gray-100 border-gray-200 text-gray-500'
                }`}
              >
                {voucher.isActive ? (
                  <>
                    <ToggleRight className="w-5 h-5" /> Active
                  </>
                ) : (
                  <>
                    <ToggleLeft className="w-5 h-5" /> Off
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(voucher)}
                className="w-10 h-10 rounded-xl bg-red-50 text-[#E31837] flex items-center justify-center active:scale-90"
                aria-label={`Delete ${voucher.code}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Vouchers Table (md+) */}
      <div className="hidden md:block lg:col-span-8 bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-card h-fit">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8F9FA] border-b border-gray-200 text-[11px] font-black uppercase tracking-wider text-gray-500">
                <th className="py-3.5 px-4">Code</th>
                <th className="py-3.5 px-4">Discount</th>
                <th className="py-3.5 px-4">Min Order</th>
                <th className="py-3.5 px-4">Active</th>
                <th className="py-3.5 px-4 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {vouchers.map((voucher) => (
                <tr key={voucher._id} className="hover:bg-[#F8F9FA]">
                  <td className="py-3.5 px-4 font-black text-[#0078AE]">{voucher.code}</td>
                  <td className="py-3.5 px-4 font-bold text-[#1A1A1A]">
                    {voucher.discountType === 'percent'
                      ? `${voucher.value}% OFF`
                      : `${formatPKR(voucher.value)} OFF`}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-semibold text-gray-600">
                    {voucher.minOrder > 0 ? formatPKR(voucher.minOrder) : 'No minimum'}
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(voucher)}
                      className={`inline-flex items-center gap-1.5 text-xs font-extrabold ${
                        voucher.isActive ? 'text-emerald-600' : 'text-gray-400'
                      }`}
                    >
                      {voucher.isActive ? (
                        <>
                          <ToggleRight className="w-6 h-6" /> Active
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="w-6 h-6" /> Inactive
                        </>
                      )}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(voucher)}
                      className="p-2 rounded-lg hover:bg-red-50 text-[#E31837]"
                      aria-label={`Delete ${voucher.code}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
