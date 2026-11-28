import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  History,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  TeamMember,
  WardrobeCategory,
  WardrobeCheckoutInfo,
  WardrobeItem,
} from '../types';
import {
  addDaysISO,
  daysLateCount,
  formatJamMenit,
  formatTanggalPendek,
  getTodayISO,
  isOverdueDate,
} from '../utils/date';
import { WardrobeStatusLabel } from './StatusLabels';
import { WardrobeVisual } from './WardrobeIllustration';

const CATEGORIES: WardrobeCategory[] = [
  'Jas & Blazer',
  'Kebaya & Batik',
  'Gaun & Dress',
  'Kemeja & Setelan',
  'Jaket & Denim',
  'Aksesoris',
];

interface WardrobeViewProps {
  currentUser: TeamMember;
  wardrobe: WardrobeItem[];
  subView: 'katalog' | 'ringkasan';
  setSubView: (view: 'katalog' | 'ringkasan') => void;
  onCheckout: (itemId: string, info: Omit<WardrobeCheckoutInfo, 'recordedBy'>) => void;
  onReturn: (itemId: string) => void;
  onAddItem: (payload: {
    code: string;
    name: string;
    category: WardrobeCategory;
    size: string;
    color: string;
    colorHex: string;
  }) => void;
}

export const WardrobeView: React.FC<WardrobeViewProps> = ({
  currentUser,
  wardrobe,
  subView,
  setSubView,
  onCheckout,
  onReturn,
  onAddItem,
}) => {
  const today = getTodayISO();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'semua' | 'ada' | 'keluar' | 'terlambat'>('semua');
  const [categoryFilter, setCategoryFilter] = useState<'semua' | WardrobeCategory>('semua');

  // Modals
  const [checkoutTarget, setCheckoutTarget] = useState<WardrobeItem | null>(null);
  const [detailTarget, setDetailTarget] = useState<WardrobeItem | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Checkout form state
  const [borrowerName, setBorrowerName] = useState(currentUser.name);
  const [purpose, setPurpose] = useState('');
  const [checkoutDate, setCheckoutDate] = useState(today);
  const [expectedReturnDate, setExpectedReturnDate] = useState(addDaysISO(today, 2));

  // Add wardrobe form state
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<WardrobeCategory>('Jas & Blazer');
  const [newSize, setNewSize] = useState('M');
  const [newColor, setNewColor] = useState('Hitam');
  const [newColorHex, setNewColorHex] = useState('#232322');

  const availableCount = wardrobe.filter((w) => w.status === 'ada').length;
  const outItems = wardrobe.filter((w) => w.status === 'keluar');
  const overdueItems = outItems.filter((w) =>
    isOverdueDate(w.currentCheckout?.expectedReturnDate)
  );
  const onTimeOutItems = outItems.filter(
    (w) => !isOverdueDate(w.currentCheckout?.expectedReturnDate)
  );

  // Keep detailTarget synchronized with latest wardrobe state
  const activeDetailItem = detailTarget
    ? wardrobe.find((w) => w.id === detailTarget.id) ?? null
    : null;

  const filteredItems = wardrobe.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const matchesQuery =
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.color.toLowerCase().includes(q) ||
        (item.currentCheckout?.borrowerName.toLowerCase().includes(q) ?? false);
      if (!matchesQuery) return false;
    }

    if (categoryFilter !== 'semua' && item.category !== categoryFilter) return false;

    const overdue =
      item.status === 'keluar' && isOverdueDate(item.currentCheckout?.expectedReturnDate);

    if (statusFilter === 'ada' && item.status !== 'ada') return false;
    if (statusFilter === 'keluar' && item.status !== 'keluar') return false;
    if (statusFilter === 'terlambat' && !overdue) return false;

    return true;
  });

  const openCheckoutModal = (item: WardrobeItem) => {
    setBorrowerName(currentUser.name);
    setPurpose('');
    setCheckoutDate(today);
    setExpectedReturnDate(addDaysISO(today, 2));
    setCheckoutTarget(item);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutTarget || !borrowerName.trim() || !purpose.trim()) return;
    onCheckout(checkoutTarget.id, {
      borrowerName: borrowerName.trim(),
      purpose: purpose.trim(),
      checkoutDate,
      expectedReturnDate,
    });
    setCheckoutTarget(null);
  };

  const handleAddItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newName.trim()) return;
    onAddItem({
      code: newCode,
      name: newName,
      category: newCategory,
      size: newSize,
      color: newColor,
      colorHex: newColorHex,
    });
    setNewCode('');
    setNewName('');
    setAddModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header & Sub-View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#141413]">Data Pakaian Studio</h1>
          <p className="text-sm text-stone-500 mt-0.5">
            Pantau stok di studio, catat pakaian keluar, dan cek tenggat pengembalian.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE6]">
            <button
              type="button"
              onClick={() => setSubView('katalog')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                subView === 'katalog'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-stone-600 hover:text-[#141413]'
              }`}
            >
              Katalog ({wardrobe.length})
            </button>
            <button
              type="button"
              onClick={() => setSubView('ringkasan')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                subView === 'ringkasan'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-stone-600 hover:text-[#141413]'
              }`}
            >
              Ringkasan ({outItems.length} keluar)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            aria-label="Tambah pakaian baru"
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#141413] text-white px-3.5 py-2 text-xs font-semibold hover:bg-[#262523] shrink-0"
          >
            <Plus className="w-4 h-4 text-[#C99A3B]" />
            <span className="hidden sm:inline">Tambah Item</span>
          </button>
        </div>
      </div>

      {subView === 'ringkasan' ? (
        /* SUMMARY PAGE */
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-white border border-stone-200 p-5">
              <p className="text-xs font-medium text-stone-500">Ada di studio</p>
              <p className="font-display text-3xl font-bold text-emerald-700 tabular-nums mt-1.5">
                {availableCount}
              </p>
              <p className="text-xs text-stone-500 mt-1">Siap dipakai pemotretan</p>
            </div>

            <div className="rounded-2xl bg-white border border-stone-200 p-5">
              <p className="text-xs font-medium text-stone-500">Total sedang keluar</p>
              <p className="font-display text-3xl font-bold text-amber-700 tabular-nums mt-1.5">
                {outItems.length}
              </p>
              <p className="text-xs text-stone-500 mt-1">Sedang dibawa / fitting</p>
            </div>

            <div
              className={`rounded-2xl border p-5 ${
                overdueItems.length > 0
                  ? 'bg-red-50 border-red-200'
                  : 'bg-white border-stone-200'
              }`}
            >
              <p
                className={`text-xs font-medium ${
                  overdueItems.length > 0 ? 'text-red-700' : 'text-stone-500'
                }`}
              >
                Lewat tenggat kembali
              </p>
              <p
                className={`font-display text-3xl font-bold tabular-nums mt-1.5 ${
                  overdueItems.length > 0 ? 'text-red-700' : 'text-[#141413]'
                }`}
              >
                {overdueItems.length}
              </p>
              <p
                className={`text-xs mt-1 ${
                  overdueItems.length > 0 ? 'text-red-700' : 'text-stone-500'
                }`}
              >
                {overdueItems.length > 0 ? 'Perlu segera ditagih' : 'Tidak ada keterlambatan'}
              </p>
            </div>
          </div>

          {/* Overdue Items Section */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <h2 className="font-display text-lg font-bold text-red-800">
                Lewat Tenggat Pengembalian ({overdueItems.length})
              </h2>
            </div>

            {overdueItems.length === 0 ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 flex items-center gap-3 text-sm text-emerald-800">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Semua pakaian yang keluar masih dalam batas waktu pengembalian.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {overdueItems.map((item) => {
                  const lateDays = daysLateCount(item.currentCheckout!.expectedReturnDate);
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-red-50/70 border border-red-200 p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <WardrobeVisual
                          photoUrl={item.photoUrl}
                          silhouette={item.silhouette}
                          colorHex={item.colorHex}
                          colorName={item.color}
                          name={item.name}
                          className="w-20 h-20 rounded-xl shrink-0 border border-red-200"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="font-mono text-xs font-semibold text-red-800">
                              {item.code}
                            </span>
                            <span className="text-xs font-bold text-red-700 tabular-nums">
                              Terlambat {lateDays} hari
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-sm text-[#141413] mt-1">
                            {item.name}
                          </h3>
                          <p className="text-xs text-stone-700 mt-1">
                            Dibawa: <strong>{item.currentCheckout?.borrowerName}</strong>
                          </p>
                          <p className="text-xs text-stone-600 mt-0.5">
                            Keperluan: {item.currentCheckout?.purpose}
                          </p>
                          <p className="text-xs font-semibold text-red-700 mt-1 tabular-nums">
                            Tenggat: {formatTanggalPendek(item.currentCheckout!.expectedReturnDate)}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailTarget(item)}
                          className="min-h-[44px] px-3.5 rounded-xl border border-red-200 bg-white text-xs font-semibold text-[#141413] hover:bg-stone-50"
                        >
                          Riwayat
                        </button>
                        <button
                          type="button"
                          onClick={() => onReturn(item.id)}
                          className="flex-1 min-h-[44px] rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 inline-flex items-center justify-center gap-1.5"
                        >
                          <ArrowDownLeft className="w-4 h-4" />
                          <span>Tandai kembali</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Other Out Items Section */}
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#141413]">
              Sedang Keluar Sesuai Jadwal ({onTimeOutItems.length})
            </h2>

            {onTimeOutItems.length === 0 ? (
              <p className="text-xs text-stone-500 rounded-2xl bg-white border border-stone-200 p-5">
                Tidak ada item keluar lainnya.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {onTimeOutItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white border border-stone-200 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <WardrobeVisual
                        photoUrl={item.photoUrl}
                        silhouette={item.silhouette}
                        colorHex={item.colorHex}
                        colorName={item.color}
                        name={item.name}
                        className="w-20 h-20 rounded-xl shrink-0 border border-stone-200"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-stone-600">
                            {item.code}
                          </span>
                          <WardrobeStatusLabel status={item.status} />
                        </div>
                        <h3 className="font-display font-bold text-sm text-[#141413] mt-1">
                          {item.name}
                        </h3>
                        <p className="text-xs text-stone-700 mt-1">
                          Dibawa: <strong>{item.currentCheckout?.borrowerName}</strong>
                        </p>
                        <p className="text-xs text-stone-500 mt-0.5 tabular-nums">
                          Perkiraan kembali:{' '}
                          {formatTanggalPendek(item.currentCheckout!.expectedReturnDate)}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailTarget(item)}
                        className="min-h-[44px] px-3.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-[#141413] hover:bg-stone-50"
                      >
                        Riwayat
                      </button>
                      <button
                        type="button"
                        onClick={() => onReturn(item.id)}
                        className="flex-1 min-h-[44px] rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 inline-flex items-center justify-center gap-1.5"
                      >
                        <ArrowDownLeft className="w-4 h-4" />
                        <span>Tandai kembali</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        /* CATALOG VIEW */
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kode, nama pakaian, warna, atau peminjam..."
                className="w-full min-h-[46px] rounded-xl bg-white border border-stone-200 pl-10 pr-4 text-sm focus:outline-none focus:border-[#141413]"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'semua' | WardrobeCategory)
              }
              aria-label="Filter kategori pakaian"
              className="min-h-[46px] rounded-xl bg-white border border-stone-200 px-3.5 text-xs font-semibold text-[#141413] focus:outline-none focus:border-[#141413]"
            >
              <option value="semua">Semua Kategori</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE6] overflow-x-auto">
            {(
              [
                { label: `Semua (${wardrobe.length})`, value: 'semua' },
                { label: `Ada di studio (${availableCount})`, value: 'ada' },
                { label: `Keluar (${outItems.length})`, value: 'keluar' },
                { label: `Lewat tenggat (${overdueItems.length})`, value: 'terlambat' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                  statusFilter === tab.value
                    ? tab.value === 'terlambat'
                      ? 'bg-red-600 text-white'
                      : 'bg-[#141413] text-white'
                    : 'text-stone-600 hover:text-[#141413]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Wardrobe Grid */}
          {filteredItems.length === 0 ? (
            <div className="rounded-2xl bg-white border border-stone-200 p-10 text-center">
              <p className="font-display font-semibold text-base text-[#141413]">
                Pakaian tidak ditemukan
              </p>
              <p className="text-xs text-stone-500 mt-1">
                Coba ubah kata kunci pencarian atau reset filter kategori.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredItems.map((item) => {
                const overdue =
                  item.status === 'keluar' &&
                  isOverdueDate(item.currentCheckout?.expectedReturnDate);

                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl bg-white border overflow-hidden flex flex-col justify-between ${
                      overdue ? 'border-red-300' : 'border-stone-200'
                    }`}
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setDetailTarget(item)}
                        className="w-full text-left block focus:outline-none"
                      >
                        <WardrobeVisual
                          photoUrl={item.photoUrl}
                          silhouette={item.silhouette}
                          colorHex={item.colorHex}
                          colorName={item.color}
                          name={item.name}
                          className="w-full aspect-[4/3]"
                        />
                      </button>

                      <div className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-stone-500">
                            {item.code}
                          </span>
                          <WardrobeStatusLabel status={item.status} overdue={overdue} />
                        </div>

                        <button
                          type="button"
                          onClick={() => setDetailTarget(item)}
                          className="text-left w-full mt-2 group"
                        >
                          <h3 className="font-display font-bold text-base text-[#141413] group-hover:text-[#A67B24] transition leading-snug">
                            {item.name}
                          </h3>
                        </button>

                        <p className="text-xs text-stone-500 mt-1">
                          {item.category} · Ukuran {item.size} · {item.color}
                        </p>

                        {item.status === 'keluar' && item.currentCheckout && (
                          <div
                            className={`mt-3 rounded-xl p-3 text-xs space-y-0.5 ${
                              overdue
                                ? 'bg-red-50 border border-red-200 text-red-900'
                                : 'bg-[#F7F6F3] text-stone-700'
                            }`}
                          >
                            <p className="font-semibold truncate">
                              Dibawa: {item.currentCheckout.borrowerName}
                            </p>
                            <p className="truncate opacity-85">
                              {item.currentCheckout.purpose}
                            </p>
                            <p className="tabular-nums font-medium">
                              Kembali: {formatTanggalPendek(item.currentCheckout.expectedReturnDate)}
                              {overdue &&
                                ` (Lewat ${daysLateCount(item.currentCheckout.expectedReturnDate)} hari)`}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="px-4 pb-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailTarget(item)}
                        aria-label={`Lihat riwayat ${item.name}`}
                        className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50 inline-flex items-center justify-center gap-1.5"
                      >
                        <History className="w-4 h-4 text-stone-500" />
                        <span>Riwayat</span>
                      </button>

                      {item.status === 'ada' ? (
                        <button
                          type="button"
                          onClick={() => openCheckoutModal(item)}
                          className="flex-1 min-h-[44px] rounded-xl bg-[#141413] text-white text-xs font-semibold hover:bg-[#262523] inline-flex items-center justify-center gap-1.5 transition"
                        >
                          <ArrowUpRight className="w-4 h-4 text-[#C99A3B]" />
                          <span>Catat Keluar</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onReturn(item.id)}
                          className="flex-1 min-h-[44px] rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 inline-flex items-center justify-center gap-1.5 transition"
                        >
                          <ArrowDownLeft className="w-4 h-4" />
                          <span>Tandai kembali</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
          onClick={() => setCheckoutTarget(null)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-xl border border-stone-200 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-[#A67B24]">
                  {checkoutTarget.code}
                </p>
                <h2 className="font-display text-lg font-bold text-[#141413] mt-0.5">
                  Catat Pakaian Keluar
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">{checkoutTarget.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutTarget(null)}
                aria-label="Tutup form catat keluar"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Dibawa Siapa
                </label>
                <input
                  type="text"
                  required
                  value={borrowerName}
                  onChange={(e) => setBorrowerName(e.target.value)}
                  placeholder="Nama anggota tim atau klien/PH"
                  className="w-full min-h-[46px] rounded-xl border border-stone-300 px-3.5 text-sm focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Untuk Keperluan Apa
                </label>
                <input
                  type="text"
                  required
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Contoh: Pemotretan outdoor Kemang / Fitting klien"
                  className="w-full min-h-[46px] rounded-xl border border-stone-300 px-3.5 text-sm focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Tanggal Keluar
                  </label>
                  <input
                    type="date"
                    required
                    value={checkoutDate}
                    onChange={(e) => setCheckoutDate(e.target.value)}
                    className="w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm tabular-nums focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Perkiraan Kembali
                  </label>
                  <input
                    type="date"
                    required
                    value={expectedReturnDate}
                    onChange={(e) => setExpectedReturnDate(e.target.value)}
                    className="w-full min-h-[46px] rounded-xl border border-stone-300 px-3 text-sm tabular-nums focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setCheckoutTarget(null)}
                  className="flex-1 min-h-[48px] rounded-xl border border-stone-300 text-sm font-semibold text-stone-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[48px] rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-[#262523]"
                >
                  Simpan Status Keluar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail & History Modal */}
      {activeDetailItem && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
          onClick={() => setDetailTarget(null)}
        >
          <div
            className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-xl border border-stone-200 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto mb-4 sm:hidden" />

            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <span className="font-mono text-xs font-semibold text-[#A67B24]">
                  {activeDetailItem.code}
                </span>
                <h2 className="font-display text-xl font-bold text-[#141413] mt-0.5">
                  {activeDetailItem.name}
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  {activeDetailItem.category} · Ukuran {activeDetailItem.size} ·{' '}
                  {activeDetailItem.color}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                aria-label="Tutup detail pakaian"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <WardrobeVisual
              photoUrl={activeDetailItem.photoUrl}
              silhouette={activeDetailItem.silhouette}
              colorHex={activeDetailItem.colorHex}
              colorName={activeDetailItem.color}
              name={activeDetailItem.name}
              className="w-full aspect-[16/10] rounded-2xl border border-stone-200"
            />

            <div className="mt-4 flex items-center justify-between gap-3">
              <WardrobeStatusLabel
                status={activeDetailItem.status}
                overdue={
                  activeDetailItem.status === 'keluar' &&
                  isOverdueDate(activeDetailItem.currentCheckout?.expectedReturnDate)
                }
              />

              {activeDetailItem.status === 'ada' ? (
                <button
                  type="button"
                  onClick={() => {
                    const target = activeDetailItem;
                    setDetailTarget(null);
                    openCheckoutModal(target);
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-[#141413] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <ArrowUpRight className="w-4 h-4 text-[#C99A3B]" />
                  <span>Catat Keluar</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onReturn(activeDetailItem.id)}
                  className="min-h-[44px] px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <ArrowDownLeft className="w-4 h-4" />
                  <span>Tandai kembali</span>
                </button>
              )}
            </div>

            {activeDetailItem.status === 'keluar' && activeDetailItem.currentCheckout && (
              <div className="mt-4 rounded-2xl bg-[#F7F6F3] border border-stone-200 p-4 text-xs space-y-1">
                <p className="font-semibold text-[#141413]">
                  Sedang dibawa oleh {activeDetailItem.currentCheckout.borrowerName}
                </p>
                <p className="text-stone-600">
                  Keperluan: {activeDetailItem.currentCheckout.purpose}
                </p>
                <p className="text-stone-600 tabular-nums">
                  Keluar: {formatTanggalPendek(activeDetailItem.currentCheckout.checkoutDate)} ·
                  Perkiraan kembali:{' '}
                  {formatTanggalPendek(activeDetailItem.currentCheckout.expectedReturnDate)}
                </p>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-stone-200">
              <div className="flex items-center gap-2 text-sm font-bold text-[#141413] mb-3">
                <History className="w-4 h-4 text-[#A67B24]" />
                <span>Riwayat Keluar-Masuk ({activeDetailItem.history.length})</span>
              </div>

              {activeDetailItem.history.length === 0 ? (
                <p className="text-xs text-stone-500 rounded-xl bg-[#F7F6F3] p-3.5">
                  Belum ada riwayat peminjaman keluar-masuk untuk pakaian ini.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {activeDetailItem.history.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-xl bg-[#F7F6F3] p-3.5 border border-stone-200/70 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-semibold ${
                            entry.action === 'kembali' ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {entry.action === 'kembali' ? 'Dikembalikan ke studio' : 'Dicatat keluar'}
                        </span>
                        <span className="text-stone-500 tabular-nums">
                          {formatTanggalPendek(entry.returnedAt ?? entry.checkoutDate)}{' '}
                          {formatJamMenit(entry.timestamp)}
                        </span>
                      </div>
                      <p className="text-[#141413] font-medium mt-1">{entry.borrowerName}</p>
                      <p className="text-stone-600 mt-0.5">{entry.purpose}</p>
                      <p className="text-stone-500 mt-1 text-[11px]">
                        Dicatat oleh {entry.recordedBy}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add New Wardrobe Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
          onClick={() => setAddModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-xl border border-stone-200 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="font-display text-lg font-bold text-[#141413]">
                Tambah Pakaian Baru
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Tutup form tambah pakaian"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddItemSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Kode Pakaian
                  </label>
                  <input
                    type="text"
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="KS-BLZ-21"
                    className="w-full min-h-[46px] rounded-xl border border-stone-300 px-3.5 text-sm font-mono uppercase focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Ukuran
                  </label>
                  <select
                    value={newSize}
                    onChange={(e) => setNewSize(e.target.value)}
                    className="w-full min-h-[46px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm focus:outline-none focus:border-[#141413]"
                  >
                    {['S', 'M', 'L', 'XL', 'All Size'].map((sz) => (
                      <option key={sz} value={sz}>
                        {sz}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Nama Pakaian
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Contoh: Blazer Wol Cokelat Espresso"
                  className="w-full min-h-[46px] rounded-xl border border-stone-300 px-3.5 text-sm focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Kategori
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as WardrobeCategory)}
                  className="w-full min-h-[46px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm focus:outline-none focus:border-[#141413]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Warna
                  </label>
                  <input
                    type="text"
                    required
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    placeholder="Hitam Arang"
                    className="w-full min-h-[46px] rounded-xl border border-stone-300 px-3.5 text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Swatch
                  </label>
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="w-full h-[46px] rounded-xl border border-stone-300 p-1 bg-white cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="flex-1 min-h-[48px] rounded-xl border border-stone-300 text-sm font-semibold text-stone-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[48px] rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-[#262523]"
                >
                  Simpan Pakaian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
