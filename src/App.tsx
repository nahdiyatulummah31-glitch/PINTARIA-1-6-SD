import React, { useState, useEffect } from 'react';
import { Navbar, NavTab } from './components/Navbar';
import { GradeSelectionHome } from './components/GradeSelectionHome';
import { GradeModuleView } from './components/GradeModuleView';
import { QuizView } from './components/QuizView';
import { QuestionBankView } from './components/QuestionBankView';
import { PrintWorksheetView } from './components/PrintWorksheetView';
import { CheatSheetView } from './components/CheatSheetView';
import { SyllabusView } from './components/SyllabusView';
import { SubjectId, GradeLevel, CurriculumId } from './types/quiz';
import { CURRICULUM_METAS } from './data/questionBank';
import { sounds } from './utils/soundEffects';

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavTab>('home');

  // Multi-Curriculum State: 'merdeka' | 'cambridge' | 'singapore'
  const [selectedCurriculum, setSelectedCurriculum] = useState<CurriculumId>(() => {
    try {
      const saved = localStorage.getItem('pintaria_curriculum');
      if (saved === 'merdeka' || saved === 'cambridge' || saved === 'singapore') {
        return saved;
      }
      return 'merdeka';
    } catch {
      return 'merdeka';
    }
  });

  const handleSelectCurriculum = (curr: CurriculumId) => {
    sounds.playPop();
    setSelectedCurriculum(curr);
    try {
      localStorage.setItem('pintaria_curriculum', curr);
    } catch {
      // Ignore
    }
  };

  // Parse URL parameters to check if user is on locked single-class mode (?kelas=1..6)
  // or on full-class package mode (?kelas=all or root /)
  const getInitialMode = (): { isLocked: boolean; grade: GradeLevel | null } => {
    if (typeof window === 'undefined') return { isLocked: false, grade: null };
    try {
      const params = new URLSearchParams(window.location.search);
      let val = params.get('kelas') || params.get('grade');
      if (!val) {
        const path = window.location.pathname.toLowerCase();
        const hash = window.location.hash.toLowerCase();
        const m = path.match(/\/(?:kelas|grade)[-/]?([1-6])/) || hash.match(/\/(?:kelas|grade)[-/]?([1-6])/);
        if (m) {
          val = m[1];
        }
      }
      if (val) {
        if (val.toLowerCase() === 'all' || val.toLowerCase() === 'semua' || val.toLowerCase() === 'full') {
          return { isLocked: false, grade: null };
        }
        const num = parseInt(val, 10);
        if (num >= 1 && num <= 6) {
          return { isLocked: true, grade: num as GradeLevel };
        }
      }
    } catch {
      // Ignore
    }
    return { isLocked: false, grade: null };
  };

  const initialConfig = getInitialMode();
  const [isSingleClassLock, setIsSingleClassLock] = useState<boolean>(initialConfig.isLocked);
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel | null>(() => {
    return initialConfig.grade || null;
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Cross-component transition state
  const [quizInitialSubject, setQuizInitialSubject] = useState<SubjectId | 'all'>('all');
  const [quizInitialStrand, setQuizInitialStrand] = useState<string | undefined>(undefined);
  const [quizInitialTopic, setQuizInitialTopic] = useState<string | undefined>(undefined);
  const [bankInitialSubject, setBankInitialSubject] = useState<SubjectId | 'all'>('all');
  const [bankInitialStrand, setBankInitialStrand] = useState<string | undefined>(undefined);
  const [printInitialSubject, setPrintInitialSubject] = useState<SubjectId>('matematika');

  // Stars reward
  const [starsCount, setStarsCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('pintaria_stars');
      return saved ? Number(saved) : 10;
    } catch {
      return 10;
    }
  });

  const handleEarnStars = (amount: number) => {
    setStarsCount((prev) => prev + amount);
  };

  // Listen for browser navigation (popstate)
  useEffect(() => {
    const handlePopState = () => {
      const config = getInitialMode();
      setIsSingleClassLock(config.isLocked);
      if (config.grade) {
        setSelectedGrade(config.grade);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('pintaria_stars', String(starsCount));
    } catch {
      // Ignore
    }
  }, [starsCount]);

  const handleSelectGradeFromKotak = (grade: GradeLevel) => {
    if (isSingleClassLock) return;
    sounds.playPop();
    setSelectedGrade(grade);
    try {
      localStorage.setItem('pintaria_grade', String(grade));
    } catch {
      // Ignore
    }
    setCurrentTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectGrade = (grade: GradeLevel) => {
    if (isSingleClassLock) return;
    sounds.playPop();
    setSelectedGrade(grade);
    try {
      localStorage.setItem('pintaria_grade', String(grade));
    } catch {
      // Ignore
    }
  };

  const handleReturnToGradeSelection = () => {
    if (isSingleClassLock) return;
    sounds.playPop();
    setSelectedGrade(null);
    try {
      localStorage.removeItem('pintaria_grade');
    } catch {
      // Ignore
    }
    setCurrentTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartQuizFromModule = (
    grade: GradeLevel,
    subject: SubjectId | 'all',
    strand?: string,
    topic?: string
  ) => {
    sounds.playPop();
    setSelectedGrade(grade);
    setQuizInitialSubject(subject);
    setQuizInitialStrand(strand);
    setQuizInitialTopic(topic);
    setCurrentTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBankFromModule = (
    grade: GradeLevel,
    subject: SubjectId | 'all',
    strand?: string
  ) => {
    sounds.playPop();
    setSelectedGrade(grade);
    setBankInitialSubject(subject);
    setBankInitialStrand(strand);
    setCurrentTab('bank');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPrintFromModule = (grade: GradeLevel, subject: SubjectId) => {
    sounds.playPop();
    setSelectedGrade(grade);
    setPrintInitialSubject(subject);
    setCurrentTab('print');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnToClassModule = () => {
    sounds.playPop();
    setCurrentTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const effectiveGrade: GradeLevel = selectedGrade || 1;
  const activeCurriculumMeta = CURRICULUM_METAS[selectedCurriculum] || CURRICULUM_METAS.merdeka;

  return (
    <div className="min-h-screen bg-[#FFFBF2] text-slate-800 flex flex-col font-sans selection:bg-amber-200 w-full max-w-full overflow-x-hidden">
      {/* Top Bar Navigation */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        starsCount={starsCount}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        activeGrade={selectedGrade}
        isSingleClassLock={isSingleClassLock}
        onReturnToGradeSelection={handleReturnToGradeSelection}
        onSelectGrade={handleSelectGrade}
        currentCurriculum={selectedCurriculum}
        onSelectCurriculum={handleSelectCurriculum}
      />

      {/* Main View Area */}
      <main className="flex-1 pb-24 md:pb-12 w-full max-w-full overflow-x-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-5 sm:pt-8 w-full max-w-full">
          {/* HOME TAB */}
          {currentTab === 'home' && (
            <>
              {selectedGrade ? (
                <GradeModuleView
                  grade={selectedGrade}
                  currentCurriculum={selectedCurriculum}
                  onSelectCurriculum={handleSelectCurriculum}
                  isSingleClassLock={isSingleClassLock}
                  onSelectGrade={handleSelectGrade}
                  onStartQuiz={handleStartQuizFromModule}
                  onOpenBank={handleOpenBankFromModule}
                  onOpenPrint={handleOpenPrintFromModule}
                  onOpenSyllabus={() => setCurrentTab('silabus')}
                />
              ) : (
                <GradeSelectionHome
                  onSelectGrade={handleSelectGradeFromKotak}
                  currentCurriculum={selectedCurriculum}
                  onSelectCurriculum={handleSelectCurriculum}
                  onQuickQuiz={() => setCurrentTab('quiz')}
                  onQuickPrint={() => setCurrentTab('print')}
                />
              )}
            </>
          )}

          {/* QUIZ TAB */}
          {currentTab === 'quiz' && (
            <QuizView
              initialGrade={effectiveGrade}
              initialSubject={quizInitialSubject}
              initialStrand={quizInitialStrand}
              initialTopic={quizInitialTopic}
              onBackToClassModule={handleReturnToClassModule}
              onEarnStars={handleEarnStars}
              currentCurriculum={selectedCurriculum}
              isSingleClassLock={isSingleClassLock}
            />
          )}

          {/* QUESTION BANK TAB */}
          {currentTab === 'bank' && (
            <QuestionBankView
              initialSubject={bankInitialSubject}
              initialGrade={effectiveGrade}
              initialStrand={bankInitialStrand}
              onBackToClassModule={handleReturnToClassModule}
              currentCurriculum={selectedCurriculum}
              isSingleClassLock={isSingleClassLock}
            />
          )}

          {/* PRINT WORKSHEET TAB */}
          {currentTab === 'print' && (
            <PrintWorksheetView
              initialSubject={printInitialSubject}
              initialGrade={effectiveGrade}
              onBackToClassModule={handleReturnToClassModule}
              currentCurriculum={selectedCurriculum}
              isSingleClassLock={isSingleClassLock}
            />
          )}

          {/* CHEATSHEET & FORMULAS TAB */}
          {currentTab === 'cheatsheet' && <CheatSheetView />}

          {/* CURRICULUM SYLLABUS TAB */}
          {currentTab === 'silabus' && (
            <SyllabusView
              currentCurriculum={selectedCurriculum}
              onSelectCurriculum={handleSelectCurriculum}
              onStartQuiz={handleStartQuizFromModule}
              onOpenBank={handleOpenBankFromModule}
              onOpenPrint={handleOpenPrintFromModule}
              isSingleClassLock={isSingleClassLock}
              lockedGrade={effectiveGrade}
            />
          )}
        </div>
      </main>

      {/* Clean Friendly Footer */}
      <footer className="border-t border-amber-200/60 bg-white py-6 text-xs text-slate-500 print:hidden mb-14 md:mb-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <span className="font-display text-sm font-bold text-slate-800">⭐ Pintaria SD</span>
            <span aria-hidden="true">·</span>
            <span>
              {activeCurriculumMeta.name} {activeCurriculumMeta.flag}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isSingleClassLock
                ? `Paket Khusus Kelas ${effectiveGrade} SD`
                : 'Paket Lengkap Kelas 1–6 SD'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-slate-400 flex-wrap justify-center">
            <span>{activeCurriculumMeta.standard}</span>
            <span aria-hidden="true">·</span>
            <span>4.000+ Soal Terverifikasi</span>
            <span aria-hidden="true">·</span>
            <span>LKPD Siap Cetak A4</span>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 mt-3 pt-3 border-t border-slate-100 text-center text-[11px] text-slate-400">
          © PINTARIA. Seluruh hak dilindungi. Dilarang memperjualbelikan, menggandakan, membagikan, atau mendistribusikan produk ini tanpa izin.
        </div>
      </footer>
    </div>
  );
}
