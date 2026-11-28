import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Clock,
  Flag,
  PackageCheck,
  PackageMinus,
} from 'lucide-react';
import { TaskPriority, TaskStatus, WardrobeStatus } from '../types';

export const TaskStatusLabel: React.FC<{ status: TaskStatus }> = ({ status }) => {
  if (status === 'selesai') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-800 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        <span>Selesai</span>
      </span>
    );
  }
  if (status === 'dikerjakan') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-800 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span>Dikerjakan</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-stone-100 border border-stone-200 px-2.5 py-1 text-xs font-semibold text-stone-700 whitespace-nowrap">
      <Circle className="w-3.5 h-3.5 text-stone-500 shrink-0" />
      <span>Belum</span>
    </span>
  );
};

export const TaskPriorityLabel: React.FC<{ priority: TaskPriority }> = ({ priority }) => {
  if (priority === 'tinggi') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 whitespace-nowrap">
        <Flag className="w-3.5 h-3.5 text-red-600 shrink-0" />
        <span>Prioritas Tinggi</span>
      </span>
    );
  }
  if (priority === 'sedang') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 whitespace-nowrap">
        <Flag className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span>Prioritas Sedang</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 whitespace-nowrap">
      <Flag className="w-3.5 h-3.5 text-stone-400 shrink-0" />
      <span>Prioritas Rendah</span>
    </span>
  );
};

export const WardrobeStatusLabel: React.FC<{
  status: WardrobeStatus;
  overdue?: boolean;
}> = ({ status, overdue = false }) => {
  if (status === 'ada') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-800 whitespace-nowrap">
        <PackageCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        <span>Ada di studio</span>
      </span>
    );
  }
  if (overdue) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
        <span>Lewat tenggat</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-800 whitespace-nowrap">
      <PackageMinus className="w-3.5 h-3.5 text-amber-600 shrink-0" />
      <span>Keluar</span>
    </span>
  );
};
