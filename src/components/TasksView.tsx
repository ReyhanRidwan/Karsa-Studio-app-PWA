import React, { useRef, useState } from 'react';
import {
  Camera,
  Calendar,
  FileText,
  ImagePlus,
  MessageSquarePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { StudioTask, TaskPriority, TaskStatus, TeamMember } from '../types';
import {
  addDaysISO,
  formatJamMenit,
  formatTanggalPendek,
  getTodayISO,
} from '../utils/date';
import { compressImageFile } from '../utils/imageCompress';
import { TaskPriorityLabel, TaskStatusLabel } from './StatusLabels';

interface TasksViewProps {
  currentUser: TeamMember;
  teamMembers: TeamMember[];
  tasks: StudioTask[];
  onCreateTask: (payload: {
    title: string;
    description: string;
    assigneeId: string;
    date: string;
    priority: TaskPriority;
  }) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  onAddNote: (taskId: string, text: string) => void;
  onAddPhoto: (taskId: string, photoDataUrl: string) => void;
  onRemovePhoto: (taskId: string, index: number) => void;
  createModalOpen: boolean;
  setCreateModalOpen: (open: boolean) => void;
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  currentUser,
  teamMembers,
  tasks,
  onCreateTask,
  onUpdateTaskStatus,
  onAddNote,
  onAddPhoto,
  onRemovePhoto,
  createModalOpen,
  setCreateModalOpen,
  selectedTaskId,
  setSelectedTaskId,
}) => {
  const isOwner = currentUser.role === 'owner';
  const today = getTodayISO();
  const yesterday = addDaysISO(today, -1);
  const tomorrow = addDaysISO(today, 1);

  const [dateFilter, setDateFilter] = useState<string>(today);
  const [statusFilter, setStatusFilter] = useState<'semua' | TaskStatus>('semua');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('semua');

  // Create task form state
  const staffMembers = teamMembers.filter((m) => m.role === 'anggota');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newAssignee, setNewAssignee] = useState(staffMembers[0]?.id ?? '');
  const [newDate, setNewDate] = useState(today);
  const [newPriority, setNewPriority] = useState<TaskPriority>('sedang');

  // Task detail notes & photo state
  const [noteInput, setNoteInput] = useState('');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredTasks = tasks.filter((task) => {
    if (!isOwner && task.assigneeId !== currentUser.id) return false;
    if (isOwner && assigneeFilter !== 'semua' && task.assigneeId !== assigneeFilter) return false;
    if (dateFilter !== 'semua' && task.date !== dateFilter) return false;
    if (statusFilter !== 'semua' && task.status !== statusFilter) return false;
    return true;
  });

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  const getMember = (id: string) => teamMembers.find((m) => m.id === id);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAssignee) return;
    onCreateTask({
      title: newTitle,
      description: newDesc || 'Kerjakan sesuai standar operasional studio.',
      assigneeId: newAssignee,
      date: newDate || today,
      priority: newPriority,
    });
    setNewTitle('');
    setNewDesc('');
    setNewPriority('sedang');
    setDateFilter(newDate || today);
    setCreateModalOpen(false);
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !noteInput.trim()) return;
    onAddNote(selectedTask.id, noteInput);
    setNoteInput('');
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedTask) return;
    setPhotoError('');
    setIsUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file);
      onAddPhoto(selectedTask.id, compressed);
    } catch {
      setPhotoError('Gagal memproses foto. Coba pilih gambar lain.');
    } finally {
      setIsUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#141413]">
            {isOwner ? 'Tugas Harian Tim' : 'Tugas Harian Saya'}
          </h1>
          <p className="text-sm text-stone-500 mt-0.5">
            {isOwner
              ? 'Buat penugasan baru dan pantau progres seluruh anggota tim.'
              : 'Perbarui status pengerjaan, tambahkan catatan, dan unggah foto progres.'}
          </p>
        </div>

        {isOwner && (
          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#141413] text-white px-4 py-2.5 text-sm font-semibold hover:bg-[#262523] active:scale-[0.98] transition whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 text-[#C99A3B]" />
            <span>Buat Tugas</span>
          </button>
        )}
      </div>

      {/* Date Quick Filters + Custom Date */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE6] overflow-x-auto max-w-full">
          {[
            { label: 'Hari Ini', value: today },
            { label: 'Kemarin', value: yesterday },
            { label: 'Besok', value: tomorrow },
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
            aria-label="Pilih tanggal tugas"
            className="bg-transparent text-xs font-medium focus:outline-none tabular-nums"
          />
        </label>
      </div>

      {/* Status + Assignee Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE6] overflow-x-auto">
          {(
            [
              { label: 'Semua Status', value: 'semua' },
              { label: 'Belum', value: 'belum' },
              { label: 'Dikerjakan', value: 'dikerjakan' },
              { label: 'Selesai', value: 'selesai' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                statusFilter === tab.value
                  ? 'bg-[#141413] text-white'
                  : 'text-stone-600 hover:text-[#141413]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isOwner && (
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            aria-label="Filter anggota tim"
            className="min-h-[44px] rounded-xl bg-white border border-stone-200 px-3.5 text-xs font-semibold text-[#141413] focus:outline-none focus:border-[#C99A3B]"
          >
            <option value="semua">Semua Anggota Tim</option>
            {staffMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <div className="rounded-2xl bg-white border border-stone-200 p-10 text-center">
          <p className="font-display font-semibold text-base text-[#141413]">
            Belum ada tugas pada filter ini
          </p>
          <p className="text-xs text-stone-500 mt-1">
            Ubah filter tanggal/status atau buat tugas baru untuk anggota tim.
          </p>
          {isOwner && (
            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="mt-4 min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#141413] text-white px-4 py-2 text-xs font-semibold"
            >
              <Plus className="w-4 h-4 text-[#C99A3B]" />
              <span>Buat Tugas Baru</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTasks.map((task) => {
            const assignee = getMember(task.assigneeId);
            return (
              <article
                key={task.id}
                className="rounded-2xl bg-white border border-stone-200 p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <TaskPriorityLabel priority={task.priority} />
                    <TaskStatusLabel status={task.status} />
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedTaskId(task.id)}
                    className="text-left w-full group"
                  >
                    <h3 className="font-display font-bold text-base text-[#141413] group-hover:text-[#A67B24] transition leading-snug">
                      {task.title}
                    </h3>
                    <p className="text-xs text-stone-600 mt-1.5 line-clamp-2 leading-relaxed">
                      {task.description}
                    </p>
                  </button>

                  <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
                    <span className="font-medium text-stone-700">{assignee?.name ?? 'Tim'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatTanggalPendek(task.date)}</span>
                    {task.notes.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{task.notes.length} catatan</span>
                      </>
                    )}
                    {task.progressPhotos.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{task.progressPhotos.length} foto progres</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-100 space-y-2.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['belum', 'dikerjakan', 'selesai'] as TaskStatus[]).map((st) => {
                      const active = task.status === st;
                      const label =
                        st === 'belum' ? 'Belum' : st === 'dikerjakan' ? 'Dikerjakan' : 'Selesai';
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

                  <button
                    type="button"
                    onClick={() => setSelectedTaskId(task.id)}
                    className="w-full min-h-[44px] rounded-xl border border-stone-200 bg-white hover:bg-[#F7F6F3] text-xs font-semibold text-[#141413] flex items-center justify-center gap-2 transition"
                  >
                    <Camera className="w-4 h-4 text-[#A67B24]" />
                    <span>Catatan &amp; Foto Progres</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Task Modal (Owner) */}
      {createModalOpen && isOwner && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
          onClick={() => setCreateModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-xl border border-stone-200 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="font-display text-xl font-bold text-[#141413]">Buat Tugas Baru</h2>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                aria-label="Tutup form buat tugas"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Judul Tugas
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Contoh: Siapkan 4 set blazer untuk sesi katalog"
                  className="w-full min-h-[46px] rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Deskripsi Tugas
                </label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Instruksi singkat, lokasi set, atau perlengkapan yang dibutuhkan..."
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Ditugaskan Kepada
                  </label>
                  <select
                    value={newAssignee}
                    onChange={(e) => setNewAssignee(e.target.value)}
                    className="w-full min-h-[46px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm focus:outline-none focus:border-[#141413]"
                  >
                    {staffMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.jobTitle})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Tanggal Tugas
                  </label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full min-h-[46px] rounded-xl border border-stone-300 px-3.5 text-sm tabular-nums focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Prioritas
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['rendah', 'sedang', 'tinggi'] as TaskPriority[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setNewPriority(p)}
                      className={`min-h-[44px] rounded-xl border text-xs font-semibold capitalize transition ${
                        newPriority === p
                          ? p === 'tinggi'
                            ? 'bg-red-600 border-red-600 text-white'
                            : p === 'sedang'
                              ? 'bg-amber-500 border-amber-500 text-white'
                              : 'bg-[#141413] border-[#141413] text-white'
                          : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="flex-1 min-h-[48px] rounded-xl border border-stone-300 text-sm font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[48px] rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-[#262523]"
                >
                  Simpan Tugas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Detail Modal / Bottom Sheet */}
      {selectedTask && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
          onClick={() => setSelectedTaskId(null)}
        >
          <div
            className="w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-xl border border-stone-200 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto mb-4 sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <TaskPriorityLabel priority={selectedTask.priority} />
                  <TaskStatusLabel status={selectedTask.status} />
                </div>
                <h2 className="font-display text-xl font-bold text-[#141413] leading-snug">
                  {selectedTask.title}
                </h2>
                <p className="text-xs text-stone-500">
                  {getMember(selectedTask.assigneeId)?.name} ·{' '}
                  <span className="tabular-nums">{formatTanggalPendek(selectedTask.date)}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTaskId(null)}
                aria-label="Tutup detail tugas"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-[#F7F6F3] p-4 text-sm text-stone-700 leading-relaxed">
              {selectedTask.description}
            </div>

            {/* Status Update */}
            <div className="mt-5">
              <p className="text-xs font-semibold text-stone-600 mb-2">Ubah Status Pengerjaan</p>
              <div className="grid grid-cols-3 gap-2">
                {(['belum', 'dikerjakan', 'selesai'] as TaskStatus[]).map((st) => {
                  const active = selectedTask.status === st;
                  const label =
                    st === 'belum' ? 'Belum' : st === 'dikerjakan' ? 'Dikerjakan' : 'Selesai';
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateTaskStatus(selectedTask.id, st)}
                      className={`min-h-[46px] rounded-xl text-xs font-semibold transition ${
                        active
                          ? st === 'selesai'
                            ? 'bg-emerald-600 text-white'
                            : st === 'dikerjakan'
                              ? 'bg-amber-500 text-white'
                              : 'bg-[#141413] text-white'
                          : 'bg-[#F7F6F3] text-stone-700 hover:bg-stone-200/70'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Progress Photos Section */}
            <div className="mt-6 pt-5 border-t border-stone-200">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#141413]">
                  <ImagePlus className="w-4 h-4 text-[#A67B24]" />
                  <span>Foto Progres ({selectedTask.progressPhotos.length})</span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isUploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#141413] text-white px-3.5 py-2 text-xs font-semibold hover:bg-[#262523] disabled:opacity-60 transition"
                >
                  <Camera className="w-4 h-4 text-[#C99A3B]" />
                  <span>{isUploadingPhoto ? 'Memproses...' : 'Unggah Foto'}</span>
                </button>
              </div>

              {photoError && (
                <p className="text-xs text-red-600 mb-2">{photoError}</p>
              )}

              {selectedTask.progressPhotos.length === 0 ? (
                <p className="text-xs text-stone-500 rounded-xl bg-[#F7F6F3] p-3.5">
                  Belum ada foto progres. Unggah foto hasil penataan atau pengecekan langsung dari kamera HP.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {selectedTask.progressPhotos.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-[4/3] rounded-xl overflow-hidden border border-stone-200 bg-stone-100 group"
                    >
                      <img
                        src={src}
                        alt={`Foto progres ${idx + 1}`}
                        onClick={() => setLightboxSrc(src)}
                        className="w-full h-full object-cover cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => onRemovePhoto(selectedTask.id, idx)}
                        aria-label="Hapus foto progres"
                        className="absolute top-1.5 right-1.5 w-8 h-8 rounded-lg bg-black/70 text-white flex items-center justify-center hover:bg-red-600 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notes Section */}
            <div className="mt-6 pt-5 border-t border-stone-200">
              <div className="flex items-center gap-2 text-sm font-bold text-[#141413] mb-3">
                <FileText className="w-4 h-4 text-[#A67B24]" />
                <span>Catatan Progres ({selectedTask.notes.length})</span>
              </div>

              <div className="space-y-2.5 mb-4">
                {selectedTask.notes.length === 0 ? (
                  <p className="text-xs text-stone-500">Belum ada catatan pada tugas ini.</p>
                ) : (
                  selectedTask.notes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-xl bg-[#F7F6F3] p-3 border border-stone-200/70"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500">
                        <span className="font-semibold text-stone-700">{note.authorName}</span>
                        <span className="tabular-nums">{formatJamMenit(note.createdAt)}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#141413] mt-1 leading-relaxed">
                        {note.text}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleNoteSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Tulis catatan progres tugas..."
                  className="flex-1 min-h-[46px] rounded-xl border border-stone-300 px-3.5 text-sm focus:outline-none focus:border-[#141413]"
                />
                <button
                  type="submit"
                  className="min-h-[46px] px-4 rounded-xl bg-[#141413] text-white text-xs font-semibold hover:bg-[#262523] inline-flex items-center gap-1.5 shrink-0"
                >
                  <MessageSquarePlus className="w-4 h-4 text-[#C99A3B]" />
                  <span>Kirim</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Photo Preview */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxSrc(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            aria-label="Tutup pratinjau foto"
            className="absolute top-4 right-4 min-h-[44px] min-w-[44px] rounded-xl bg-white/15 text-white flex items-center justify-center"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxSrc}
            alt="Pratinjau foto progres"
            className="max-w-full max-h-[85vh] rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
