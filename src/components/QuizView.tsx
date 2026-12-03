import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  RotateCcw,
  CheckCircle2,
  XCircle,
  HelpCircle,
  PenTool,
  ArrowRight,
  LogOut,
  Star,
  Flame,
  Lock,
} from 'lucide-react';
import { Question, SubjectId, GradeLevel, CurriculumId } from '../types/quiz';
import { getSubjectsByCurriculum, filterQuestions, getQuestionsByGradeAndSubject } from '../data/questionBank';
import { sounds } from '../utils/soundEffects';
import { speechReader } from '../utils/speechReader';
import { ScratchpadModal } from './ScratchpadModal';
import { QuestionIllustration } from './QuestionIllustration';
import { ReadAloudButton } from './ReadAloudButton';
import { MascotAvatar } from './MascotAvatars';

interface QuizViewProps {
  initialSubject?: SubjectId | 'all';
  initialGrade?: GradeLevel | 'all';
  initialStrand?: string;
  initialTopic?: string;
  onBackToClassModule?: () => void;
  onEarnStars?: (amount: number) => void;
  currentCurriculum?: CurriculumId;
  isSingleClassLock?: boolean;
}

export const QuizView: React.FC<QuizViewProps> = ({
  initialSubject = 'all',
  initialGrade = 1,
  initialStrand,
  initialTopic,
  onBackToClassModule,
  onEarnStars,
  currentCurriculum = 'merdeka',
  isSingleClassLock = false,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>(initialSubject);
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(
    (initialGrade && initialGrade !== 'all' ? initialGrade : 1) as GradeLevel
  );
  const [selectedStrand, setSelectedStrand] = useState<string | undefined>(initialStrand);
  const [selectedTopic, setSelectedTopic] = useState<string | undefined>(initialTopic);
  const [quizLength, setQuizLength] = useState<number>(10);
  const [isInstantFeedback, setIsInstantFeedback] = useState<boolean>(true);
  const [setupError, setSetupError] = useState<string | null>(null);

  useEffect(() => {
    if (initialSubject) setSelectedSubject(initialSubject);
  }, [initialSubject]);

  useEffect(() => {
    if (initialGrade && initialGrade !== 'all') {
      setSelectedGrade(initialGrade as GradeLevel);
    }
  }, [initialGrade]);

  useEffect(() => {
    setSelectedStrand(initialStrand);
  }, [initialStrand]);

  useEffect(() => {
    setSelectedTopic(initialTopic);
  }, [initialTopic]);

  useEffect(() => {
    if (selectedSubject !== 'all') {
      const validSubjs = getSubjectsByCurriculum(currentCurriculum);
      if (!validSubjs.some((s) => s.id === selectedSubject)) {
        setSelectedSubject('all');
      }
    }
  }, [currentCurriculum]);

  const availablePool = useMemo(() => {
    return filterQuestions({
      curriculum: currentCurriculum,
      subject: selectedSubject,
      grade: selectedGrade,
      strand: selectedStrand,
      topic: selectedTopic,
    });
  }, [currentCurriculum, selectedSubject, selectedGrade, selectedStrand, selectedTopic]);

  const totalAvailable = availablePool.length;

  useEffect(() => {
    if (totalAvailable > 0 && quizLength > totalAvailable) {
      setQuizLength(totalAvailable);
    }
  }, [totalAvailable]);

  const lengthOptions = useMemo(() => {
    if (totalAvailable <= 0) return [5];
    const candidateSteps = [5, 10, 15, 20, 30, 50, 100];
    const steps = candidateSteps.filter((s) => s < totalAvailable);
    return [...steps, totalAvailable];
  }, [totalAvailable]);

  const [quizStarted, setQuizStarted] = useState<boolean>(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showHint, setShowHint] = useState<boolean>(false);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState<boolean>(false);
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);
  const [streakCount, setStreakCount] = useState<number>(0);
  const [sessionStars, setSessionStars] = useState<number>(0);

  const mascotName: 'kancil' | 'mimi' | 'bubu' | 'lulu' | 'garuda' =
    selectedGrade === 1 ? 'kancil' : selectedGrade === 2 ? 'mimi' : selectedGrade === 3 ? 'bubu' : selectedGrade === 4 ? 'lulu' : 'garuda';

  const startQuiz = () => {
    sounds.playPop();
    setSetupError(null);
    const pool = availablePool;

    if (pool.length === 0) {
      setSetupError('Belum ada soal untuk pilihan ini. Coba pilih pelajaran lain atau hapus filter silabus.');
      return;
    }

    const effectiveLength = Math.min(Math.max(1, quizLength), pool.length);

    let combined: Question[] = [];
    if (effectiveLength >= pool.length) {
      combined = [...pool];
    } else {
      combined = [...pool].sort(() => Math.random() - 0.5).slice(0, effectiveLength);
    }

    setQuestions(combined);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setShowHint(false);
    setQuizFinished(false);
    setStreakCount(0);
    setSessionStars(0);
    setQuizStarted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    return () => {
      speechReader.stop();
    };
  }, []);

  const handleSelectOption = (optionIndex: number) => {
    if (selectedAnswers[currentIndex] !== undefined && isInstantFeedback) return;

    sounds.playPop();
    const updated = { ...selectedAnswers, [currentIndex]: optionIndex };
    setSelectedAnswers(updated);

    const isCorrect = optionIndex === questions[currentIndex].correctIndex;
    if (isInstantFeedback) {
      if (isCorrect) {
        sounds.playCorrect();
        setStreakCount((prev) => prev + 1);
        setSessionStars((prev) => prev + 1);
        onEarnStars?.(1);
      } else {
        sounds.playIncorrect();
        setStreakCount(0);
      }
    }
  };

  const handleNext = () => {
    sounds.playPop();
    speechReader.stop();
    setShowHint(false);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    speechReader.stop();
    if (!isInstantFeedback) {
      let examCorrect = 0;
      questions.forEach((q, idx) => {
        if (selectedAnswers[idx] === q.correctIndex) examCorrect++;
      });
      if (examCorrect > 0) {
        setSessionStars(examCorrect);
        onEarnStars?.(examCorrect);
      }
    }
    setQuizFinished(true);
    sounds.playFanfare();
    confetti({
      particleCount: 80,
      spread: 65,
      origin: { y: 0.6 },
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Render Finished Summary
  if (quizFinished) {
    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        correctCount++;
      }
    });

    const score = Math.round((correctCount / questions.length) * 100);

    return (
      <div className="mx-auto max-w-3xl px-2 sm:px-4 py-4 sm:py-8 animate-fadeIn">
        <div className="rounded-3xl border-2 border-amber-200 bg-white p-6 sm:p-10 text-center shadow-sm">
          <div className="flex justify-center mb-3">
            <MascotAvatar name={mascotName} size={88} expression={score >= 80 ? 'wink' : 'happy'} />
          </div>

          <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 text-balance">
            {score === 100
              ? 'Luar Biasa! Nilai Sempurna!'
              : score >= 80
              ? 'Hebat Sekali! Terus Pertahankan!'
              : score >= 60
              ? 'Bagus! Ayo Berlatih Sedikit Lagi!'
              : 'Tetap Semangat! Kamu Pasti Bisa!'}
          </h2>

          <div className="my-6 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
              <span className="text-xs font-bold text-amber-800 block mb-1">Nilai Kamu</span>
              <span className="font-display text-5xl font-bold text-amber-600 tabular-nums">
                {score}
              </span>
              <span className="text-xs font-semibold text-slate-600 block mt-1 tabular-nums">
                Benar {correctCount} dari {questions.length} soal
              </span>
            </div>

            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col items-center justify-center">
              <span className="text-xs font-bold text-emerald-800 block mb-1">Bintang Didapat</span>
              <div className="flex items-center gap-1.5">
                <Star className="w-8 h-8 fill-amber-400 text-amber-500" />
                <span className="font-display text-4xl font-bold text-emerald-700 tabular-nums">
                  +{sessionStars}
                </span>
              </div>
              <span className="text-xs font-semibold text-emerald-700 block mt-1">
                Masuk ke Tabungan Bintang
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
            <button
              onClick={startQuiz}
              className="flex items-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-400 px-6 py-3.5 font-display text-sm font-bold text-white shadow-[0_4px_0_#b45309] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer min-h-[48px]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Main Lagi</span>
            </button>
            <button
              onClick={() => setQuizStarted(false)}
              className="rounded-2xl border border-slate-200 bg-white px-5 py-3.5 font-display text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer min-h-[48px]"
            >
              Ganti Mapel / Pengaturan
            </button>
          </div>

          {/* Detailed Question Review */}
          <div className="text-left border-t border-slate-100 pt-6">
            <h3 className="font-display text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-500" />
              <span>Pembahasan Soal</span>
            </h3>

            <div className="space-y-4">
              {questions.map((q, idx) => {
                const userAns = selectedAnswers[idx];
                const isCorrect = userAns === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                      isCorrect ? 'border-emerald-200 bg-emerald-50/40' : 'border-rose-200 bg-rose-50/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2.5">
                      <div className="text-xs font-semibold text-slate-600 tabular-nums">
                        <strong className="text-slate-900">No. {idx + 1}</strong>
                        <span aria-hidden="true"> · </span>
                        <span>Kelas {q.grade}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{q.topic}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <ReadAloudButton
                          text={q.question}
                          options={q.options}
                          curriculum={q.curriculum || currentCurriculum}
                          subject={q.subject}
                          size="sm"
                          variant="ghost"
                          title="Dengarkan soal & pilihan"
                        />
                        {isCorrect ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" /> Benar
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700">
                            <XCircle className="h-4 w-4" /> Belum Tepat
                          </span>
                        )}
                      </div>
                    </div>

                    {(q.imageKey || q.imageUrl) && (
                      <QuestionIllustration
                        imageKey={q.imageKey}
                        imageCaption={q.imageCaption}
                        imageUrl={q.imageUrl}
                        className="my-3"
                      />
                    )}

                    <p className="font-display font-bold text-slate-900 text-sm sm:text-base mb-3 leading-snug">
                      {q.question}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm mb-3">
                      {q.options.map((opt, optIdx) => {
                        const isUserPick = userAns === optIdx;
                        const isRealCorrect = optIdx === q.correctIndex;
                        let optionStyle = 'border-slate-200 bg-white text-slate-700';

                        if (isRealCorrect) {
                          optionStyle = 'border-emerald-400 bg-emerald-100/80 text-emerald-950 font-bold';
                        } else if (isUserPick && !isCorrect) {
                          optionStyle = 'border-rose-300 bg-rose-100/70 text-rose-900 line-through';
                        }

                        return (
                          <div key={optIdx} className={`rounded-xl border px-3 py-2.5 ${optionStyle}`}>
                            <span className="font-bold mr-1.5">{String.fromCharCode(65 + optIdx)}.</span>
                            {opt}
                          </div>
                        );
                      })}
                    </div>

                    <div className="rounded-xl bg-amber-50/90 border border-amber-200/70 p-3.5 text-xs sm:text-sm text-amber-950">
                      <span className="font-bold text-amber-900 block mb-0.5">Penjelasan:</span>
                      <span className="leading-relaxed">{q.explanation}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active in-progress question view
  if (quizStarted && questions.length > 0) {
    const currentQ = questions[currentIndex];
    const userSelected = selectedAnswers[currentIndex];
    const hasAnswered = userSelected !== undefined;
    const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100);

    return (
      <div className="mx-auto w-full max-w-4xl px-2 sm:px-4 md:px-6 py-2 sm:py-4 animate-fadeIn">
        {/* Top Progress & Utility Bar */}
        <div className="mb-3 sm:mb-4 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-display text-sm sm:text-base font-bold text-slate-900 tabular-nums">
              Soal {currentIndex + 1} dari {questions.length}
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-xs sm:text-sm font-semibold text-slate-600 truncate max-w-[180px] sm:max-w-none">
              Kelas {currentQ.grade} · {currentQ.topic}
            </span>
            {streakCount >= 2 && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 tabular-nums">
                <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
                <span>{streakCount} Beruntun!</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsScratchpadOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-50 transition-colors cursor-pointer min-h-[40px]"
            >
              <PenTool className="h-3.5 w-3.5" />
              <span>Coret-coret</span>
            </button>
            <button
              onClick={() => {
                sounds.playPop();
                setShowExitConfirm(true);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer min-h-[40px]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Exit Confirmation Modal */}
        {showExitConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-fadeIn">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl border-2 border-amber-200 text-center animate-scaleIn">
              <div className="mx-auto mb-3 flex justify-center">
                <MascotAvatar name={mascotName} size={64} expression="thinking" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900 mb-1">
                Yakin Mau Keluar?
              </h3>
              <p className="text-sm text-slate-600 mb-5 leading-relaxed">
                Kuis yang sedang kamu kerjakan akan dihentikan jika kamu keluar sekarang.
              </p>
              <div className="flex gap-2.5">
                <button
                  onClick={() => {
                    sounds.playPop();
                    setShowExitConfirm(false);
                  }}
                  className="flex-1 py-3 px-3 rounded-2xl border border-slate-200 bg-white text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors cursor-pointer min-h-[44px]"
                >
                  Lanjut Kuis
                </button>
                <button
                  onClick={() => {
                    sounds.playPop();
                    setShowExitConfirm(false);
                    setQuizStarted(false);
                    setQuizFinished(false);
                    onBackToClassModule?.();
                  }}
                  className="flex-1 py-3 px-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm shadow-[0_3px_0_#9f1239] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer min-h-[44px]"
                >
                  Ya, Keluar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cheerful Progress Bar */}
        <div className="mb-5 h-3 w-full overflow-hidden rounded-full bg-amber-100/80 border border-amber-200/70">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Main Question Stage */}
        <div className="rounded-3xl border-2 border-amber-200/90 bg-white p-5 sm:p-8 shadow-sm">
          <div className="mb-6">
            <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
              <span className="text-xs font-bold text-slate-500">
                {currentQ.phase}
              </span>

              <div className="flex items-center gap-2">
                <ReadAloudButton
                  text={currentQ.question}
                  options={currentQ.options}
                  curriculum={currentQ.curriculum || currentCurriculum}
                  subject={currentQ.subject}
                  size="md"
                  variant="secondary"
                  label="Baca Soal"
                  title="Dengarkan soal & pilihan jawaban dengan suara"
                  showBadge={true}
                />
                <button
                  onClick={() => {
                    setShowHint(!showHint);
                    sounds.playPop();
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 text-amber-900 font-bold text-xs cursor-pointer transition-colors min-h-[36px]"
                >
                  <HelpCircle className="h-4 w-4 text-amber-600" />
                  <span>{showHint ? 'Tutup Petunjuk' : 'Petunjuk'}</span>
                </button>
              </div>
            </div>

            {showHint && (
              <div className="mb-4 rounded-2xl bg-amber-50/90 border border-amber-200 p-3.5 flex items-center gap-3 text-xs sm:text-sm text-amber-950 animate-fadeIn">
                <MascotAvatar name={mascotName} size={42} expression="thinking" className="shrink-0" />
                <div>
                  <strong className="block font-bold text-amber-900 mb-0.5">Petunjuk Sahabat Belajar:</strong>
                  <span>{currentQ.hint}</span>
                </div>
              </div>
            )}

            {(currentQ.imageKey || currentQ.imageUrl) && (
              <QuestionIllustration
                imageKey={currentQ.imageKey}
                imageCaption={currentQ.imageCaption}
                imageUrl={currentQ.imageUrl}
                className="mb-4"
              />
            )}

            <p className="font-display text-lg sm:text-xl md:text-2xl font-bold text-slate-900 leading-relaxed break-words">
              {currentQ.question}
            </p>
          </div>

          {/* Tactile Answer Options */}
          <div className="grid grid-cols-1 gap-3 mb-6">
            {currentQ.options.map((option, idx) => {
              const isSelected = userSelected === idx;
              const isCorrectAnswer = idx === currentQ.correctIndex;

              let btnStyle =
                'border-2 border-slate-200 border-b-4 bg-white text-slate-800 hover:border-amber-400 hover:bg-amber-50/40 active:translate-y-0.5';
              let letterBadgeStyle = 'bg-slate-100 text-slate-700';

              if (hasAnswered && isInstantFeedback) {
                if (isCorrectAnswer) {
                  btnStyle = 'border-2 border-emerald-500 border-b-4 bg-emerald-50 text-emerald-950 font-bold';
                  letterBadgeStyle = 'bg-emerald-500 text-white';
                } else if (isSelected && !isCorrectAnswer) {
                  btnStyle = 'border-2 border-rose-400 border-b-4 bg-rose-50 text-rose-950';
                  letterBadgeStyle = 'bg-rose-500 text-white';
                } else {
                  btnStyle = 'border-2 border-slate-100 bg-slate-50/60 text-slate-400 opacity-65';
                  letterBadgeStyle = 'bg-slate-100 text-slate-400';
                }
              } else if (isSelected) {
                btnStyle = 'border-2 border-amber-500 border-b-4 bg-amber-50 text-amber-950 font-bold';
                letterBadgeStyle = 'bg-amber-500 text-white';
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  disabled={hasAnswered && isInstantFeedback}
                  className={`w-full rounded-2xl p-3.5 sm:p-4 text-left font-display text-sm sm:text-base font-semibold transition-all flex items-center gap-3.5 min-h-[58px] cursor-pointer ${btnStyle}`}
                >
                  <span
                    className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl font-bold text-sm sm:text-base ${letterBadgeStyle}`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1 break-words leading-snug">{option}</span>
                  {hasAnswered && isInstantFeedback && isCorrectAnswer && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      <span className="hidden sm:inline">Benar</span>
                    </span>
                  )}
                  {hasAnswered && isInstantFeedback && isSelected && !isCorrectAnswer && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 shrink-0">
                      <XCircle className="h-5 w-5 text-rose-500" />
                      <span className="hidden sm:inline">Kurang Tepat</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Friendly Mascot Feedback Callout */}
          {hasAnswered && isInstantFeedback && (
            <div
              className={`mb-6 rounded-2xl border p-4 flex items-start gap-3.5 text-sm animate-fadeIn ${
                userSelected === currentQ.correctIndex
                  ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                  : 'bg-amber-50/90 border-amber-200 text-amber-950'
              }`}
            >
              <MascotAvatar
                name={mascotName}
                size={48}
                expression={userSelected === currentQ.correctIndex ? 'wink' : 'happy'}
                className="shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="font-display font-bold text-base mb-1 flex items-center gap-2 flex-wrap">
                  {userSelected === currentQ.correctIndex ? (
                    <span className="text-emerald-800">🎉 Jawaban Benar! (+1 Bintang)</span>
                  ) : (
                    <span className="text-amber-900">💡 Hampir Tepat! Yuk Lihat Penjelasannya</span>
                  )}
                </div>
                <p className="leading-relaxed text-xs sm:text-sm">{currentQ.explanation}</p>
              </div>
            </div>
          )}

          {/* Next Action */}
          <div className="flex items-center justify-end">
            <button
              onClick={handleNext}
              disabled={!hasAnswered}
              className={`flex items-center gap-2 rounded-2xl px-6 py-3.5 font-display text-sm sm:text-base font-bold transition-all min-h-[48px] ${
                hasAnswered
                  ? 'bg-amber-500 hover:bg-amber-400 text-white shadow-[0_4px_0_#b45309] active:translate-y-0.5 active:shadow-none cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>{currentIndex + 1 === questions.length ? 'Lihat Hasil Nilai' : 'Soal Berikutnya'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <ScratchpadModal isOpen={isScratchpadOpen} onClose={() => setIsScratchpadOpen(false)} />
      </div>
    );
  }

  // Initial Quiz Setup Screen
  return (
    <div className="mx-auto w-full max-w-4xl px-2 sm:px-4 py-3 sm:py-6 animate-fadeIn">
      <div className="rounded-3xl border-2 border-amber-200/80 bg-white p-5 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
          <MascotAvatar name={mascotName} size={64} expression="happy" className="shrink-0" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-display">
              Ayo Main Kuis Pintar!
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Atur pilihan kuis di bawah, jawab soalnya, dan kumpulkan bintang sebanyak mungkin.
            </p>
          </div>
        </div>

        {setupError && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm font-semibold text-rose-800">
            {setupError}
          </div>
        )}

        {/* Syllabus Strand Filter Active Notice */}
        {selectedStrand && (
          <div className="flex items-center justify-between p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm">
            <div>
              <div className="font-bold text-amber-950">Fokus Silabus: {selectedStrand}</div>
              {selectedTopic && (
                <div className="text-xs text-amber-800 mt-0.5">
                  Sub-topik: <strong>{selectedTopic}</strong>
                </div>
              )}
            </div>
            <button
              onClick={() => {
                setSelectedStrand(undefined);
                setSelectedTopic(undefined);
              }}
              className="px-3 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 font-bold hover:bg-amber-100 transition-colors text-xs cursor-pointer"
            >
              Hapus Filter
            </button>
          </div>
        )}

        {/* Step 1: Grade */}
        <div>
          <label className="text-sm font-bold text-slate-800 block mb-2.5 font-display">
            1. Jenjang Kelas
          </label>
          {isSingleClassLock ? (
            <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {currentCurriculum === 'cambridge'
                      ? `Stage ${selectedGrade}`
                      : currentCurriculum === 'singapore'
                      ? `Primary ${selectedGrade}`
                      : `Kelas ${selectedGrade} SD`}
                  </div>
                  <div className="text-xs text-slate-600">
                    Terkunci khusus sesuai paket yang sedang aktif.
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-700">Aktif ✓</span>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {([1, 2, 3, 4, 5, 6] as GradeLevel[]).map((g) => {
                const isCurrent = selectedGrade === g;
                const emoji =
                  g === 1 ? '🌱' : g === 2 ? '🌿' : g === 3 ? '🌻' : g === 4 ? '🌲' : g === 5 ? '🚀' : '🎓';
                const label =
                  currentCurriculum === 'cambridge'
                    ? `Stage ${g}`
                    : currentCurriculum === 'singapore'
                    ? `P${g}`
                    : `Kelas ${g}`;

                return (
                  <button
                    key={g}
                    onClick={() => {
                      sounds.playPop();
                      setSelectedGrade(g);
                    }}
                    className={`py-2.5 px-2 rounded-2xl text-xs sm:text-sm font-bold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer border-2 min-h-[60px] ${
                      isCurrent
                        ? 'bg-amber-400 text-slate-900 border-amber-500 shadow-[0_3px_0_#d97706]'
                        : 'bg-white hover:bg-amber-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span className="text-base">{emoji}</span>
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Step 2: Subject */}
        <div>
          <label className="text-sm font-bold text-slate-800 block mb-2.5 font-display">
            2. Pilih Mata Pelajaran (Kelas {selectedGrade})
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
            <button
              onClick={() => {
                sounds.playPop();
                setSelectedSubject('all');
              }}
              className={`rounded-2xl border-2 p-3 text-left transition-all flex items-center gap-2.5 cursor-pointer min-h-[62px] ${
                selectedSubject === 'all'
                  ? 'border-amber-500 bg-amber-50 font-bold'
                  : 'border-slate-200 bg-white hover:border-amber-300 text-slate-700'
              }`}
            >
              <span className="text-2xl shrink-0">🎲</span>
              <div className="min-w-0">
                <span className="text-xs sm:text-sm font-bold block truncate">Semua Mapel</span>
                <span className="text-[11px] text-slate-500">Campuran Seru</span>
              </div>
            </button>

            {getSubjectsByCurriculum(currentCurriculum).map((subj) => {
              const isSelected = selectedSubject === subj.id;
              const qCount = getQuestionsByGradeAndSubject(selectedGrade, subj.id, currentCurriculum).length;
              return (
                <button
                  key={subj.id}
                  onClick={() => {
                    sounds.playPop();
                    setSelectedSubject(subj.id);
                  }}
                  className={`rounded-2xl border-2 p-3 text-left transition-all flex items-center gap-2.5 cursor-pointer min-h-[62px] ${
                    isSelected
                      ? 'border-amber-500 bg-amber-50 font-bold'
                      : 'border-slate-200 bg-white hover:border-amber-300 text-slate-700'
                  }`}
                >
                  <span className="text-2xl shrink-0">{subj.icon}</span>
                  <div className="min-w-0">
                    <span className="text-xs sm:text-sm font-bold block truncate">
                      {subj.shortName || subj.name}
                    </span>
                    <span className="text-[11px] text-slate-500 tabular-nums">{qCount} Soal</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Question Length */}
        <div>
          <div className="flex flex-wrap items-center justify-between mb-2.5 gap-1">
            <label className="text-sm font-bold text-slate-800 font-display">
              3. Jumlah Soal
            </label>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              Tersedia {totalAvailable} soal siap dimainkan
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {lengthOptions.map((num) => {
              const isAll = num === totalAvailable;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    setQuizLength(num);
                  }}
                  className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold border-2 transition-all cursor-pointer min-h-[42px] tabular-nums ${
                    quizLength === num
                      ? 'bg-amber-400 text-slate-900 border-amber-500 shadow-[0_2px_0_#d97706]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
                  }`}
                >
                  {isAll ? `Semua (${num} Soal)` : `${num} Soal`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 4: Mode */}
        <div>
          <label className="text-sm font-bold text-slate-800 block mb-2.5 font-display">
            4. Pilih Gaya Belajar
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <button
              onClick={() => {
                sounds.playPop();
                setIsInstantFeedback(true);
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                isInstantFeedback
                  ? 'border-amber-500 bg-amber-50'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <span className="font-display font-bold text-slate-900 block mb-1">
                💡 Belajar Santai (Langsung Tahu Penjelasan)
              </span>
              <span className="text-xs text-slate-600">
                Langsung lihat apakah jawabanmu benar dan baca penjelasannya setiap selesai memilih.
              </span>
            </button>

            <button
              onClick={() => {
                sounds.playPop();
                setIsInstantFeedback(false);
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                !isInstantFeedback
                  ? 'border-amber-500 bg-amber-50'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <span className="font-display font-bold text-slate-900 block mb-1">
                ⏱️ Mode Ujian (Nilai di Akhir)
              </span>
              <span className="text-xs text-slate-600">
                Kerjakan semua soal dulu seperti ulangan di sekolah, lalu lihat nilaimu di akhir.
              </span>
            </button>
          </div>
        </div>

        {/* Start Button */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={startQuiz}
            className="w-full sm:w-auto rounded-2xl bg-amber-500 hover:bg-amber-400 px-8 py-4 font-display text-base font-bold text-white shadow-[0_4px_0_#b45309] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[52px]"
          >
            <span>Mulai Kuis Sekarang</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
