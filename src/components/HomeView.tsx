import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Plus,
  Shirt,
} from 'lucide-react';
import { AppTab, StudioTask, TaskStatus, TeamMember, WardrobeItem } from '../types';
import {
  daysLateCount,
  formatTanggalLengkap,
  formatTanggalPendek,
  getTodayISO,
  isOverdueDate,
} from '../utils/date';
import { PWAInstallBanner } from './PWAComponents';
import { TaskPriorityLabel, TaskStatusLabel } from './StatusLabels';

interface HomeViewProps {
  currentUser: TeamMember;
  teamMembers: TeamMember[];
  tasks: StudioTask[];
  wardrobe: WardrobeItem[];
  onNavigate: (tab: AppTab) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  onOpenCreateTask: () => void;
  onOpenTaskDetail: (taskId: string) => void;
  onOpenWardrobeSummary: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  currentUser,
  teamMembers,
  tasks,
  wardrobe,
  onNavigate,
  onUpdateTaskStatus,
  onOpenCreateTask,
  onOpenTaskDetail,
  onOpenWardrobeSummary,
}) => {
  const isOwner = currentUser.role === 'owner';
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO());

  const relevantTasks = isOwner
    ? tasks.filter((t) => t.date === selectedDate)
    : tasks.filter((t) => t.date === selectedDate && t.assigneeId === currentUser.id);

  const countDone = relevantTasks.filter((t) => t.status === 'selesai').length;
  const countInProgress = relevantTasks.filter((t) => t.status === 'dikerjakan').length;
  const countPending = relevantTasks.filter((t) => t.status === 'belum').length;
  const totalTasks = relevantTasks.length;
  const completionPct = totalTasks > 0 ? Math.round((countDone / totalTasks) * 100) : 0;

  const staffMembers = teamMembers.filter((m) => m.role === 'anggota');

  const availableWardrobe = wardrobe.filter((w) => w.status === 'ada').length;
  const outWardrobe = wardrobe.filter((w) => w.status === 'keluar');
  const overdueWardrobe = outWardrobe.filter((w) =>
    isOverdueDate(w.currentCheckout?.expectedReturnDate)
  );

  // SVG progress ring geometry
  const ringRadius = 32;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (completionPct / 100) * ringCircumference;

  return (
    <div className="space-y-6">
      <PWAInstallBanner />

      {/* Greeting & Date Context */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#A67B24]">
            {isOwner ? 'Ringkasan Operasional Owner' : `Ruang Kerja · ${currentUser.jobTitle}`}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141413] mt-1 [text-wrap:balance]">
            Halo, {currentUser.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-stone-500 mt-1">{formatTanggalLengkap(selectedDate)}</p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <label className="flex items-center gap-2 rounded-xl bg-white border border-stone-200 px-3 py-2 min-h-[44px] text-sm text-[#141413]">
            <Calendar className="w-4 h-4 text-stone-500 shrink-0" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value || getTodayISO())}
              aria-label="Filter tanggal ringkasan"
              className="bg-transparent text-sm font-medium focus:outline-none tabular-nums"
            />
          </label>
          {isOwner && (
            <button
              type="button"
              onClick={onOpenCreateTask}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#141413] text-white px-4 py-2.5 text-sm font-semibold hover:bg-[#262523] active:scale-[0.98] transition whitespace-nowrap"
            >
              <Plus className="w-4 h-4 text-[#C99A3B]" />
              <span>Buat Tugas</span>
            </button>
          )}
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Daily Task Summary Card */}
        <section className="lg:col-span-7 rounded-2xl bg-white border border-stone-200 p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
                <ClipboardList className="w-4 h-4 text-[#A67B24]" />
                <span>{isOwner ? 'Progres Tugas Tim' : 'Tugas Saya'}</span>
              </div>
              <p className="font-display text-3xl font-bold text-[#141413] mt-2 tabular-nums">
                {countDone}{' '}
                <span className="text-base font-medium text-stone-500">
                  / {totalTasks} selesai
                </span>
              </p>
            </div>

            <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  stroke="#EFECE6"
                  strokeWidth="7"
                  fill="none"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  stroke="#C99A3B"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  fill="none"
                />
              </svg>
              <span className="absolute text-sm font-bold text-[#141413] tabular-nums">
                {completionPct}%
              </span>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-stone-100 grid grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-stone-500">Selesai</p>
              <p className="text-xl font-bold text-emerald-700 tabular-nums mt-0.5">{countDone}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Dikerjakan</p>
              <p className="text-xl font-bold text-amber-700 tabular-nums mt-0.5">
                {countInProgress}
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Belum</p>
              <p className="text-xl font-bold text-stone-700 tabular-nums mt-0.5">
                {countPending}
              </p>
            </div>
          </div>
        </section>

        {/* Wardrobe Summary Card */}
        <section className="lg:col-span-5 rounded-2xl bg-white border border-stone-200 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
                <Shirt className="w-4 h-4 text-[#A67B24]" />
                <span>Status Pakaian Studio</span>
              </div>
              <button
                type="button"
                onClick={onOpenWardrobeSummary}
                className="text-xs font-semibold text-[#A67B24] hover:text-[#141413] inline-flex items-center gap-1 min-h-[32px]"
              >
                <span>Ringkasan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#F7F6F3] p-3.5">
                <p className="text-xs text-stone-500">Ada di studio</p>
                <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
                  {availableWardrobe}
                </p>
              </div>
              <div className="rounded-xl bg-[#F7F6F3] p-3.5">
                <p className="text-xs text-stone-500">Sedang keluar</p>
                <p className="text-2xl font-bold text-amber-700 tabular-nums mt-1">
                  {outWardrobe.length}
                </p>
              </div>
            </div>
          </div>

          {overdueWardrobe.length > 0 ? (
            <button
              type="button"
              onClick={onOpenWardrobeSummary}
              className="mt-4 w-full text-left rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-red-100/70 transition min-h-[44px]"
            >
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span className="text-xs font-semibold text-red-800 truncate">
                  {overdueWardrobe.length} pakaian lewat tenggat kembali
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-red-600 shrink-0" />
            </button>
          ) : (
            <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Semua pakaian pinjaman masih sesuai jadwal</span>
            </div>
          )}
        </section>
      </div>

      {/* Owner Team Breakdown OR Member Today Tasks */}
      {isOwner ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#141413]">
              Daftar Tugas per Anggota Tim
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('tugas')}
              className="text-xs font-semibold text-[#A67B24] hover:text-[#141413] inline-flex items-center gap-1 min-h-[40px]"
            >
              <span>Lihat semua tugas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {staffMembers.map((member) => {
              const memberTasks = relevantTasks.filter((t) => t.assigneeId === member.id);
              const done = memberTasks.filter((t) => t.status === 'selesai').length;
              const doing = memberTasks.filter((t) => t.status === 'dikerjakan').length;
              const todo = memberTasks.filter((t) => t.status === 'belum').length;

              return (
                <div
                  key={member.id}
                  className="rounded-2xl bg-white border border-stone-200 p-4 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl font-display font-bold text-xs flex items-center justify-center shrink-0 ${member.accentBg}`}
                      >
                        {member.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display font-semibold text-sm text-[#141413] truncate">
                          {member.name}
                        </p>
                        <p className="text-xs text-stone-500 truncate">{member.jobTitle}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-[#141413] tabular-nums">
                        {done}/{memberTasks.length}
                      </p>
                      <p className="text-[11px] text-stone-500">Selesai</p>
                    </div>
                  </div>

                  {memberTasks.length === 0 ? (
                    <p className="text-xs text-stone-500 py-2">
                      Tidak ada tugas dijadwalkan pada tanggal ini.
                    </p>
                  ) : (
                    <div className="space-y-2 border-t border-stone-100 pt-3">
                      {memberTasks.map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => onOpenTaskDetail(task.id)}
                          className="w-full text-left flex items-center justify-between gap-3 py-1.5 px-2 -mx-2 rounded-xl hover:bg-[#F7F6F3] transition min-h-[44px]"
                        >
                          <span className="text-sm text-[#141413] truncate">{task.title}</span>
                          <TaskStatusLabel status={task.status} />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-3 text-xs text-stone-500 border-t border-stone-100 pt-2.5 tabular-nums">
                    <span>Selesai: {done}</span>
                    <span aria-hidden="true">·</span>
                    <span>Dikerjakan: {doing}</span>
                    <span aria-hidden="true">·</span>
                    <span>Belum: {todo}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#141413]">
              Daftar Tugas ({formatTanggalPendek(selectedDate)})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('tugas')}
              className="text-xs font-semibold text-[#A67B24] hover:text-[#141413] inline-flex items-center gap-1 min-h-[40px]"
            >
              <span>Kelola semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {relevantTasks.length === 0 ? (
            <div className="rounded-2xl bg-white border border-stone-200 p-8 text-center">
              <p className="text-sm font-medium text-[#141413]">
                Tidak ada tugas untuk tanggal {formatTanggalPendek(selectedDate)}
              </p>
              <p className="text-xs text-stone-500 mt-1">
                Pilih tanggal lain atau periksa daftar pakaian studio.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {relevantTasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-2xl bg-white border border-stone-200 p-4 flex flex-col justify-between gap-3"
                >
                  <div
                    onClick={() => onOpenTaskDetail(task.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && onOpenTaskDetail(task.id)}
                    className="cursor-pointer space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <TaskPriorityLabel priority={task.priority} />
                      <TaskStatusLabel status={task.status} />
                    </div>
                    <h3 className="font-display font-semibold text-base text-[#141413] leading-snug">
                      {task.title}
                    </h3>
                    <p className="text-xs text-stone-600 line-clamp-2">{task.description}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-stone-100">
                    {(['belum', 'dikerjakan', 'selesai'] as TaskStatus[]).map((st) => {
                      const active = task.status === st;
                      const label = st === 'belum' ? 'Belum' : st === 'dikerjakan' ? 'Dikerjakan' : 'Selesai';
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onUpdateTaskStatus(task.id, st)}
                          className={`min-h-[44px] rounded-xl text-xs font-semibold transition ${
                            active
                              ? st === 'selesai'
                                ? 'bg-emerald-600 text-white'
                                : st === 'dikerjakan'
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-[#141413] text-white'
                              : 'bg-[#F7F6F3] text-stone-600 hover:bg-stone-200/70'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Overdue Wardrobe Quick Highlight */}
      {overdueWardrobe.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#141413]">
              Pakaian Perlu Segera Kembali
            </h2>
            <button
              type="button"
              onClick={onOpenWardrobeSummary}
              className="text-xs font-semibold text-red-700 hover:text-red-800 inline-flex items-center gap-1 min-h-[40px]"
            >
              <span>Tindak lanjuti</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {overdueWardrobe.slice(0, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={onOpenWardrobeSummary}
                className="text-left rounded-2xl bg-red-50/70 border border-red-200 p-4 hover:bg-red-50 transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-red-800">{item.code}</span>
                  <span className="text-xs font-semibold text-red-700 tabular-nums">
                    Terlambat {daysLateCount(item.currentCheckout!.expectedReturnDate)} hari
                  </span>
                </div>
                <p className="font-display font-semibold text-sm text-[#141413] mt-1.5 truncate">
                  {item.name}
                </p>
                <p className="text-xs text-stone-600 mt-1 truncate">
                  Dibawa: {item.currentCheckout?.borrowerName}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
