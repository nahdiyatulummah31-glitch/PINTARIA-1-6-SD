import React, { useMemo, useState } from 'react';
import { GradeLevel, CurriculumId } from '../types/quiz';
import { sounds } from '../utils/soundEffects';
import { ArrowRight, BookOpen, Gamepad2, Printer, Sparkles } from 'lucide-react';
import { getQuestionsByGrade, CURRICULUM_METAS, getSubjectsByCurriculum } from '../data/questionBank';
import heroKidsImg from '../assets/images/hero_pintaria_kids_1795868621559.jpg';
import quizCardImg from '../assets/images/card_quiz_adventure_1795868621681.jpg';
import worksheetCardImg from '../assets/images/card_worksheet_craft_1795868622105.jpg';

interface GradeSelectionHomeProps {
  onSelectGrade: (grade: GradeLevel) => void;
  currentCurriculum: CurriculumId;
  onSelectCurriculum: (curriculum: CurriculumId) => void;
  onQuickQuiz?: () => void;
  onQuickPrint?: () => void;
}

export const GradeSelectionHome: React.FC<GradeSelectionHomeProps> = ({
  onSelectGrade,
  currentCurriculum,
  onSelectCurriculum,
  onQuickQuiz,
  onQuickPrint,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [quizImgFailed, setQuizImgFailed] = useState(false);
  const [printImgFailed, setPrintImgFailed] = useState(false);

  const activeCurriculum = CURRICULUM_METAS[currentCurriculum] || CURRICULUM_METAS.merdeka;
  const subjects = getSubjectsByCurriculum(currentCurriculum);

  const totalCurriculumQuestions = useMemo(() => {
    let sum = 0;
    for (let g = 1; g <= 6; g++) {
      sum += getQuestionsByGrade(g, currentCurriculum).length;
    }
    return sum;
  }, [currentCurriculum]);

  const getGradeCardDetails = (grade: GradeLevel) => {
    if (currentCurriculum === 'cambridge') {
      const titles = [
        'Stage 1 (Primary 1)',
        'Stage 2 (Primary 2)',
        'Stage 3 (Primary 3)',
        'Stage 4 (Primary 4)',
        'Stage 5 (Primary 5)',
        'Stage 6 (Primary 6)',
      ];
      const descs = [
        'Angka 1–20, bentuk 2D, fonik dasar, mengenal benda, serta perangkat digital.',
        'Penjumlahan bersusun, bangun 3D, cerita sederhana, habitat hewan, dan logika.',
        'Pecahan senilai, kalimat berpola, kerangka tubuh manusia, dan blok coding.',
        'Desimal, luas persegi panjang, siklus air, konduktor panas, dan percabangan.',
        'Persentase, bilangan prima, tata surya, perubahan wujud, dan logika biner.',
        'Rasio, aljabar dasar, kalimat majemuk, peredaran darah, dan berpikir komputasi.',
      ];
      return {
        title: titles[grade - 1],
        sub: `Cambridge Stage ${grade}`,
        age: `Usia ${grade + 5}–${grade + 6} Tahun`,
        desc: descs[grade - 1],
      };
    }

    if (currentCurriculum === 'singapore') {
      const titles = [
        'Primary 1 (P1)',
        'Primary 2 (P2)',
        'Primary 3 (P3)',
        'Primary 4 (P4)',
        'Primary 5 (P5)',
        'Primary 6 (P6)',
      ];
      const descs = [
        'Number bonds ke-10, model bagian-utuh, makhluk hidup, dan dasar bahasa.',
        'Tabel perkalian, bar model 2 langkah, daur hidup kupu-kupu, dan pencernaan.',
        'Model perbandingan, FPB, magnet, daur hidup hewan, dan kalimat langsung.',
        'Desimal, metode asumsi, siklus air, jantung manusia, dan elektromagnetik.',
        'Rasio, diskon & persentase, perkembangbiakan tumbuhan, dan rangkaian listrik.',
        'Kecepatan-jarak-waktu, lingkaran, heuristik PSLE, ekosistem, dan transformasi.',
      ];
      return {
        title: titles[grade - 1],
        sub: `Singapore P${grade}`,
        age: `Usia ${grade + 5}–${grade + 6} Tahun`,
        desc: descs[grade - 1],
      };
    }

    const descs = [
      'Mengenal huruf, berhitung ceria, fonik, lingkungan sekitar, dan logika awal.',
      'Penjumlahan & pengurangan, membaca lancar, makhluk hidup, dan pola sederhana.',
      'Perkalian & pembagian seru, cerita narasi, wujud benda, norma, dan debugging.',
      'Pecahan, energi & perubahannya, budaya lokal, ide pokok, dan perulangan.',
      'Operasi pecahan, organ tubuh, teks eksplanasi, hak warga, dan percabangan.',
      'Rasio & desimal, tata surya & listrik, pidato, Pancasila, dan etika digital.',
    ];
    const phases = ['Fase A', 'Fase A', 'Fase B', 'Fase B', 'Fase C', 'Fase C'];
    return {
      title: `Kelas ${grade} SD`,
      sub: phases[grade - 1],
      age: `Usia ${grade + 5}–${grade + 6} Tahun`,
      desc: descs[grade - 1],
    };
  };

  const gradeCards: {
    grade: GradeLevel;
    emoji: string;
    numberBg: string;
    cardTint: string;
    borderHover: string;
    btnStyle: string;
  }[] = [
    {
      grade: 1,
      emoji: '🌱',
      numberBg: 'bg-emerald-500 text-white shadow-[0_3px_0_#047857]',
      cardTint: 'bg-emerald-50/40',
      borderHover: 'border-emerald-200 hover:border-emerald-400',
      btnStyle: 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_4px_0_#047857]',
    },
    {
      grade: 2,
      emoji: '🌿',
      numberBg: 'bg-teal-500 text-white shadow-[0_3px_0_#0f766e]',
      cardTint: 'bg-teal-50/40',
      borderHover: 'border-teal-200 hover:border-teal-400',
      btnStyle: 'bg-teal-500 hover:bg-teal-600 text-white shadow-[0_4px_0_#0f766e]',
    },
    {
      grade: 3,
      emoji: '🌻',
      numberBg: 'bg-amber-500 text-white shadow-[0_3px_0_#b45309]',
      cardTint: 'bg-amber-50/40',
      borderHover: 'border-amber-200 hover:border-amber-400',
      btnStyle: 'bg-amber-500 hover:bg-amber-600 text-white shadow-[0_4px_0_#b45309]',
    },
    {
      grade: 4,
      emoji: '🌲',
      numberBg: 'bg-sky-500 text-white shadow-[0_3px_0_#0369a1]',
      cardTint: 'bg-sky-50/40',
      borderHover: 'border-sky-200 hover:border-sky-400',
      btnStyle: 'bg-sky-500 hover:bg-sky-600 text-white shadow-[0_4px_0_#0369a1]',
    },
    {
      grade: 5,
      emoji: '🚀',
      numberBg: 'bg-indigo-500 text-white shadow-[0_3px_0_#4338ca]',
      cardTint: 'bg-indigo-50/40',
      borderHover: 'border-indigo-200 hover:border-indigo-400',
      btnStyle: 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-[0_4px_0_#4338ca]',
    },
    {
      grade: 6,
      emoji: '🎓',
      numberBg: 'bg-rose-500 text-white shadow-[0_3px_0_#be123c]',
      cardTint: 'bg-rose-50/40',
      borderHover: 'border-rose-200 hover:border-rose-400',
      btnStyle: 'bg-rose-500 hover:bg-rose-600 text-white shadow-[0_4px_0_#be123c]',
    },
  ];

  const scrollToGrades = () => {
    sounds.playPop();
    const el = document.getElementById('grade-grid-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-8 sm:space-y-10 pb-12 animate-fadeIn">
      {/* Hero Banner: 2-Column Balanced Storybook Layout */}
      <section className="rounded-3xl bg-white border-2 border-amber-200/80 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Copy & Primary CTA */}
          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-800 mb-3">
              <span>{activeCurriculum.flag}</span>
              <span>{activeCurriculum.name}</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-500 font-semibold">{activeCurriculum.standard}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight text-balance">
              Belajar Seru &amp; Asah Otak untuk Anak SD!
            </h1>

            <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              Pilih kelasmu di bawah untuk menjelajahi materi bergambar, kuis interaktif bersuara, ribuan latihan soal asli, hingga lembar kerja (LKPD) siap cetak.
            </p>

            {/* Clean unboxed highlight metadata */}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm font-semibold text-slate-600 tabular-nums">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{subjects.length} Mata Pelajaran</span>
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{totalCurriculumQuestions.toLocaleString('id-ID')} Soal Unik</span>
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>LKPD Siap Cetak A4</span>
            </div>

            {/* Single Dominant CTA + Quiet Secondary Link */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={scrollToGrades}
                className="px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-white font-display font-bold text-sm sm:text-base shadow-[0_4px_0_#b45309] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer flex items-center gap-2 min-h-[48px]"
              >
                <span>Pilih Kelas Belajar</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {onQuickQuiz && (
                <button
                  onClick={() => {
                    sounds.playPop();
                    onQuickQuiz();
                  }}
                  className="px-5 py-3.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-display font-bold text-sm sm:text-base transition-colors cursor-pointer flex items-center gap-2 min-h-[48px]"
                >
                  <Gamepad2 className="w-4 h-4 text-amber-600" />
                  <span>Langsung Main Kuis</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Storybook Illustration */}
          <div className="lg:col-span-6 bg-amber-50/60 p-4 sm:p-6 flex items-center justify-center">
            {!heroImgFailed ? (
              <img
                src={heroKidsImg}
                alt="Anak-anak SD belajar bersama dengan buku cerita, globe, balok angka, dan kaca pembesar di kelas yang cerah"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-56 sm:h-72 lg:h-full max-h-[380px] object-cover rounded-2xl border border-amber-200/70 shadow-xs"
              />
            ) : (
              <div className="w-full h-56 sm:h-72 lg:h-full min-h-[260px] rounded-2xl bg-gradient-to-br from-amber-100 via-yellow-50 to-sky-100 border border-amber-200 flex flex-col items-center justify-center p-6 text-center">
                <span className="text-5xl mb-3">🎒</span>
                <span className="font-display text-lg font-bold text-slate-800">
                  Petualangan Belajar Kelas 1–6 SD
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Curriculum Switcher Toolbar */}
      <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Pilih Standar Kurikulum Sekolah
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Materi &amp; soal otomatis menyesuaikan standar kurikulum yang dipilih.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl w-full md:w-auto">
            {(['merdeka', 'cambridge', 'singapore'] as CurriculumId[]).map((cId) => {
              const meta = CURRICULUM_METAS[cId];
              const isSelected = currentCurriculum === cId;
              return (
                <button
                  key={cId}
                  onClick={() => {
                    sounds.playPop();
                    onSelectCurriculum(cId);
                  }}
                  className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap min-h-[42px] ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  <span aria-hidden="true" className="text-base">{meta.flag}</span>
                  <span>{meta.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6-Grade Cards Grid */}
      <section id="grade-grid-section" className="scroll-mt-20">
        <div className="mb-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Pilih Kelasmu ({activeCurriculum.gradeNaming})
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Klik salah satu kartu kelas di bawah untuk mulai belajar dan bermain kuis.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {gradeCards.map((card) => {
            const details = getGradeCardDetails(card.grade);
            const totalQuestions = getQuestionsByGrade(card.grade, currentCurriculum).length;

            return (
              <div
                key={card.grade}
                onClick={() => onSelectGrade(card.grade)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectGrade(card.grade);
                  }
                }}
                className={`flex flex-col justify-between rounded-3xl border-2 ${card.borderHover} ${card.cardTint} bg-white p-6 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400`}
              >
                <div>
                  {/* Big Tactile Grade Number + Emoji */}
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl font-display text-2xl font-bold tabular-nums shrink-0 ${card.numberBg}`}
                      >
                        {card.grade}
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-bold text-slate-900 group-hover:text-amber-700 transition-colors leading-tight">
                          {details.title}
                        </h3>
                        <div className="text-xs font-medium text-slate-500 mt-0.5">
                          {details.sub} · {details.age}
                        </div>
                      </div>
                    </div>
                    <span className="text-3xl shrink-0" aria-hidden="true">
                      {card.emoji}
                    </span>
                  </div>

                  {/* Friendly Description */}
                  <p className="text-sm text-slate-600 leading-relaxed mb-5 line-clamp-2">
                    {details.desc}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 tabular-nums">
                    <span>{subjects.length} Mata Pelajaran</span>
                    <span className="font-bold text-slate-700">{totalQuestions} Soal Siap Latihan</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectGrade(card.grade);
                    }}
                    className={`w-full py-3 px-4 rounded-2xl font-display font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[46px] active:translate-y-0.5 active:shadow-none ${card.btnStyle}`}
                  >
                    <span>Masuk {details.title}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2-Card Activity Spotlight Strip */}
      {(onQuickQuiz || onQuickPrint) && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {onQuickQuiz && (
            <div className="rounded-3xl bg-white border border-slate-200/80 overflow-hidden shadow-xs flex flex-col sm:flex-row items-stretch">
              <div className="sm:w-44 bg-amber-50 shrink-0">
                {!quizImgFailed ? (
                  <img
                    src={quizCardImg}
                    alt="Piala bintang emas dan buku kuis matematika"
                    referrerPolicy="no-referrer"
                    onError={() => setQuizImgFailed(true)}
                    className="w-full h-40 sm:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-40 sm:h-full flex items-center justify-center text-4xl">🏆</div>
                )}
              </div>
              <div className="p-5 sm:p-6 flex flex-col justify-between flex-1">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Tantangan Kuis Interaktif
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    Kumpulkan bintang dengan menjawab kuis seru lengkap dengan suara pembaca soal dan penjelasan.
                  </p>
                </div>
                <button
                  onClick={() => {
                    sounds.playPop();
                    onQuickQuiz();
                  }}
                  className="mt-4 self-start inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer min-h-[42px]"
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>Main Kuis Sekarang</span>
                </button>
              </div>
            </div>
          )}

          {onQuickPrint && (
            <div className="rounded-3xl bg-white border border-slate-200/80 overflow-hidden shadow-xs flex flex-col sm:flex-row items-stretch">
              <div className="sm:w-44 bg-sky-50 shrink-0">
                {!printImgFailed ? (
                  <img
                    src={worksheetCardImg}
                    alt="Lembar kerja anak SD siap cetak dengan pensil warna dan penggaris"
                    referrerPolicy="no-referrer"
                    onError={() => setPrintImgFailed(true)}
                    className="w-full h-40 sm:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-40 sm:h-full flex items-center justify-center text-4xl">🖨️</div>
                )}
              </div>
              <div className="p-5 sm:p-6 flex flex-col justify-between flex-1">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Cetak Lembar Kerja (LKPD)
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    Unduh PDF atau cetak soal latihan ukuran A4 lengkap dengan kunci jawaban untuk belajar tanpa layar.
                  </p>
                </div>
                <button
                  onClick={() => {
                    sounds.playPop();
                    onQuickPrint();
                  }}
                  className="mt-4 self-start inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer min-h-[42px]"
                >
                  <Printer className="w-4 h-4" />
                  <span>Buat Lembar Kerja</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
