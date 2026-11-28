import { useEffect, useState } from 'react';
import {
  TEAM_MEMBERS,
  createInitialTasks,
  createInitialWardrobe,
} from '../data/seedData';
import {
  StudioTask,
  TaskPriority,
  TaskStatus,
  TeamMember,
  WardrobeCategory,
  WardrobeCheckoutInfo,
  WardrobeItem,
} from '../types';
import { getTodayISO } from '../utils/date';

const STORAGE_KEYS = {
  userId: 'karsa_studio_current_user_id_v1',
  tasks: 'karsa_studio_tasks_v1',
  wardrobe: 'karsa_studio_wardrobe_v1',
};

function safeReadStorage<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

export function useStudioStore() {
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.userId);
    } catch {
      return null;
    }
  });

  const [tasks, setTasks] = useState<StudioTask[]>(() =>
    safeReadStorage(STORAGE_KEYS.tasks, createInitialTasks)
  );

  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>(() =>
    safeReadStorage(STORAGE_KEYS.wardrobe, createInitialWardrobe)
  );

  useEffect(() => {
    try {
      if (currentUserId) {
        localStorage.setItem(STORAGE_KEYS.userId, currentUserId);
      } else {
        localStorage.removeItem(STORAGE_KEYS.userId);
      }
    } catch {
      // Ignore storage errors
    }
  }, [currentUserId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
    } catch {
      // Handle quota error gracefully
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.wardrobe, JSON.stringify(wardrobe));
    } catch {
      // Handle quota error gracefully
    }
  }, [wardrobe]);

  const currentUser: TeamMember | null =
    TEAM_MEMBERS.find((m) => m.id === currentUserId) ?? null;

  const loginAs = (memberId: string) => {
    setCurrentUserId(memberId);
  };

  const logout = () => {
    setCurrentUserId(null);
  };

  const createTask = (payload: {
    title: string;
    description: string;
    assigneeId: string;
    date: string;
    priority: TaskPriority;
  }) => {
    const now = new Date().toISOString();
    const newTask: StudioTask = {
      id: `task-${Date.now()}`,
      title: payload.title.trim(),
      description: payload.description.trim(),
      assigneeId: payload.assigneeId,
      date: payload.date,
      priority: payload.priority,
      status: 'belum',
      notes: [],
      progressPhotos: [],
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status, updatedAt: now } : t))
    );
  };

  const addTaskNote = (taskId: string, text: string) => {
    if (!currentUser || !text.trim()) return;
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              updatedAt: now,
              notes: [
                ...t.notes,
                {
                  id: `note-${Date.now()}`,
                  authorId: currentUser.id,
                  authorName: currentUser.name,
                  text: text.trim(),
                  createdAt: now,
                },
              ],
            }
          : t
      )
    );
  };

  const addTaskPhoto = (taskId: string, photoDataUrl: string) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              updatedAt: now,
              progressPhotos: [...t.progressPhotos, photoDataUrl],
            }
          : t
      )
    );
  };

  const removeTaskPhoto = (taskId: string, index: number) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              updatedAt: now,
              progressPhotos: t.progressPhotos.filter((_, idx) => idx !== index),
            }
          : t
      )
    );
  };

  const checkoutWardrobeItem = (
    itemId: string,
    info: Omit<WardrobeCheckoutInfo, 'recordedBy'>
  ) => {
    const recorder = currentUser?.name ?? 'Tim Studio';
    const now = new Date().toISOString();
    const checkoutData: WardrobeCheckoutInfo = {
      ...info,
      recordedBy: recorder,
    };

    setWardrobe((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          status: 'keluar',
          currentCheckout: checkoutData,
          history: [
            {
              id: `hist-${Date.now()}`,
              action: 'keluar',
              borrowerName: checkoutData.borrowerName,
              purpose: checkoutData.purpose,
              checkoutDate: checkoutData.checkoutDate,
              expectedReturnDate: checkoutData.expectedReturnDate,
              recordedBy: recorder,
              timestamp: now,
            },
            ...item.history,
          ],
        };
      })
    );
  };

  const returnWardrobeItem = (itemId: string) => {
    const recorder = currentUser?.name ?? 'Tim Studio';
    const today = getTodayISO();
    const now = new Date().toISOString();

    setWardrobe((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const prevCheckout = item.currentCheckout;
        return {
          ...item,
          status: 'ada',
          currentCheckout: undefined,
          history: [
            {
              id: `hist-${Date.now()}`,
              action: 'kembali',
              borrowerName: prevCheckout?.borrowerName ?? 'Peminjam',
              purpose: prevCheckout?.purpose ?? 'Pengembalian ke studio',
              checkoutDate: prevCheckout?.checkoutDate ?? today,
              expectedReturnDate: prevCheckout?.expectedReturnDate ?? today,
              returnedAt: today,
              recordedBy: recorder,
              timestamp: now,
            },
            ...item.history,
          ],
        };
      })
    );
  };

  const addWardrobeItem = (payload: {
    code: string;
    name: string;
    category: WardrobeCategory;
    size: string;
    color: string;
    colorHex: string;
    photoUrl?: string;
  }) => {
    const silhouetteMap: Record<WardrobeCategory, WardrobeItem['silhouette']> = {
      'Jas & Blazer': 'blazer',
      'Kebaya & Batik': 'kebaya',
      'Gaun & Dress': 'gown',
      'Kemeja & Setelan': 'shirt',
      'Jaket & Denim': 'jacket',
      Aksesoris: 'accessory',
    };
    const newItem: WardrobeItem = {
      id: `item-${Date.now()}`,
      code: payload.code.trim().toUpperCase(),
      name: payload.name.trim(),
      category: payload.category,
      silhouette: silhouetteMap[payload.category],
      size: payload.size,
      color: payload.color.trim(),
      colorHex: payload.colorHex,
      photoUrl: payload.photoUrl,
      status: 'ada',
      history: [],
    };
    setWardrobe((prev) => [newItem, ...prev]);
    return newItem;
  };

  const resetDemoData = () => {
    const freshTasks = createInitialTasks();
    const freshWardrobe = createInitialWardrobe();
    setTasks(freshTasks);
    setWardrobe(freshWardrobe);
  };

  return {
    teamMembers: TEAM_MEMBERS,
    currentUser,
    tasks,
    wardrobe,
    loginAs,
    logout,
    createTask,
    updateTaskStatus,
    addTaskNote,
    addTaskPhoto,
    removeTaskPhoto,
    checkoutWardrobeItem,
    returnWardrobeItem,
    addWardrobeItem,
    resetDemoData,
  };
}
