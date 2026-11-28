import React, { useState } from 'react';
import {
  ArrowRightLeft,
  LogOut,
  Phone,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  User,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { TeamMember } from '../types';
import { PWAInstallButton } from './PWAComponents';

interface ProfileViewProps {
  currentUser: TeamMember;
  teamMembers: TeamMember[];
  onSwitchUser: (memberId: string) => void;
  onLogout: () => void;
  onResetDemo: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  teamMembers,
  onSwitchUser,
  onLogout,
  onResetDemo,
}) => {
  const isOnline = useOnlineStatus();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const handleConfirmReset = () => {
    onResetDemo();
    setConfirmReset(false);
    setResetDone(true);
    setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#141413]">Profil &amp; Pengaturan</h1>
        <p className="text-sm text-stone-500 mt-0.5">
          Kelola akun demo aktif, pemasangan aplikasi PWA, dan data perangkat.
        </p>
      </div>

      {/* Active User Card */}
      <section className="rounded-2xl bg-[#141413] text-white p-5 sm:p-6 border border-[#2C2B28]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-[#262523] border border-[#C99A3B]/40 text-[#C99A3B] font-display font-bold text-lg flex items-center justify-center shrink-0">
              {currentUser.initials}
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C99A3B]">
                {currentUser.role === 'owner' ? (
                  <ShieldCheck className="w-3.5 h-3.5" />
                ) : (
                  <User className="w-3.5 h-3.5" />
                )}
                <span>{currentUser.role === 'owner' ? 'Owner / Manajer' : 'Anggota Tim'}</span>
              </div>
              <h2 className="font-display text-xl font-bold text-white mt-0.5 truncate">
                {currentUser.name}
              </h2>
              <p className="text-xs text-stone-300 mt-0.5 truncate">{currentUser.jobTitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 shrink-0 transition"
          >
            <LogOut className="w-4 h-4 text-[#C99A3B]" />
            <span>Keluar</span>
          </button>
        </div>

        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center gap-4 text-xs text-stone-300">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Phone className="w-3.5 h-3.5 text-[#C99A3B]" />
            {currentUser.phone}
          </span>
          <span className="inline-flex items-center gap-1.5">
            {isOnline ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                <span>Terhubung ke jaringan</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                <span>Mode Offline Aktif</span>
              </>
            )}
          </span>
        </div>
      </section>

      {/* PWA Installation Card */}
      <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FBF6EA] border border-[#C99A3B]/30 text-[#A67B24] flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-[#141413]">
              Pasang di Layar Utama HP (PWA)
            </h3>
            <p className="text-xs text-stone-600 mt-1 leading-relaxed">
              Aplikasi mendukung mode layar penuh dan tetap dapat dibuka serta mencatat perubahan saat koneksi internet di studio lemah.
            </p>
          </div>
        </div>

        <PWAInstallButton variant="full" />
      </section>

      {/* Quick Switch Demo Account */}
      <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4 text-[#A67B24]" />
          <h3 className="font-display font-bold text-base text-[#141413]">
            Ganti Akun Demo Cepat
          </h3>
        </div>
        <p className="text-xs text-stone-500">
          Berpindah peran untuk melihat tampilan Owner atau masing-masing Anggota Tim.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {teamMembers.map((member) => {
            const isActive = member.id === currentUser.id;
            return (
              <button
                key={member.id}
                type="button"
                disabled={isActive}
                onClick={() => onSwitchUser(member.id)}
                className={`min-h-[56px] text-left rounded-xl p-3 border transition flex items-center justify-between gap-2.5 ${
                  isActive
                    ? 'bg-[#FBF6EA] border-[#C99A3B] cursor-default'
                    : 'bg-[#F7F6F3] border-stone-200 hover:border-stone-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg font-display font-bold text-xs flex items-center justify-center shrink-0 ${member.accentBg}`}
                  >
                    {member.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#141413] truncate">{member.name}</p>
                    <p className="text-[11px] text-stone-500 truncate">
                      {member.role === 'owner' ? 'Owner' : member.jobTitle}
                    </p>
                  </div>
                </div>
                {isActive && (
                  <span className="text-[11px] font-bold text-[#A67B24] shrink-0">Aktif</span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Reset Demo Data */}
      <section className="rounded-2xl bg-white border border-stone-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-sm text-[#141413]">Reset Data Demo</h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Kembalikan 12 tugas dan 20 data pakaian ke kondisi awal.
          </p>
          {resetDone && (
            <p className="text-xs font-semibold text-emerald-700 mt-1.5">
              Data demo berhasil dikembalikan ke awal.
            </p>
          )}
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[44px] px-4 rounded-xl border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50 inline-flex items-center justify-center gap-1.5 shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Data</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[44px] px-3.5 rounded-xl border border-stone-300 text-xs font-semibold text-stone-600"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmReset}
              className="min-h-[44px] px-3.5 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
            >
              Ya, Reset
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
