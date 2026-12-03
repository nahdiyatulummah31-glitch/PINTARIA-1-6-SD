import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Copy,
  Check,
  Lock,
} from 'lucide-react';
import { Question, SubjectId, CurriculumId } from '../types/quiz';
import {
  CURRICULUM_METAS,
  ALL_SUBJECT_METAS,
  getSubjectsByCurriculum,
  filterQuestions,
} from '../data/questionBank';
import { sounds } from '../utils/soundEffects';
import { speechReader } from '../utils/speechReader';
import { QuestionIllustration } from './QuestionIllustration';
import { ReadAloudButton } from './ReadAloudButton';

interface QuestionBankViewProps {
  initialSubject?: SubjectId | 'all';
  initialGrade?: number | 'all';
  initialStrand?: string;
  onBackToClassModule?: () => void;
  currentCurriculum?: CurriculumId;
  isSingleClassLock?: boolean;
}

export const QuestionBankView: React.FC<QuestionBankViewProps> = ({
  initialSubject = 'all',
  initialGrade = 'all',
  initialStrand,
  currentCurriculum = 'merdeka',
  isSingleClassLock = false,
}) => {
  const lockedGradeValue = isSingleClassLock ? (initialGrade !== 'all' ? initialGrade : 1) : initialGrade;
  const [selectedCurriculum, setSelectedCurriculum] = useState<CurriculumId | 'all'>(currentCurriculum);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>(initialSubject);
  const [selectedGrade, setSelectedGrade] = useState<number | 'all'>(lockedGradeValue);
  const [selectedStrand, setSelectedStrand] = useState<string>(initialStrand || 'all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showImageOnly, setShowImageOnly] = useState<boolean>(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Record<string, boolean>>({});
  const [expandedAnswers, setExpandedAnswers] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialStrand) setSelectedStrand(initialStrand);
  }, [initialStrand]);

  useEffect(() => {
    if (initialSubject) setSelectedSubject(initialSubject);
  }, [initialSubject]);

  useEffect(() => {
    return () => {
      speechReader.stop();
    };
  }, []);

  useEffect(() => {
    if (isSingleClassLock) {
      setSelectedGrade(initialGrade !== 'all' ? initialGrade : 1);
    } else if (initialGrade) {
      setSelectedGrade(initialGrade);
    }
  }, [initialGrade, isSingleClassLock]);

  useEffect(() => {
    if (currentCurriculum) setSelectedCurriculum(currentCurriculum);
  }, [currentCurriculum]);

  const availableSubjects = useMemo(() => {
    if (selectedCurriculum === 'all') return ALL_SUBJECT_METAS;
    return getSubjectsByCurriculum(selectedCurriculum);
  }, [selectedCurriculum]);

  const availableStrands = useMemo(() => {
    const pool = filterQuestions({
      curriculum: selectedCurriculum,
      subject: selectedSubject,
      grade: selectedGrade,
    });
    const strands = new Set<string>();
    pool.forEach((q) => {
      if (q.syllabusStrand) strands.add(q.syllabusStrand);
    });
    return Array.from(strands);
  }, [selectedCurriculum, selectedSubject, selectedGrade]);

  const filtered = useMemo(() => {
    return filterQuestions({
      curriculum: selectedCurriculum,
      subject: selectedSubject,
      grade: selectedGrade,
      strand: selectedStrand,
      difficulty: selectedDifficulty,
      searchQuery,
      hasImageOnly: showImageOnly,
      regionalLanguage: 'all',
    });
  }, [selectedCurriculum, selectedSubject, selectedGrade, selectedStrand, selectedDifficulty, searchQuery, showImageOnly]);

  const toggleBookmark = (id: string) => {
    sounds.playPop();
    setBookmarkedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleExpand = (id: string) => {
    sounds.playPop();
    setExpandedAnswers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyQuestion = (q: Question) => {
    sounds.playPop();
    const formatted =
      `[${q.curriculum ? q.curriculum.toUpperCase() : 'SD'} - Kelas ${q.grade} - ${q.topic}]\n` +
      `Pertanyaan: ${q.question}\n` +
      q.options.map((opt, i) => `${String.fromCharCode(65 + i)}. ${opt}`).join('\n') +
      `\nKunci: ${String.fromCharCode(65 + q.correctIndex)}. ${q.options[q.correctIndex]}\n` +
      `Pembahasan: ${q.explanation}`;
    navigator.clipboard.writeText(formatted);
    setCopiedId(q.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const getSubjectMeta = (id: SubjectId) => {
    return ALL_SUBJECT_METAS.find((s) => s.id === id) || ALL_SUBJECT_METAS[0];
  };

  return (
    <div className="mx-auto max-w-5xl px-2 sm:px-4 py-3 sm:py-6 animate-fadeIn pb-16">
      {/* Header and Filters */}
      <div className="mb-6 rounded-3xl border border-amber-200/80 bg-white p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Bank Soal &amp; Pembahasan
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Baca soal latihan lengkap dengan kunci jawaban dan pembahasan yang mudah dipahami.
            </p>
          </div>

          <div className="text-sm font-bold text-amber-800 tabular-nums shrink-0">
            Menampilkan {filtered.length.toLocaleString('id-ID')} Soal
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          {/* Curriculum Filter Row */}
          <div>
            <span className="text-xs font-bold text-slate-600 block mb-2">
              Kurikulum
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => {
                  sounds.playPop();
                  setSelectedCurriculum('all');
                  setSelectedSubject('all');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors border cursor-pointer min-h-[38px] ${
                  selectedCurriculum === 'all'
                    ? 'bg-amber-500 text-white border-amber-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Semua Kurikulum
              </button>
              {(['merdeka', 'cambridge', 'singapore'] as CurriculumId[]).map((cId) => {
                const meta = CURRICULUM_METAS[cId];
                const isSelected = selectedCurriculum === cId;
                return (
                  <button
                    key={cId}
                    onClick={() => {
                      sounds.playPop();
                      setSelectedCurriculum(cId);
                      setSelectedSubject('all');
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors border flex items-center gap-1.5 cursor-pointer min-h-[38px] ${
                      isSelected
                        ? 'bg-amber-500 text-white border-amber-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span aria-hidden="true">{meta.flag}</span>
                    <span>{meta.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subject Filter */}
          <div>
            <span className="text-xs font-bold text-slate-600 block mb-2">
              Mata Pelajaran
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => {
                  sounds.playPop();
                  setSelectedSubject('all');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors border cursor-pointer min-h-[38px] ${
                  selectedSubject === 'all'
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Semua Mapel
              </button>
              {availableSubjects.map((s) => {
                const isSelected = selectedSubject === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      sounds.playPop();
                      setSelectedSubject(s.id);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors border flex items-center gap-1.5 cursor-pointer min-h-[38px] ${
                      isSelected
                        ? 'bg-sky-600 text-white border-sky-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span aria-hidden="true">{s.icon}</span>
                    <span>{s.shortName || s.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Syllabus Strand Filter */}
          {availableStrands.length > 0 && (
            <div>
              <span className="text-xs font-bold text-slate-600 block mb-2">
                Bab / Bagian Silabus
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => {
                    sounds.playPop();
                    setSelectedStrand('all');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors border cursor-pointer min-h-[36px] ${
                    selectedStrand === 'all'
                      ? 'bg-amber-500 text-white border-amber-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Semua Bagian
                </button>
                {availableStrands.map((strand) => (
                  <button
                    key={strand}
                    onClick={() => {
                      sounds.playPop();
                      setSelectedStrand(strand);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors border cursor-pointer min-h-[36px] ${
                      selectedStrand === strand
                        ? 'bg-amber-500 text-white border-amber-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-amber-300'
                    }`}
                  >
                    {strand}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Grade, Search, Difficulty, Image Filter */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2">
            <div className="sm:col-span-3">
              {isSingleClassLock ? (
                <div className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-xs text-amber-950 font-bold flex items-center gap-2 min-h-[42px]">
                  <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Khusus Kelas {lockedGradeValue} SD</span>
                </div>
              ) : (
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-amber-400 focus:outline-none font-bold min-h-[42px]"
                >
                  <option value="all">Semua Kelas</option>
                  <option value="1">Kelas / Stage 1</option>
                  <option value="2">Kelas / Stage 2</option>
                  <option value="3">Kelas / Stage 3</option>
                  <option value="4">Kelas / Stage 4</option>
                  <option value="5">Kelas / Stage 5</option>
                  <option value="6">Kelas / Stage 6</option>
                </select>
              )}
            </div>

            <div className="sm:col-span-4 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari kata kunci soal..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm focus:bg-white focus:border-amber-400 focus:outline-none min-h-[42px]"
              />
            </div>

            <div className="sm:col-span-2">
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-700 focus:bg-white focus:border-amber-400 focus:outline-none font-semibold min-h-[42px]"
              >
                <option value="all">Semua Level</option>
                <option value="Mudah">Mudah</option>
                <option value="Sedang">Sedang</option>
                <option value="Tantangan">Tantangan</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <button
                onClick={() => {
                  sounds.playPop();
                  setShowImageOnly(!showImageOnly);
                }}
                className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-colors border flex items-center justify-center gap-1.5 cursor-pointer min-h-[42px] ${
                  showImageOnly
                    ? 'bg-amber-400 border-amber-500 text-slate-900'
                    : 'bg-white border-amber-300 text-amber-900 hover:bg-amber-50'
                }`}
              >
                <span>✨</span>
                <span>{showImageOnly ? 'Tampilkan Semua' : 'Soal Bergambar'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Questions List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display font-bold text-slate-800 text-lg">Tidak ada soal ditemukan</h3>
          <p className="text-sm text-slate-500 mt-1">
            Coba pilih kelas, pelajaran, atau kata kunci lain.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((q, idx) => {
            const isBookmarked = !!bookmarkedIds[q.id];
            const isExpanded = !!expandedAnswers[q.id];
            const isCopied = copiedId === q.id;
            const meta = getSubjectMeta(q.subject);
            const curr = q.curriculum || 'merdeka';

            return (
              <div
                key={q.id}
                className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs hover:border-amber-300 transition-colors"
              >
                {/* Clean Unboxed Metadata Header */}
                <div className="flex items-start sm:items-center justify-between gap-3 mb-3.5">
                  <div className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                    <strong className="text-slate-900 font-display text-sm">#{idx + 1}</strong>
                    <span aria-hidden="true">·</span>
                    <span>
                      {curr === 'cambridge' ? 'Cambridge' : curr === 'singapore' ? 'Singapore' : 'Merdeka'} · Kelas {q.grade}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-sky-700 font-bold">
                      {meta.shortName || meta.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{q.topic}</span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <ReadAloudButton
                      text={q.question}
                      options={q.options}
                      curriculum={q.curriculum || (selectedCurriculum !== 'all' ? selectedCurriculum : currentCurriculum)}
                      subject={q.subject}
                      size="sm"
                      variant="ghost"
                      showBadge={true}
                      title="Dengarkan soal & pilihan jawaban"
                    />

                    <button
                      onClick={() => copyQuestion(q)}
                      className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Salin soal"
                    >
                      {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>

                    <button
                      onClick={() => toggleBookmark(q.id)}
                      className={`p-2 rounded-xl transition-colors cursor-pointer ${
                        isBookmarked ? 'text-amber-500 bg-amber-50' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                      }`}
                      title="Simpan soal"
                    >
                      <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-500' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Illustration if any */}
                {(q.imageKey || q.imageUrl) && (
                  <QuestionIllustration
                    imageKey={q.imageKey}
                    imageCaption={q.imageCaption}
                    imageUrl={q.imageUrl}
                    className="mb-4"
                  />
                )}

                {/* Question Body */}
                <p className="font-display font-bold text-slate-900 text-base sm:text-lg leading-snug mb-4">
                  {q.question}
                </p>

                {/* Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                  {q.options.map((opt, optIdx) => {
                    const isCorrect = isExpanded && optIdx === q.correctIndex;
                    return (
                      <div
                        key={optIdx}
                        className={`p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 transition-colors ${
                          isCorrect
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold'
                            : 'bg-slate-50/70 border-slate-200/70 text-slate-700'
                        }`}
                      >
                        <span className="font-bold text-slate-500 shrink-0">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span className="leading-snug">{opt}</span>
                        {isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 ml-auto" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Answer Toggle */}
                <div>
                  <button
                    onClick={() => toggleExpand(q.id)}
                    className="text-xs sm:text-sm font-bold text-amber-700 hover:text-amber-900 inline-flex items-center gap-1.5 cursor-pointer py-1.5 transition-colors"
                  >
                    <span>{isExpanded ? 'Sembunyikan Pembahasan' : 'Lihat Kunci & Pembahasan'}</span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                  {isExpanded && (
                    <div className="mt-2.5 p-4 rounded-2xl bg-amber-50/80 border border-amber-200/70 text-xs sm:text-sm text-amber-950 space-y-2 animate-fadeIn">
                      <p className="font-bold text-amber-900">
                        Kunci Jawaban: {String.fromCharCode(65 + q.correctIndex)}. {q.options[q.correctIndex]}
                      </p>
                      <p className="leading-relaxed">{q.explanation}</p>
                      {(q.cognitiveLevel || q.questionType || q.indicator) && (
                        <div className="pt-2 border-t border-amber-200/50 text-xs text-amber-900/80 space-y-1">
                          {(q.cognitiveLevel || q.questionType) && (
                            <div>
                              {[q.cognitiveLevel, q.questionType].filter(Boolean).join(' · ')}
                            </div>
                          )}
                          {q.indicator && (
                            <p><strong>Indikator:</strong> {q.indicator}</p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
