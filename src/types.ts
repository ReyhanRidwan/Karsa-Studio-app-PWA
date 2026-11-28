export type UserRole = 'owner' | 'anggota';

export interface TeamMember {
  id: string;
  name: string;
  role: UserRole;
  jobTitle: string;
  phone: string;
  initials: string;
  accentBg: string;
}

export type TaskStatus = 'belum' | 'dikerjakan' | 'selesai';
export type TaskPriority = 'rendah' | 'sedang' | 'tinggi';

export interface TaskNote {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface StudioTask {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  date: string; // YYYY-MM-DD
  priority: TaskPriority;
  status: TaskStatus;
  notes: TaskNote[];
  progressPhotos: string[]; // base64 data URLs
  createdAt: string;
  updatedAt: string;
}

export type WardrobeCategory =
  | 'Jas & Blazer'
  | 'Kebaya & Batik'
  | 'Gaun & Dress'
  | 'Kemeja & Setelan'
  | 'Jaket & Denim'
  | 'Aksesoris';

export type GarmentSilhouette =
  | 'blazer'
  | 'kebaya'
  | 'gown'
  | 'shirt'
  | 'jacket'
  | 'accessory';

export type WardrobeStatus = 'ada' | 'keluar';

export interface WardrobeCheckoutInfo {
  borrowerName: string;
  purpose: string;
  checkoutDate: string; // YYYY-MM-DD
  expectedReturnDate: string; // YYYY-MM-DD
  recordedBy: string;
}

export interface WardrobeHistoryEntry {
  id: string;
  action: 'keluar' | 'kembali';
  borrowerName: string;
  purpose: string;
  checkoutDate: string;
  expectedReturnDate: string;
  returnedAt?: string;
  recordedBy: string;
  timestamp: string;
}

export interface WardrobeItem {
  id: string;
  code: string;
  name: string;
  category: WardrobeCategory;
  silhouette: GarmentSilhouette;
  size: string;
  color: string;
  colorHex: string;
  photoUrl?: string;
  status: WardrobeStatus;
  currentCheckout?: WardrobeCheckoutInfo;
  history: WardrobeHistoryEntry[];
}

export type AppTab = 'beranda' | 'tugas' | 'pakaian' | 'laporan' | 'profil';
