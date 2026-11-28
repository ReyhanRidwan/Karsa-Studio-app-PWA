import { useState } from 'react';
import {
  BarChart3,
  ClipboardList,
  Home,
  Shirt,
  User,
} from 'lucide-react';
import { HomeView } from './components/HomeView';
import { LoginScreen } from './components/LoginScreen';
import { OfflineIndicator, PWAInstallButton } from './components/PWAComponents';
import { ProfileView } from './components/ProfileView';
import { ReportsView } from './components/ReportsView';
import { TasksView } from './components/TasksView';
import { WardrobeView } from './components/WardrobeView';
import { useStudioStore } from './hooks/useStudioStore';
import { AppTab } from './types';
import { isOverdueDate } from './utils/date';

export default function App() {
  const {
    teamMembers,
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
  } = useStudioStore();

  const [activeTab, setActiveTab] = useState<AppTab>('beranda');
  const [wardrobeSubView, setWardrobeSubView] = useState<'katalog' | 'ringkasan'>('katalog');
  const [createTaskModalOpen, setCreateTaskModalOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  if (!currentUser) {
    return (
      <>
        <OfflineIndicator />
        <LoginScreen
          teamMembers={teamMembers}
          onSelectUser={(memberId) => {
            loginAs(memberId);
            setActiveTab('beranda');
          }}
        />
      </>
    );
  }

  const overdueCount = wardrobe.filter(
    (w) => w.status === 'keluar' && isOverdueDate(w.currentCheckout?.expectedReturnDate)
  ).length;

  const navItems: { id: AppTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'beranda', label: 'Beranda', icon: Home },
    { id: 'tugas', label: 'Tugas', icon: ClipboardList },
    {
      id: 'pakaian',
      label: 'Pakaian',
      icon: Shirt,
      badge: overdueCount > 0 ? overdueCount : undefined,
    },
    { id: 'laporan', label: 'Laporan', icon: BarChart3 },
    { id: 'profil', label: 'Profil', icon: User },
  ];

  const handleOpenCreateTask = () => {
    setActiveTab('tugas');
    setCreateTaskModalOpen(true);
  };

  const handleOpenTaskDetail = (taskId: string) => {
    setActiveTab('tugas');
    setSelectedTaskId(taskId);
  };

  const handleOpenWardrobeSummary = () => {
    setWardrobeSubView('ringkasan');
    setActiveTab('pakaian');
  };

  return (
    <div className="min-h-screen bg-[#F7F6F3] text-[#141413] flex flex-col md:flex-row">
      <OfflineIndicator />

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 md:shrink-0 bg-white border-r border-stone-200 sticky top-0 h-screen justify-between p-5">
        <div className="space-y-8">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-xl bg-[#141413] flex items-center justify-center shrink-0">
              <span className="font-display font-bold text-base text-[#C99A3B]">K</span>
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-[#141413] whitespace-nowrap">
              Karsa Studio
            </span>
          </div>

          <nav aria-label="Navigasi utama" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[46px] flex items-center justify-between gap-3 px-3.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#141413] text-white'
                      : 'text-stone-600 hover:bg-[#F7F6F3] hover:text-[#141413]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#C99A3B]' : 'text-stone-500'
                      }`}
                    />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-md bg-red-600 text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-stone-200">
          <PWAInstallButton variant="full" />

          <button
            type="button"
            onClick={() => setActiveTab('profil')}
            className="w-full text-left rounded-2xl bg-[#F7F6F3] hover:bg-[#EFECE6] p-3 transition flex items-center gap-3"
          >
            <div
              className={`w-10 h-10 rounded-xl font-display font-bold text-xs flex items-center justify-center shrink-0 ${currentUser.accentBg}`}
            >
              {currentUser.initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#141413] truncate">{currentUser.name}</p>
              <p className="text-[11px] text-stone-500 truncate">
                {currentUser.role === 'owner' ? 'Owner / Manajer' : 'Anggota Tim'}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Sticky Header (56px) */}
      <header className="md:hidden sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-stone-200 px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#141413] flex items-center justify-center shrink-0">
            <span className="font-display font-bold text-sm text-[#C99A3B]">K</span>
          </div>
          <span className="font-display font-bold text-base tracking-tight text-[#141413] truncate">
            Karsa Studio
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton variant="compact" />
          <button
            type="button"
            onClick={() => setActiveTab('profil')}
            aria-label="Buka profil akun"
            className={`w-9 h-9 rounded-xl font-display font-bold text-xs flex items-center justify-center shrink-0 ${currentUser.accentBg}`}
          >
            {currentUser.initials}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 md:pb-10">
          {activeTab === 'beranda' && (
            <HomeView
              currentUser={currentUser}
              teamMembers={teamMembers}
              tasks={tasks}
              wardrobe={wardrobe}
              onNavigate={setActiveTab}
              onUpdateTaskStatus={updateTaskStatus}
              onOpenCreateTask={handleOpenCreateTask}
              onOpenTaskDetail={handleOpenTaskDetail}
              onOpenWardrobeSummary={handleOpenWardrobeSummary}
            />
          )}

          {activeTab === 'tugas' && (
            <TasksView
              currentUser={currentUser}
              teamMembers={teamMembers}
              tasks={tasks}
              onCreateTask={createTask}
              onUpdateTaskStatus={updateTaskStatus}
              onAddNote={addTaskNote}
              onAddPhoto={addTaskPhoto}
              onRemovePhoto={removeTaskPhoto}
              createModalOpen={createTaskModalOpen}
              setCreateModalOpen={setCreateTaskModalOpen}
              selectedTaskId={selectedTaskId}
              setSelectedTaskId={setSelectedTaskId}
            />
          )}

          {activeTab === 'pakaian' && (
            <WardrobeView
              currentUser={currentUser}
              wardrobe={wardrobe}
              subView={wardrobeSubView}
              setSubView={setWardrobeSubView}
              onCheckout={checkoutWardrobeItem}
              onReturn={returnWardrobeItem}
              onAddItem={addWardrobeItem}
            />
          )}

          {activeTab === 'laporan' && (
            <ReportsView
              teamMembers={teamMembers}
              tasks={tasks}
              onOpenTaskDetail={handleOpenTaskDetail}
            />
          )}

          {activeTab === 'profil' && (
            <ProfileView
              currentUser={currentUser}
              teamMembers={teamMembers}
              onSwitchUser={loginAs}
              onLogout={logout}
              onResetDemo={resetDemoData}
            />
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation (5 Tabs) */}
      <nav
        aria-label="Navigasi bawah"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative min-h-[48px] flex flex-col items-center justify-center gap-1 transition ${
                  isActive ? 'text-[#141413]' : 'text-stone-400 hover:text-stone-600'
                }`}
              >
                <div className="relative">
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? 'text-[#C99A3B] stroke-[2.4]' : 'stroke-[1.9]'
                    }`}
                  />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[11px] leading-none whitespace-nowrap ${
                    isActive ? 'font-bold text-[#141413]' : 'font-medium text-stone-500'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
