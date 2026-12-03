import React from 'react';
import { Volume2, VolumeX, Star, Lock, LayoutGrid } from 'lucide-react';
import { sounds } from '../utils/soundEffects';
import { GradeLevel, CurriculumId } from '../types/quiz';

export type NavTab = 'home' | 'quiz' | 'bank' | 'print' | 'cheatsheet' | 'silabus';

interface NavbarProps {
  currentTab: NavTab;
  setCurrentTab: (tab: NavTab) => void;
  starsCount: number;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  activeGrade: GradeLevel | null;
  isSingleClassLock: boolean;
  onReturnToGradeSelection?: () => void;
  onSelectGrade?: (grade: GradeLevel) => void;
  currentCurriculum: CurriculumId;
  onSelectCurriculum: (curriculum: CurriculumId) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  starsCount,
  soundEnabled,
  setSoundEnabled,
  activeGrade,
  isSingleClassLock,
  onReturnToGradeSelection,
  currentCurriculum,
}) => {
  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    sounds.enabled = next;
    if (next) sounds.playPop();
  };

  const navItems: { id: NavTab; label: string; shortLabel: string; icon: string }[] = [
    { id: 'home', label: 'Belajar', shortLabel: 'Belajar', icon: '📖' },
    { id: 'quiz', label: 'Kuis Seru', shortLabel: 'Kuis', icon: '🎮' },
    { id: 'bank', label: 'Bank Soal', shortLabel: 'Bank', icon: '📚' },
    { id: 'print', label: 'Cetak LKPD', shortLabel: 'LKPD', icon: '🖨️' },
    { id: 'cheatsheet', label: 'Rumus', shortLabel: 'Rumus', icon: '📐' },
    { id: 'silabus', label: 'Silabus', shortLabel: 'Silabus', icon: '📋' },
  ];

  const gradeLabel = activeGrade
    ? currentCurriculum === 'cambridge'
      ? `Stage ${activeGrade}`
      : currentCurriculum === 'singapore'
      ? `P${activeGrade}`
      : `Kelas ${activeGrade}`
    : null;

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-amber-200/70 bg-[#FFFDF8]/95 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 gap-4 lg:gap-8">
          {/* Zone 1: Non-clickable Brand Wordmark */}
          <div className="flex items-center gap-2.5 text-left shrink-0 select-none">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400 text-xl shadow-[0_3px_0_#d97706] shrink-0">
              ⭐
            </span>
            <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              Pintaria SD
            </span>
          </div>

          {/* Zone 2: Clean Single-Line Navigation Links (Tablet & Desktop) */}
          <nav className="hidden md:flex items-center gap-2 lg:gap-5 shrink-0" aria-label="Navigasi Utama">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    sounds.playPop();
                    setCurrentTab(item.id);
                  }}
                  className={`relative whitespace-nowrap shrink-0 px-2.5 py-2 text-sm font-bold transition-colors cursor-pointer flex items-center gap-1.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isActive
                      ? 'text-amber-700 bg-amber-50'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-amber-50/50'
                  }`}
                >
                  <span aria-hidden="true" className="text-base leading-none">{item.icon}</span>
                  <span className="md:inline lg:hidden">{item.shortLabel}</span>
                  <span className="hidden lg:inline">{item.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0.5 left-3 right-3 h-0.5 rounded-full bg-amber-500" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Kid-Friendly Status & Primary Utility Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {gradeLabel && (
              isSingleClassLock ? (
                <span
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-bold text-amber-900 whitespace-nowrap shrink-0"
                  title={`Paket Aktif: ${gradeLabel}`}
                >
                  <Lock className="w-3.5 h-3.5 text-amber-600" />
                  <span>{gradeLabel}</span>
                </span>
              ) : (
                <button
                  onClick={() => {
                    sounds.playPop();
                    onReturnToGradeSelection?.();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-300 px-3 py-2 text-xs font-bold text-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
                  title="Kembali ke pilihan kelas (Full App)"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-amber-600" />
                  <span>Pilih Kelas</span>
                </button>
              )
            )}

            {/* Earned Stars Counter */}
            <div
              className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs sm:text-sm font-bold text-amber-900 min-h-[40px] shrink-0"
              title="Total Bintang Belajar Kamu"
            >
              <Star className="h-4 w-4 fill-amber-400 text-amber-500 shrink-0" />
              <span className="font-display font-bold tabular-nums">{starsCount}</span>
            </div>

            {/* Sound Toggle */}
            <button
              onClick={toggleSound}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                soundEnabled
                  ? 'border-amber-200 bg-white text-amber-700 hover:bg-amber-50'
                  : 'border-slate-200 bg-slate-100 text-slate-400 hover:text-slate-600'
              }`}
              title={soundEnabled ? 'Matikan Efek Suara' : 'Nyalakan Efek Suara'}
              aria-label={soundEnabled ? 'Matikan Efek Suara' : 'Nyalakan Efek Suara'}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Compact Mobile Bottom Dock (<= 15% mobile height, >= 44px touch targets) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-amber-200/80 bg-[#FFFDF8]/98 backdrop-blur-lg px-1.5 py-1.5 shadow-[0_-4px_16px_rgba(0,0,0,0.05)] print:hidden"
        aria-label="Navigasi Mobile"
      >
        <div className="flex items-center justify-around max-w-md mx-auto gap-0.5">
          {navItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  sounds.playPop();
                  setCurrentTab(item.id);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[46px] px-1 rounded-xl transition-colors cursor-pointer flex-1 min-w-0 ${
                  isActive
                    ? 'bg-amber-100 text-amber-900 font-bold'
                    : 'text-slate-600 hover:text-slate-900 font-medium'
                }`}
              >
                <span aria-hidden="true" className="text-base leading-none">{item.icon}</span>
                <span className="text-[11px] leading-tight truncate max-w-full">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
