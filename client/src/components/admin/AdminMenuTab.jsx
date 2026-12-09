import { Fragment, useMemo, useRef, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  DollarSign,
  Search,
  Eye,
  EyeOff,
  Upload,
  Link2,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import api, { FALLBACK_FOOD_IMAGE, formatPKR } from '../../api/axios';
import { CATEGORY_LIST } from '../CategoryBar';
import { useToast } from '../../context/ToastContext';
import { compressImageToDataUrl } from '../../utils/compressImage';
import useBodyScrollLock from '../../hooks/useBodyScrollLock';

const EMPTY_FORM = {
  name: '',
  category: 'PIZZAS',
  subCategory: '',
  description: '',
  image: '',
  basePrice: '',
  options: [{ name: 'Regular', price: '' }],
  badges: [],
  isAvailable: true,
};

export default function AdminMenuTab({ menuItems, onRefresh }) {
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [quickPriceId, setQuickPriceId] = useState(null);
  const [quickPriceValue, setQuickPriceValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageSizeKB, setImageSizeKB] = useState(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  useBodyScrollLock(modalOpen || Boolean(deleteTarget));

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const item of menuItems) {
      const cat = (item.category || 'OTHER').toUpperCase();
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      const catMatch =
        selectedCategory === 'ALL' ||
        (item.category || '').toUpperCase() === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q) ||
        item.subCategory?.toLowerCase().includes(q)
      );
    });
  }, [menuItems, search, selectedCategory]);

  const groupedItems = useMemo(() => {
    const order = CATEGORY_LIST.map((c) => c.key);
    const map = new Map();
    for (const item of filteredItems) {
      const cat = (item.category || 'OTHER').toUpperCase();
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(item);
    }
    return Array.from(map.entries()).sort(([a], [b]) => {
      const idxA = order.indexOf(a);
      const idxB = order.indexOf(b);
      if (idxA === -1 && idxB === -1) return a.localeCompare(b);
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
  }, [filteredItems]);

  const resetImageUiState = () => {
    setUploadingImage(false);
    setImageSizeKB(null);
    setShowUrlInput(false);
    setIsDragging(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    resetImageUiState();
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name || '',
      category: item.category || 'PIZZAS',
      subCategory: item.subCategory || '',
      description: item.description || '',
      image: item.image || '',
      basePrice: item.basePrice ?? '',
      options:
        Array.isArray(item.options) && item.options.length > 0
          ? item.options.map((o) => ({ name: o.name, price: o.price }))
          : [{ name: 'Regular', price: item.basePrice ?? '' }],
      badges: Array.isArray(item.badges) ? [...item.badges] : [],
      isAvailable: item.isAvailable !== false,
    });
    resetImageUiState();
    setModalOpen(true);
  };

  const handleImageFile = async (file) => {
    if (!file) return;
    setUploadingImage(true);
    try {
      const { dataUrl, sizeKB } = await compressImageToDataUrl(file);
      setForm((prev) => ({ ...prev, image: dataUrl }));
      setImageSizeKB(sizeKB);
      setShowUrlInput(false);
      showToast(`Image ready (${sizeKB} KB)`, 'success');
    } catch (error) {
      showToast(error.message || 'Invalid image file', 'error');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDropImage = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleToggleBadge = (badge) => {
    setForm((prev) => ({
      ...prev,
      badges: prev.badges.includes(badge)
        ? prev.badges.filter((b) => b !== badge)
        : [...prev.badges, badge],
    }));
  };

  const handleOptionChange = (index, field, value) => {
    setForm((prev) => {
      const next = [...prev.options];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, options: next };
    });
  };

  const handleAddOption = () => {
    setForm((prev) => ({
      ...prev,
      options: [...prev.options, { name: '', price: '' }],
    }));
  };

  const handleRemoveOption = (index) => {
    setForm((prev) => ({
      ...prev,
      options: prev.options.filter((_, idx) => idx !== index),
    }));
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!form.image || !form.image.trim()) {
      showToast('Please upload a dish image or paste an image URL', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        basePrice: Number(form.basePrice),
        options: form.options
          .filter((o) => o.name.trim() && o.price !== '')
          .map((o) => ({ name: o.name.trim(), price: Number(o.price) })),
      };

      if (editingItem) {
        await api.put(`/menu/${editingItem._id}`, payload);
        showToast(`Updated ${payload.name}`, 'success');
      } else {
        await api.post('/menu', payload);
        showToast(`Added ${payload.name} to menu`, 'success');
      }

      setModalOpen(false);
      onRefresh();
    } catch (error) {
      showToast(error?.response?.data?.message || 'Failed to save menu item', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPriceSave = async (itemId) => {
    const parsed = Number(quickPriceValue);
    if (Number.isNaN(parsed) || parsed < 0) {
      showToast('Enter a valid price', 'error');
      return;
    }
    try {
      await api.patch(`/menu/${itemId}`, { basePrice: parsed });
      showToast(`Price updated to ${formatPKR(parsed)}`, 'success');
      setQuickPriceId(null);
      onRefresh();
    } catch (error) {
      showToast(error?.response?.data?.message || 'Failed to update price', 'error');
    }
  };

  const handleToggleAvailability = async (item) => {
    try {
      await api.patch(`/menu/${item._id}`, { isAvailable: !item.isAvailable });
      showToast(
        `${item.name} marked ${!item.isAvailable ? 'Available' : 'Unavailable'}`,
        'info'
      );
      onRefresh();
    } catch (error) {
      showToast(error?.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/menu/${deleteTarget._id}`);
      showToast(`Deleted ${deleteTarget.name}`, 'success');
      setDeleteTarget(null);
      onRefresh();
    } catch (error) {
      showToast(error?.response?.data?.message || 'Failed to delete item', 'error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter menu items..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white sm:bg-[#F8F9FA] border border-gray-300 focus:bg-white focus:border-[#0078AE] outline-none text-base sm:text-sm"
          />
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] py-2.5 rounded-xl bg-[#0078AE] hover:bg-[#006290] text-white text-xs font-extrabold uppercase tracking-wider shadow-sm active:scale-95"
          data-testid="admin-add-item-btn"
        >
          <Plus className="w-4 h-4" />
          Add New Item
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory('ALL')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase whitespace-nowrap border transition-colors ${
            selectedCategory === 'ALL'
              ? 'bg-[#0078AE] text-white border-[#0078AE]'
              : 'bg-white text-gray-600 border-gray-200 hover:border-[#0078AE]'
          }`}
          data-testid="admin-cat-filter-ALL"
        >
          ALL ({menuItems.length})
        </button>
        {CATEGORY_LIST.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setSelectedCategory(c.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase whitespace-nowrap border transition-colors ${
              selectedCategory === c.key
                ? 'bg-[#0078AE] text-white border-[#0078AE]'
                : 'bg-white text-gray-600 border-gray-200 hover:border-[#0078AE]'
            }`}
            data-testid={`admin-cat-filter-${c.key}`}
          >
            {c.label} ({categoryCounts[c.key] || 0})
          </button>
        ))}
      </div>

      {/* Mobile Categorized Product Cards (< md) */}
      <div className="block md:hidden space-y-5">
        {groupedItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-sm font-bold text-gray-500">
            No menu items match your filter.
          </div>
        ) : (
          groupedItems.map(([catName, catItems]) => (
            <div key={catName} className="space-y-2.5">
              <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#E6F3FA]/70 border border-[#0078AE]/20">
                <span className="text-xs font-black uppercase tracking-wider text-[#0078AE]">
                  {catName}
                </span>
                <span className="text-[11px] font-bold text-gray-600">
                  {catItems.length} {catItems.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="space-y-2.5">
                {catItems.map((item) => {
                  const isEditingPrice = quickPriceId === item._id;
                  return (
                    <div
                      key={item._id}
                      className="bg-white rounded-2xl border border-gray-200 p-3.5 shadow-card space-y-3"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                          }}
                          className="w-16 h-16 rounded-full object-cover border border-gray-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-extrabold text-[#1A1A1A] text-sm leading-snug">
                            {item.name}
                          </p>
                          {item.subCategory && (
                            <p className="text-[10px] font-bold text-gray-400 uppercase mt-0.5">
                              {item.subCategory}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                            {item.badges?.map((b) => (
                              <span
                                key={b}
                                className={`text-[9px] font-black px-1.5 py-0.5 rounded text-white ${
                                  b === 'DEAL' ? 'bg-[#0078AE]' : 'bg-[#E31837]'
                                }`}
                              >
                                {b}
                              </span>
                            ))}
                            <button
                              type="button"
                              onClick={() => handleToggleAvailability(item)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                                item.isAvailable
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-gray-200 text-gray-600'
                              }`}
                            >
                              {item.isAvailable ? (
                                <>
                                  <Eye className="w-3 h-3" /> Available
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3 h-3" /> Hidden
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {isEditingPrice ? (
                        <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                          <input
                            type="number"
                            min="0"
                            value={quickPriceValue}
                            onChange={(e) => setQuickPriceValue(e.target.value)}
                            className="flex-1 px-3 py-2 rounded-xl border border-[#0078AE] text-base font-bold outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleQuickPriceSave(item._id)}
                            className="px-4 min-h-[42px] rounded-xl bg-emerald-600 text-white text-xs font-extrabold uppercase active:scale-95"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setQuickPriceId(null)}
                            className="px-3 min-h-[42px] rounded-xl bg-gray-100 text-gray-700 text-xs font-extrabold uppercase active:scale-95"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                          <span className="text-base font-black text-[#0078AE]">
                            {formatPKR(item.basePrice)}
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setQuickPriceId(item._id);
                                setQuickPriceValue(String(item.basePrice));
                              }}
                              className="inline-flex items-center gap-1 px-3 min-h-[40px] rounded-xl bg-[#E6F3FA] text-[#0078AE] text-xs font-extrabold uppercase active:scale-95"
                            >
                              <DollarSign className="w-3.5 h-3.5" />
                              Price
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="w-10 h-10 rounded-xl bg-[#F8F9FA] text-[#0078AE] flex items-center justify-center active:scale-90"
                              aria-label="Edit item"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="w-10 h-10 rounded-xl bg-red-50 text-[#E31837] flex items-center justify-center active:scale-90"
                              aria-label="Delete item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Categorized Menu Table (md+) */}
      <div className="hidden md:block bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8F9FA] border-b border-gray-200 text-[11px] font-black uppercase tracking-wider text-gray-500">
                <th className="py-3.5 px-4">Item</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Base Price</th>
                <th className="py-3.5 px-4">Options</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {groupedItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm font-bold text-gray-500">
                    No menu items match your filter.
                  </td>
                </tr>
              ) : (
                groupedItems.map(([catName, catItems]) => (
                  <Fragment key={catName}>
                    <tr className="bg-[#E6F3FA]/50 border-y border-gray-200">
                      <td colSpan={6} className="py-2 px-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black uppercase tracking-wider text-[#0078AE]">
                            {catName}
                          </span>
                          <span className="text-[11px] font-bold text-gray-500">
                            {catItems.length} {catItems.length === 1 ? 'item' : 'items'}
                          </span>
                        </div>
                      </td>
                    </tr>
                    {catItems.map((item) => {
                      const isEditingPrice = quickPriceId === item._id;
                      return (
                        <tr key={item._id} className="hover:bg-[#F8F9FA]/70 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={item.image}
                                alt={item.name}
                                onError={(e) => {
                                  e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                                }}
                                className="w-11 h-11 rounded-full object-cover border border-gray-200 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-extrabold text-[#1A1A1A] text-xs sm:text-sm truncate max-w-[220px]">
                                  {item.name}
                                </p>
                                <div className="flex items-center gap-1 mt-0.5">
                                  {item.badges?.map((b) => (
                                    <span
                                      key={b}
                                      className={`text-[9px] font-black px-1.5 py-0.5 rounded text-white ${
                                        b === 'DEAL' ? 'bg-[#0078AE]' : 'bg-[#E31837]'
                                      }`}
                                    >
                                      {b}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="text-xs font-extrabold text-[#0078AE]">
                              {item.category}
                            </span>
                            {item.subCategory && (
                              <span className="block text-[10px] font-semibold text-gray-400">
                                {item.subCategory}
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4">
                            {isEditingPrice ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min="0"
                                  value={quickPriceValue}
                                  onChange={(e) => setQuickPriceValue(e.target.value)}
                                  className="w-24 px-2.5 py-1 rounded-lg border border-[#0078AE] text-xs font-bold outline-none"
                                  data-testid="quick-price-input"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleQuickPriceSave(item._id)}
                                  className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                                  title="Save price"
                                  data-testid="quick-price-save-btn"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setQuickPriceId(null)}
                                  className="p-1.5 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300"
                                  title="Cancel"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="font-black text-[#1A1A1A]">
                                  {formatPKR(item.basePrice)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setQuickPriceId(item._id);
                                    setQuickPriceValue(String(item.basePrice));
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#E6F3FA] hover:bg-[#0078AE] text-[#0078AE] hover:text-white text-[10px] font-extrabold uppercase transition-colors"
                                  title="Quick price edit"
                                  data-testid={`quick-price-btn-${item._id}`}
                                >
                                  <DollarSign className="w-3 h-3" />
                                  Quick Price
                                </button>
                              </div>
                            )}
                          </td>

                          <td className="py-3.5 px-4 text-xs text-gray-600">
                            {item.options?.length > 0
                              ? item.options.map((o) => `${o.name}: Rs.${o.price}`).join(' | ')
                              : 'Single Price'}
                          </td>

                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => handleToggleAvailability(item)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase ${
                                item.isAvailable
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-gray-200 text-gray-600'
                              }`}
                            >
                              {item.isAvailable ? (
                                <>
                                  <Eye className="w-3 h-3" /> Available
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3 h-3" /> Hidden
                                </>
                              )}
                            </button>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(item)}
                                className="p-2 rounded-lg bg-[#F8F9FA] hover:bg-[#E6F3FA] text-[#0078AE] transition-colors"
                                title="Edit item"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(item)}
                                className="p-2 rounded-lg bg-[#F8F9FA] hover:bg-red-50 text-[#E31837] transition-colors"
                                title="Delete item"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Item Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-t-2xl sm:rounded-3xl max-w-2xl w-full max-h-[92dvh] overflow-y-auto shadow-2xl animate-sheet-up sm:animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-6 py-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <h3 className="text-base sm:text-lg font-black uppercase text-[#1A1A1A]">
                {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-10 h-10 rounded-full bg-[#E31837] text-white flex items-center justify-center active:scale-90"
                aria-label="Close item modal"
              >
                <X className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="p-4 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-gray-600 mb-1">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="SMOKY MALAI TIKKA PIZZA"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 text-base sm:text-sm outline-none focus:border-[#0078AE]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase text-gray-600 mb-1">
                    Base Price (Rs.) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.basePrice}
                    onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
                    placeholder="850"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 text-base sm:text-sm outline-none focus:border-[#0078AE]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-gray-600 mb-1">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 text-base sm:text-sm outline-none focus:border-[#0078AE]"
                  >
                    {CATEGORY_LIST.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase text-gray-600 mb-1">
                    Sub-Category
                  </label>
                  <input
                    type="text"
                    value={form.subCategory}
                    onChange={(e) => setForm({ ...form, subCategory: e.target.value })}
                    placeholder="e.g. CLASSIC FLAVORS"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 text-base sm:text-sm outline-none focus:border-[#0078AE]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-gray-600 mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe flavors, toppings, and serving..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 text-base sm:text-sm outline-none focus:border-[#0078AE]"
                />
              </div>

              {/* Direct File Upload + Preview + Optional URL Fallback */}
              <div className="space-y-2.5">
                <label className="block text-xs font-extrabold uppercase text-gray-600">
                  Dish Photo *
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleImageFile(e.target.files?.[0])}
                  className="hidden"
                  data-testid="admin-image-file-input"
                />

                {form.image ? (
                  <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-gray-200 flex flex-col sm:flex-row items-center gap-4">
                    <img
                      src={form.image}
                      alt="Dish preview"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_FOOD_IMAGE;
                      }}
                      className="w-20 h-20 rounded-full object-cover border-2 border-[#0078AE]/30 shadow-sm shrink-0"
                    />
                    <div className="flex-1 text-center sm:text-left min-w-0">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {imageSizeKB ? `Ready • ${imageSizeKB} KB` : 'Image Ready'}
                      </span>
                      <p className="text-[11px] text-gray-500 mt-1 truncate">
                        {form.image.startsWith('data:image')
                          ? 'Compressed JPEG stored directly for instant delivery'
                          : form.image}
                      </p>
                      <div className="mt-2.5 flex items-center justify-center sm:justify-start gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-lg bg-[#E6F3FA] hover:bg-[#0078AE] text-[#0078AE] hover:text-white text-xs font-extrabold uppercase transition-colors"
                          data-testid="admin-change-image-btn"
                        >
                          Change Image
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setForm((prev) => ({ ...prev, image: '' }));
                            setImageSizeKB(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-[#E31837] text-[#E31837] hover:text-white text-xs font-extrabold uppercase transition-colors"
                          data-testid="admin-remove-image-btn"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDropImage}
                    className={`p-6 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-colors ${
                      isDragging
                        ? 'border-[#0078AE] bg-[#E6F3FA]/60'
                        : 'border-gray-300 bg-[#F8F9FA] hover:border-[#0078AE] hover:bg-[#E6F3FA]/30'
                    }`}
                    data-testid="admin-image-dropzone"
                  >
                    {uploadingImage ? (
                      <div className="flex flex-col items-center gap-2 text-[#0078AE]">
                        <Loader2 className="w-7 h-7 animate-spin" />
                        <p className="text-xs font-extrabold uppercase">Compressing image...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="w-11 h-11 rounded-2xl bg-[#E6F3FA] text-[#0078AE] flex items-center justify-center mb-1">
                          <Upload className="w-5 h-5" />
                        </div>
                        <p className="text-xs sm:text-sm font-extrabold text-[#1A1A1A]">
                          Click to Upload or Drag &amp; Drop Image
                        </p>
                        <p className="text-[11px] text-gray-500">
                          PNG, JPG, JPEG, or WebP up to 10 MB (auto-resized to 800px)
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <button
                    type="button"
                    onClick={() => setShowUrlInput((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0078AE] hover:underline"
                    data-testid="toggle-image-url-btn"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    {showUrlInput ? 'Hide image URL field' : 'Or paste an image URL instead'}
                  </button>

                  {showUrlInput && (
                    <input
                      type="text"
                      value={form.image}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, image: e.target.value }));
                        setImageSizeKB(null);
                      }}
                      placeholder="https://images.unsplash.com/..."
                      className="mt-2 w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-gray-300 text-base sm:text-sm outline-none focus:border-[#0078AE]"
                      data-testid="admin-image-url-input"
                    />
                  )}
                </div>
              </div>

              {/* Size / Option Variants */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-extrabold uppercase text-gray-600">
                    Size / Option Variants
                  </label>
                  <button
                    type="button"
                    onClick={handleAddOption}
                    className="text-xs font-extrabold text-[#0078AE] hover:underline py-1"
                  >
                    + Add Variant
                  </button>
                </div>
                <div className="space-y-2">
                  {form.options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={opt.name}
                        onChange={(e) => handleOptionChange(idx, 'name', e.target.value)}
                        placeholder="Option name (e.g. Medium 9&quot;)"
                        className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#F8F9FA] border border-gray-300 text-base sm:text-xs outline-none"
                      />
                      <input
                        type="number"
                        min="0"
                        value={opt.price}
                        onChange={(e) => handleOptionChange(idx, 'price', e.target.value)}
                        placeholder="Price (Rs.)"
                        className="w-24 sm:w-28 px-3 py-2 rounded-xl bg-[#F8F9FA] border border-gray-300 text-base sm:text-xs outline-none"
                      />
                      {form.options.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveOption(idx)}
                          className="w-9 h-9 text-[#E31837] hover:bg-red-50 rounded-lg flex items-center justify-center shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Badges & Availability */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-extrabold uppercase text-gray-600 mr-1">
                    Badges:
                  </span>
                  {['NEW', 'SPICY', 'DEAL'].map((badge) => {
                    const active = form.badges.includes(badge);
                    return (
                      <button
                        key={badge}
                        type="button"
                        onClick={() => handleToggleBadge(badge)}
                        className={`px-3 min-h-[36px] py-1 rounded-full text-xs font-black border transition-colors ${
                          active
                            ? 'bg-[#E31837] text-white border-[#E31837]'
                            : 'bg-[#F8F9FA] text-gray-600 border-gray-300'
                        }`}
                      >
                        {badge}
                      </button>
                    );
                  })}
                </div>

                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-extrabold uppercase text-[#1A1A1A] py-1">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                    className="w-4 h-4 accent-[#0078AE]"
                  />
                  Available on Menu
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[48px] py-3.5 rounded-xl bg-[#0078AE] hover:bg-[#006290] disabled:opacity-60 text-white font-black text-sm uppercase tracking-wider shadow-md active:scale-[0.99]"
              >
                {saving ? 'SAVING...' : editingItem ? 'UPDATE MENU ITEM' : 'CREATE MENU ITEM'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-black text-[#1A1A1A]">Delete Menu Item?</h3>
            <p className="text-sm text-gray-600 mt-1">
              Are you sure you want to permanently remove{' '}
              <span className="font-bold text-[#1A1A1A]">{deleteTarget.name}</span>?
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-extrabold uppercase text-gray-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-[#E31837] hover:bg-[#C1122D] text-xs font-extrabold uppercase text-white"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
