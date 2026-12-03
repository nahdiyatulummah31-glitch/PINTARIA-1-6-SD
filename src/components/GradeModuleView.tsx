import React, { useState } from 'react';
import { Play, BookOpen, Printer, BookMarked, Lock } from 'lucide-react';
import { GradeLevel, SubjectId, CurriculumId } from '../types/quiz';
import {
  CURRICULUM_METAS,
  getSubjectsByCurriculum,
  getQuestionsByGrade,
  getQuestionsByGradeAndSubject,
} from '../data/questionBank';
import { getSyllabus, SubjectSyllabus } from '../data/curriculumSyllabus';
import { SyllabusModal } from './SyllabusModal';
import { MascotAvatar } from './MascotAvatars';
import { sounds } from '../utils/soundEffects';
import kancilStudyImg from '../assets/images/mascot_kancil_study_1795868621501.jpg';

interface GradeModuleViewProps {
  grade: GradeLevel;
  currentCurriculum: CurriculumId;
  onSelectCurriculum?: (curriculum: CurriculumId) => void;
  isSingleClassLock?: boolean;
  onSelectGrade?: (grade: GradeLevel) => void;
  onStartQuiz: (grade: GradeLevel, subject: SubjectId | 'all') => void;
  onOpenBank: (grade: GradeLevel, subject: SubjectId | 'all') => void;
  onOpenPrint: (grade: GradeLevel, subject: SubjectId) => void;
  onOpenSyllabus?: () => void;
}

