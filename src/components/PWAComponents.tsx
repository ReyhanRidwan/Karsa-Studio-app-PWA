import React, { useState } from 'react';
import { Download, Share, Smartphone, WifiOff, X, CheckCircle2 } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-xl bg-[#141413] px-4 py-2 text-xs font-medium text-[#F7F6F3] shadow-lg border border-[#C99A3B]/40 whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#C99A3B] shrink-0" />
      <span>Mode Offline — Data tersimpan di perangkat</span>
    </div>
  );
};

interface InstallModalProps {
  open: boolean;
  onClose: () => void;
  isIOS: boolean;
}

const InstallGuideModal: React.FC<InstallModalProps> = ({ open, onClose, isIOS }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-xl border border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto mb-4 sm:hidden" />
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#141413] text-[#C99A3B] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#141413]">Pasang Aplikasi ke Layar Utama</h3>
              <p className="text-xs text-stone-500 mt-0.5">Akses lebih cepat seperti aplikasi native</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan pasang aplikasi"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-3 text-sm text-stone-700">
          {isIOS ? (
            <>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F7F6F3] border border-stone-200">
                <span className="w-6 h-6 rounded-lg bg-[#141413] text-[#C99A3B] text-xs font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <p className="leading-relaxed">
                  Ketuk tombol <strong className="inline-flex items-center gap-1 text-[#141413]">Bagikan <Share className="w-3.5 h-3.5 inline" /></strong> di bilah bawah Safari.
                </p>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F7F6F3] border border-stone-200">
                <span className="w-6 h-6 rounded-lg bg-[#141413] text-[#C99A3B] text-xs font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <p className="leading-relaxed">
                  Gulir ke bawah lalu pilih <strong className="text-[#141413]">Tambahkan ke Layar Utama</strong>.
                </p>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F7F6F3] border border-stone-200">
                <span className="w-6 h-6 rounded-lg bg-[#141413] text-[#C99A3B] text-xs font-bold flex items-center justify-center shrink-0">
                  3
                </span>
                <p className="leading-relaxed">
                  Ketuk <strong className="text-[#141413]">Tambah</strong> di pojok kanan atas.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F7F6F3] border border-stone-200">
                <span className="w-6 h-6 rounded-lg bg-[#141413] text-[#C99A3B] text-xs font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <p className="leading-relaxed">
                  Buka menu browser (ikon titik tiga <strong className="text-[#141413]">⋮</strong> di Chrome/Edge atau ikon pasang di bilah alamat).
                </p>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F7F6F3] border border-stone-200">
                <span className="w-6 h-6 rounded-lg bg-[#141413] text-[#C99A3B] text-xs font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <p className="leading-relaxed">
                  Pilih <strong className="text-[#141413]">Instal aplikasi</strong> atau <strong className="text-[#141413]">Tambahkan ke Layar utama</strong>.
                </p>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full min-h-[48px] rounded-2xl bg-[#141413] text-white text-sm font-semibold hover:bg-[#262523] active:scale-[0.99] transition"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
};

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  const handleClick = async () => {
    if (isInstallable) {
      const result = await install();
      if (result === 'unavailable') {
        setShowGuide(true);
      }
    } else {
      setShowGuide(true);
    }
  };

  if (isInstalled) {
    if (variant === 'compact') return null;
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
        <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
        <span className="font-medium">Aplikasi sudah terpasang di perangkat ini</span>
      </div>
    );
  }

  if (variant === 'full') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          className="w-full min-h-[48px] flex items-center justify-center gap-2.5 rounded-2xl bg-[#141413] text-white px-5 py-3 text-sm font-semibold hover:bg-[#262523] active:scale-[0.99] transition"
        >
          <Download className="w-4 h-4 text-[#C99A3B] shrink-0" />
          <span>Pasang aplikasi</span>
        </button>
        <InstallGuideModal open={showGuide} onClose={() => setShowGuide(false)} isIOS={isIOS} />
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="min-h-[40px] flex items-center gap-1.5 rounded-xl bg-[#141413] text-white px-3.5 py-2 text-xs font-semibold hover:bg-[#262523] transition whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5 text-[#C99A3B] shrink-0" />
        <span>Pasang aplikasi</span>
      </button>
      <InstallGuideModal open={showGuide} onClose={() => setShowGuide(false)} isIOS={isIOS} />
    </>
  );
};

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled || dismissed) return null;

  const handleInstall = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'unavailable') {
        setShowGuide(true);
      }
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <div className="rounded-2xl bg-[#141413] text-[#F7F6F3] p-4 border border-[#2C2B28] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#262523] border border-[#C99A3B]/40 flex items-center justify-center shrink-0">
            <Download className="w-4 h-4 text-[#C99A3B]" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">Pasang Karsa Studio di HP</p>
            <p className="text-xs text-stone-300 truncate">Tetap lancar dibuka saat koneksi studio lemah</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleInstall}
            className="min-h-[40px] rounded-xl bg-[#C99A3B] text-[#141413] px-3.5 py-2 text-xs font-bold hover:bg-[#d6a84a] transition whitespace-nowrap"
          >
            Pasang aplikasi
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Tutup banner pasang aplikasi"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      <InstallGuideModal open={showGuide} onClose={() => setShowGuide(false)} isIOS={isIOS} />
    </>
  );
};
