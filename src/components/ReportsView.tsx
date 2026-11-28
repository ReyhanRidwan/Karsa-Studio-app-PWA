import React, { useState } from 'react';
import { Calendar, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { StudioTask, TeamMember } from '../types';
import { addDaysISO, formatTanggalLengkap, getTodayISO } from '../utils/date';
import { TaskStatusLabel } from './StatusLabels';

interface ReportsViewProps {
  teamMembers: TeamMember[];
  tasks: StudioTask[];
  onOpenTaskDetail: (taskId: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  teamMembers,
  tasks,
  onOpenTaskDetail,
}) => {
  const today = getTodayISO();
  const yesterday = addDaysISO(today, -1);
  const [dateFilter, setDateFilter] = useState<string>(today);

  const staffMembers = teamMembers.filter((m) => m.role === 'anggota');

  const scopedTasks =
    dateFilter === 'semua' ? tasks : tasks.filter((t) => t.date === dateFilter);

  const totalCount = scopedTasks.length;
  const doneCount = scopedTasks.filter((t) => t.status === 'selesai').length;
  const doingCount = scopedTasks.filter((t) => t.status === 'dikerjakan').length;
  const todoCount = scopedTasks.filter((t) => t.status === 'belum').length;
  const overallRate = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#141413]">
            Laporan Harian Tim
          </h1>
          <p className="text-sm text-stone-500 mt-0.5">
            {dateFilter === 'semua'
              ? 'Rekap seluruh tugas selesai tiap anggota tim'
              : `Rekap tanggal ${formatTanggalLengkap(dateFilter)}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE6]">
            {[
              { label: 'Hari Ini', value: today },
              { label: 'Kemarin', value: yesterday },
              { label: 'Semua', value: 'semua' },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDateFilter(opt.value)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                  dateFilter === opt.value
                    ? 'bg-white text-[#141413] shadow-xs'
                    : 'text-stone-600 hover:text-[#141413]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 rounded-xl bg-white border border-stone-200 px-3 min-h-[44px] text-xs font-medium text-[#141413]">
            <Calendar className="w-3.5 h-3.5 text-stone-500 shrink-0" />
            <input
              type="date"
              value={dateFilter === 'semua' ? '' : dateFilter}
              onChange={(e) => setDateFilter(e.target.value || 'semua')}
              aria-label="Filter tanggal laporan"
              className="bg-transparent text-xs font-medium focus:outline-none tabular-nums"
            />
          </label>
        </div>
      </div>

      {/* Overall Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white border border-stone-200 p-4">
          <p className="text-xs text-stone-500">Total Tugas</p>
          <p className="font-display text-2xl font-bold text-[#141413] tabular-nums mt-1">
            {totalCount}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-stone-200 p-4">
          <p className="text-xs text-stone-500">Selesai</p>
          <p className="font-display text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {doneCount}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-stone-200 p-4">
          <p className="text-xs text-stone-500">Dikerjakan / Belum</p>
          <p className="font-display text-2xl font-bold text-amber-700 tabular-nums mt-1">
            {doingCount} <span className="text-sm font-medium text-stone-400">/ {todoCount}</span>
          </p>
        </div>
        <div className="rounded-2xl bg-[#141413] text-white p-4">
          <p className="text-xs text-stone-300">Capaian Selesai</p>
          <p className="font-display text-2xl font-bold text-[#C99A3B] tabular-nums mt-1">
            {overallRate}%
          </p>
        </div>
      </div>

      {/* Member Breakdown Table (Desktop) + Cards (Mobile) */}
      <section className="rounded-2xl bg-white border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-[#A67B24]" />
          <h2 className="font-display font-bold text-base text-[#141413]">
            Rekap Tugas Selesai Tiap Anggota
          </h2>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-100 text-xs font-semibold text-stone-500 bg-[#F7F6F3]/60">
                <th className="py-3 px-5">Anggota Tim</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-4 text-right">Selesai</th>
                <th className="py-3 px-4 text-right">Dikerjakan</th>
                <th className="py-3 px-4 text-right">Belum</th>
                <th className="py-3 px-5 text-right">Progres</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {staffMembers.map((member) => {
                const mTasks = scopedTasks.filter((t) => t.assigneeId === member.id);
                const mDone = mTasks.filter((t) => t.status === 'selesai').length;
                const mDoing = mTasks.filter((t) => t.status === 'dikerjakan').length;
                const mTodo = mTasks.filter((t) => t.status === 'belum').length;
                const pct = mTasks.length > 0 ? Math.round((mDone / mTasks.length) * 100) : 0;

                return (
                  <tr key={member.id} className="hover:bg-[#F7F6F3]/60 transition">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl font-display font-bold text-xs flex items-center justify-center shrink-0 ${member.accentBg}`}
                        >
                          {member.initials}
                        </div>
                        <div>
                          <p className="font-semibold text-[#141413]">{member.name}</p>
                          <p className="text-xs text-stone-500">{member.jobTitle}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold tabular-nums">
                      {mTasks.length}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-emerald-700 tabular-nums">
                      {mDone}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-amber-700 tabular-nums">
                      {mDoing}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-stone-600 tabular-nums">
                      {mTodo}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-2.5 justify-end">
                        <div className="w-24 h-2 rounded-full bg-stone-200 overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#141413] tabular-nums w-9 text-right">
                          {pct}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-stone-100">
          {staffMembers.map((member) => {
            const mTasks = scopedTasks.filter((t) => t.assigneeId === member.id);
            const mDone = mTasks.filter((t) => t.status === 'selesai').length;
            const mDoing = mTasks.filter((t) => t.status === 'dikerjakan').length;
            const mTodo = mTasks.filter((t) => t.status === 'belum').length;
            const pct = mTasks.length > 0 ? Math.round((mDone / mTasks.length) * 100) : 0;

            return (
              <div key={member.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl font-display font-bold text-xs flex items-center justify-center shrink-0 ${member.accentBg}`}
                    >
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#141413] truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-stone-500 truncate">{member.jobTitle}</p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#141413] tabular-nums shrink-0">
                    {pct}%
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-stone-600 tabular-nums">
                  <span className="text-emerald-700 font-semibold">Selesai: {mDone}</span>
                  <span className="text-amber-700 font-semibold">Proses: {mDoing}</span>
                  <span>Belum: {mTodo}</span>
                  <span>Total: {mTasks.length}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Detailed Completed Tasks Log */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <h2 className="font-display text-lg font-bold text-[#141413]">
            Daftar Tugas Selesai ({doneCount})
          </h2>
        </div>

        {doneCount === 0 ? (
          <div className="rounded-2xl bg-white border border-stone-200 p-6 text-center text-xs text-stone-500">
            Belum ada tugas yang selesai pada periode ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {scopedTasks
              .filter((t) => t.status === 'selesai')
              .map((task) => {
                const assignee = teamMembers.find((m) => m.id === task.assigneeId);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onOpenTaskDetail(task.id)}
                    className="text-left rounded-2xl bg-white border border-stone-200 p-4 hover:border-[#C99A3B] transition flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-sm text-[#141413]">
                        {task.title}
                      </p>
                      <p className="text-xs text-stone-500 mt-1">
                        {assignee?.name ?? 'Tim'} · {task.notes.length} catatan ·{' '}
                        {task.progressPhotos.length} foto
                      </p>
                    </div>
                    <TaskStatusLabel status={task.status} />
                  </button>
                );
              })}
          </div>
        )}
      </section>
    </div>
  );
};