export const GradeModuleView: React.FC<GradeModuleViewProps> = ({
  grade,
  currentCurriculum,
  onSelectCurriculum,
  isSingleClassLock = false,
  onSelectGrade,
  onStartQuiz,
  onOpenBank,
  onOpenPrint,
  onOpenSyllabus,
}) => {
  const [selectedSyllabusModal, setSelectedSyllabusModal] = useState<SubjectSyllabus | null>(null);
  const [mascotImgFailed, setMascotImgFailed] = useState(false);

  const curriculumMeta = CURRICULUM_METAS[currentCurriculum] || CURRICULUM_METAS.merdeka;
  const subjects = getSubjectsByCurriculum(currentCurriculum);

  let phaseLabel = '';
  let gradeHeading = '';
  let shortGradeLabel = '';

  if (currentCurriculum === 'cambridge') {
    gradeHeading = `Cambridge Stage ${grade}`;
    shortGradeLabel = `Stage ${grade}`;
    phaseLabel = `Primary ${grade} · Cambridge Primary`;
  } else if (currentCurriculum === 'singapore') {
    gradeHeading = `Singapore Primary ${grade}`;
    shortGradeLabel = `P${grade}`;
    phaseLabel = `P${grade} · MOE Syllabus`;
  } else {
    gradeHeading = `Kelas ${grade} SD`;
    shortGradeLabel = `Kelas ${grade}`;
    phaseLabel =
      grade <= 2
        ? 'Fase A (Kelas 1–2)'
        : grade <= 4
        ? 'Fase B (Kelas 3–4)'
        : 'Fase C (Kelas 5–6)';
  }

  const totalGradeQuestions = getQuestionsByGrade(grade, currentCurriculum).length;
  const gradeMascot: 'kancil' | 'mimi' | 'bubu' | 'lulu' | 'garuda' =
    grade === 1 ? 'kancil' : grade === 2 ? 'mimi' : grade === 3 ? 'bubu' : grade === 4 ? 'lulu' : 'garuda';

  const gradeThemes: Record<GradeLevel, { bannerBg: string; accentBadge: string; btnPrimary: string }> = {
    1: {
      bannerBg: 'bg-gradient-to-br from-emerald-50/80 via-white to-amber-50/60 border-emerald-200',
      accentBadge: 'bg-emerald-500 text-white shadow-[0_3px_0_#047857]',
      btnPrimary: 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_3px_0_#047857]',
    },
    2: {
      bannerBg: 'bg-gradient-to-br from-teal-50/80 via-white to-amber-50/60 border-teal-200',
      accentBadge: 'bg-teal-500 text-white shadow-[0_3px_0_#0f766e]',
      btnPrimary: 'bg-teal-500 hover:bg-teal-600 text-white shadow-[0_3px_0_#0f766e]',
    },
    3: {
      bannerBg: 'bg-gradient-to-br from-amber-50/90 via-white to-yellow-50/60 border-amber-200',
      accentBadge: 'bg-amber-500 text-white shadow-[0_3px_0_#b45309]',
      btnPrimary: 'bg-amber-500 hover:bg-amber-600 text-white shadow-[0_3px_0_#b45309]',
    },
    4: {
      bannerBg: 'bg-gradient-to-br from-sky-50/80 via-white to-amber-50/50 border-sky-200',
      accentBadge: 'bg-sky-500 text-white shadow-[0_3px_0_#0369a1]',
      btnPrimary: 'bg-sky-500 hover:bg-sky-600 text-white shadow-[0_3px_0_#0369a1]',
    },
    5: {
      bannerBg: 'bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/50 border-indigo-200',
      accentBadge: 'bg-indigo-500 text-white shadow-[0_3px_0_#4338ca]',
      btnPrimary: 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-[0_3px_0_#4338ca]',
    },
    6: {
      bannerBg: 'bg-gradient-to-br from-rose-50/80 via-white to-amber-50/50 border-rose-200',
      accentBadge: 'bg-rose-500 text-white shadow-[0_3px_0_#be123c]',
      btnPrimary: 'bg-rose-500 hover:bg-rose-600 text-white shadow-[0_3px_0_#be123c]',
    },
  };

  const activeTheme = gradeThemes[grade];

  return (
    <div className="space-y-6 sm:space-y-8 pb-12 animate-fadeIn">
      {/* Top Toolbar: Quick Grade Switcher (Full App only) / Package Lock + Curriculum Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">

          {!isSingleClassLock && onSelectGrade && (
            <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto">
              {([1, 2, 3, 4, 5, 6] as GradeLevel[]).map((g) => {
                const isSelected = grade === g;
                return (
                  <button
                    key={g}
                    onClick={() => onSelectGrade(g)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[34px] tabular-nums ${
                      isSelected
                        ? 'bg-amber-400 text-slate-900'
                        : 'text-slate-600 hover:bg-amber-50 hover:text-slate-900'
                    }`}
                  >
                    {currentCurriculum === 'cambridge' ? `S${g}` : currentCurriculum === 'singapore' ? `P${g}` : `Kls ${g}`}
                  </button>
                );
              })}
            </div>
          )}

          {isSingleClassLock && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-bold">
              <Lock className="w-4 h-4 text-amber-600" />
              <span>Paket Khusus {shortGradeLabel}</span>
            </div>
          )}
        </div>

        {/* Curriculum Switcher */}
        {onSelectCurriculum && (
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start lg:self-auto">
            {(['merdeka', 'cambridge', 'singapore'] as CurriculumId[]).map((cId) => {
              const meta = CURRICULUM_METAS[cId];
              const isSelected = currentCurriculum === cId;
              return (
                <button
                  key={cId}
                  onClick={() => onSelectCurriculum(cId)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap min-h-[34px] ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span aria-hidden="true">{meta.flag}</span>
                  <span>{cId === 'merdeka' ? 'Merdeka' : cId === 'cambridge' ? 'Cambridge' : 'Singapore'}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Friendly Class Welcome Banner */}
      <section className={`rounded-3xl border-2 ${activeTheme.bannerBg} p-5 sm:p-7 shadow-xs`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 sm:gap-5">
            {grade === 1 && !mascotImgFailed ? (
              <img
                src={kancilStudyImg}
                alt="Kancil Pintar membawa buku belajar"
                referrerPolicy="no-referrer"
                onError={() => setMascotImgFailed(true)}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white border border-amber-200/80 flex items-center justify-center shadow-xs shrink-0">
                <MascotAvatar name={gradeMascot} size={64} expression="happy" />
              </div>
            )}

            <div>
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 mb-1 flex-wrap">
                <span>{curriculumMeta.flag}</span>
                <span>{curriculumMeta.name}</span>
                <span aria-hidden="true">·</span>
                <span>{phaseLabel}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
                Selamat Datang di {gradeHeading}!
              </h1>
              <p className="text-sm text-slate-600 mt-1 tabular-nums">
                Tersedia {subjects.length} mata pelajaran dengan total{' '}
                <strong className="text-slate-900">{totalGradeQuestions} soal unik</strong> khusus jenjang ini.
              </p>
            </div>
          </div>

          {/* Primary Class Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => onStartQuiz(grade, 'all')}
              className={`px-5 py-3 rounded-2xl font-display font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[46px] active:translate-y-0.5 active:shadow-none ${activeTheme.btnPrimary}`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Main Kuis Campuran</span>
            </button>

            <button
              onClick={() => onOpenBank(grade, 'all')}
              className="px-4 py-3 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer min-h-[46px]"
            >
              <BookOpen className="w-4 h-4 text-slate-500" />
              <span>Bank Soal</span>
            </button>

            {onOpenSyllabus && (
              <button
                onClick={() => {
                  sounds.playPop();
                  onOpenSyllabus();
                }}
                className="px-4 py-3 rounded-2xl bg-white hover:bg-amber-50 border border-slate-200 text-slate-700 font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer min-h-[46px]"
              >
                <BookMarked className="w-4 h-4 text-amber-600" />
                <span>Silabus</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Subject Cards Grid */}
      <section>
        <div className="mb-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Pilih Mata Pelajaran
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Pilih pelajaran yang ingin kamu pelajari atau latih hari ini.
          </p>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            subjects.length <= 4 ? 'lg:grid-cols-2 xl:grid-cols-4' : 'lg:grid-cols-3'
          } gap-4 sm:gap-5`}
        >
          {subjects.map((m) => {
            const qCount = getQuestionsByGradeAndSubject(grade, m.id, currentCurriculum).length;
            const syllabusData = getSyllabus(currentCurriculum, m.id, grade);

            return (
              <div
                key={m.id}
                className="bg-white rounded-3xl border border-slate-200/90 hover:border-amber-400 p-5 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3.5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 border border-amber-100 text-2xl sm:text-3xl shrink-0">
                      {m.icon}
                    </span>
                    <div className="text-right text-xs font-semibold text-slate-500 tabular-nums">
                      <span className="font-bold text-slate-800 block">{qCount} Soal</span>
                      {syllabusData && (
                        <span>{syllabusData.strands.length} Bagian Materi</span>
                      )}
                    </div>
                  </div>

                  <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-amber-700 transition-colors mb-1">
                    {m.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4 line-clamp-2">
                    {m.description}
                  </p>
                </div>

                {/* Clear Primary + Secondary Actions */}
                <div className="space-y-2.5 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => onStartQuiz(grade, m.id)}
                    className="w-full py-2.5 px-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-white font-display font-bold text-sm shadow-[0_3px_0_#b45309] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Mainkan Kuis</span>
                  </button>

                  <div className={`grid ${syllabusData ? 'grid-cols-3' : 'grid-cols-2'} gap-1.5`}>
                    <button
                      onClick={() => onOpenBank(grade, m.id)}
                      className="py-2 px-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer min-h-[40px]"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="truncate">Bank Soal</span>
                    </button>

                    <button
                      onClick={() => onOpenPrint(grade, m.id)}
                      className="py-2 px-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer min-h-[40px]"
                    >
                      <Printer className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="truncate">LKPD</span>
                    </button>

                    {syllabusData && (
                      <button
                        onClick={() => {
                          sounds.playPop();
                          setSelectedSyllabusModal(syllabusData);
                        }}
                        className="py-2 px-2 rounded-xl bg-amber-50/80 hover:bg-amber-100 border border-amber-200 text-amber-900 font-bold text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer min-h-[40px]"
                      >
                        <BookMarked className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span className="truncate">Silabus</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Syllabus Modal */}
      <SyllabusModal
        syllabus={selectedSyllabusModal}
        isOpen={Boolean(selectedSyllabusModal)}
        onClose={() => setSelectedSyllabusModal(null)}
        onStartQuiz={onStartQuiz}
        onOpenBank={onOpenBank}
      />
    </div>
  );
};
