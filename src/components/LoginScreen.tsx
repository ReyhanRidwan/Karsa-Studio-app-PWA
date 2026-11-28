import React from 'react';
import { ArrowRight, ShieldCheck, Users } from 'lucide-react';
import { TeamMember } from '../types';
import { PWAInstallButton } from './PWAComponents';

interface LoginScreenProps {
  teamMembers: TeamMember[];
  onSelectUser: (memberId: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ teamMembers, onSelectUser }) => {
  const owners = teamMembers.filter((m) => m.role === 'owner');
  const members = teamMembers.filter((m) => m.role === 'anggota');

  return (
    <div className="min-h-screen bg-[#F7F6F3] text-[#141413] flex flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-3xl w-full mx-auto">
        <div className="flex items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#141413] flex items-center justify-center shrink-0">
              <span className="font-display font-bold text-lg text-[#C99A3B]">K</span>
            </div>
            <span className="font-display font-bold text-xl tracking-tight">Karsa Studio</span>
          </div>
          <PWAInstallButton variant="compact" />
        </div>

        <div className="mb-8">
          <p className="text-xs font-medium text-[#A67B24] mb-2">Portal Internal Tim Studio</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141413] [text-wrap:balance]">
            Pilih Akun Demo untuk Masuk
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-stone-600 max-w-xl leading-relaxed">
            Gunakan akun Owner untuk memantau seluruh tim dan membuat tugas, atau masuk sebagai Anggota Tim untuk memperbarui progres dan mencatat pakaian studio.
          </p>
        </div>

        <div className="space-y-6">
          <section>
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 mb-3">
              <ShieldCheck className="w-4 h-4 text-[#A67B24]" />
              <span>Owner / Manajer Studio</span>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {owners.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => onSelectUser(member.id)}
                  className="w-full text-left rounded-2xl bg-[#141413] text-white p-4 sm:p-5 border border-[#2C2B28] hover:bg-[#22211F] active:scale-[0.99] transition flex items-center justify-between gap-4 min-h-[76px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-[#262523] border border-[#C99A3B]/40 text-[#C99A3B] font-display font-bold text-base flex items-center justify-center shrink-0">
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-base text-white truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-stone-300 mt-0.5 truncate">
                        {member.jobTitle} · Akses penuh tugas, laporan &amp; pakaian
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[#C99A3B] shrink-0" />
                </button>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 mb-3">
              <Users className="w-4 h-4 text-stone-500" />
              <span>Anggota Tim ({members.length} orang)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {members.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => onSelectUser(member.id)}
                  className="w-full text-left rounded-2xl bg-white p-4 border border-stone-200 hover:border-[#C99A3B] hover:bg-[#FBF6EA]/40 active:scale-[0.99] transition flex items-center justify-between gap-3 min-h-[72px]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl font-display font-bold text-sm flex items-center justify-center shrink-0 ${member.accentBg}`}
                    >
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-sm text-[#141413] truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-stone-500 mt-0.5 truncate">{member.jobTitle}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      <footer className="max-w-3xl w-full mx-auto mt-10 pt-5 border-t border-stone-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-stone-500">
        <span>Data demo tersimpan otomatis di perangkat Anda (localStorage).</span>
        <span>Karsa Studio Operations</span>
      </footer>
    </div>
  );
};
