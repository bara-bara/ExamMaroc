import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  BookOpen,
  ArrowLeft,
  Award,
  AlertTriangle,
  HelpCircle,
  Play
} from 'lucide-react';
import { QCM_CATEGORIES, QCM_QUESTIONS } from '../data/qcmBank';
import Breadcrumbs, { BreadcrumbItem } from '../components/Breadcrumbs';
import SEO from '../components/SEO';
import AdSlot from '../components/AdSlot';

type CategoryId = 'all' | 'droit' | 'economie' | 'english' | 'concours';

export default function QcmPracticePage() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [negativeScoring, setNegativeScoring] = useState<boolean>(false);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const activeQuestions = useMemo(() => {
    if (selectedCategory === 'all') return QCM_QUESTIONS;
    return QCM_QUESTIONS.filter((q) => q.category === selectedCategory);
  }, [selectedCategory]);

  // Reset quiz when category changes
  const handleSelectCategory = (cat: CategoryId) => {
    setSelectedCategory(cat);
    setCurrentIdx(0);
    setAnswers({});
    setSubmitted(false);
    setElapsedSeconds(0);
  };

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted, selectedCategory]);

  const currentQuestion = activeQuestions[currentIdx] || activeQuestions[0];
  const answeredCount = Object.keys(answers).length;

  const stats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;

    for (const q of activeQuestions) {
      const chosen = answers[q.id];
      if (chosen === undefined) {
        unanswered++;
      } else if (chosen === q.correctIndex) {
        correct++;
      } else {
        wrong++;
      }
    }

    const rawPoints = negativeScoring ? Math.max(0, correct - wrong * 0.5) : correct;
    const scoreOver20 = activeQuestions.length > 0 ? (rawPoints / activeQuestions.length) * 20 : 0;

    return {
      correct,
      wrong,
      unanswered,
      scoreOver20,
    };
  }, [activeQuestions, answers, negativeScoring]);

  const handleSelectOption = (optionIndex: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    setCurrentIdx(0);
    setElapsedSeconds(0);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'الرئيسية', to: '/' },
    { label: 'بنك تدريبات QCM التفاعلي' },
  ];

  const canonicalUrl = 'https://www.exammaroc.online/qcm-entrainement';

  const quizSchema = {
    '@type': 'WebApplication',
    name: 'محاكي اختبارات QCM للجامعات والمباريات بالمغرب',
    url: canonicalUrl,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'All',
    description:
      'تدريبات QCM تفاعلية لطلبة الجامعات المغربية في القانون، الاقتصاد، الدراسات الإنجليزية، ومباريات المحاماة والمنتدبين القضائيين والتعليم مع التصحيح الفوري.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'MAD',
    },
  };

  return (
    <>
      <SEO
        title="بنك تدريبات QCM التفاعلي لطلبة الجامعات والمباريات بالمغرب | ExamMaroc"
        description="تدرّب مجاناً على أسئلة الاختيار من متعدد QCM في القانون المغربي، الاقتصاد والمحاسبة، الدراسات الإنجليزية، ومباريات المحاماة والقضاء مع التصحيح الفوري وشرح الإجابات."
        canonical={canonicalUrl}
        keywords={[
          'اختبارات QCM القانون المغرب',
          'QCM économie comptabilité S1 S2',
          'QCM مباراة المحاماة والمنتدبين القضائيين',
          'نماذج أسئلة QCM كليات FSJES',
          'تدريب QCM بالنظام النقطي السالب',
          'English Studies QCM Morocco',
        ]}
        breadcrumbs={breadcrumbs.map((b) => ({
          name: b.label,
          url: b.to || canonicalUrl,
        }))}
        jsonLd={quizSchema}
      />

      <div className="container-academic py-6 sm:py-10">
        <Breadcrumbs items={breadcrumbs} />

        {/* Header */}
        <header className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-2xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-700">
                <Award className="h-4 w-4 shrink-0" />
                <span>تدريب تفاعلي مجاني</span>
                <span aria-hidden="true">·</span>
                <span>مع التعليل العلمي والقانوني</span>
              </div>
              <h1 className="font-heading font-extrabold text-slate-900">
                محاكي وبنك اختبارات QCM للجامعات والمباريات بالمغرب
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-[1.7]">
                اختبر جاهزيتك لنظام أسئلة الاختيار من متعدد (QCM) المعتمد في كليات FSJES وFLSH ومباريات الماستر والمحاماة والوظيفة العمومية، مع خيار التقييم بالسلم العادي أو السلم السالب (Barème Négatif).
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <Clock className="h-5 w-5 text-blue-600 shrink-0" />
              <div>
                <span className="text-xs text-slate-500 block">المدة المنقضية</span>
                <strong className="font-mono text-lg font-black text-slate-900 tabular-nums">
                  {formatTime(elapsedSeconds)}
                </strong>
              </div>
            </div>
          </div>
        </header>

        {/* Controls Bar: Category Filter + Barème Négatif */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {QCM_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id as CategoryId)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={negativeScoring}
                onChange={(e) => setNegativeScoring(e.target.checked)}
                className="h-4 w-4 accent-blue-600"
              />
              <span className="text-xs sm:text-sm font-semibold text-slate-800">
                تفعيل السلم السالب (-0.5 لكل خطأ)
              </span>
            </label>
          </div>
        </section>

        {/* Quiz Body OR Results Summary */}
        {!submitted ? (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Active Question Card */}
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 space-y-6 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-500 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 font-semibold">
                  <span className="text-blue-700 font-bold">{currentQuestion.module}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentQuestion.semester}</span>
                </div>
                <span className="font-mono font-bold text-slate-700 tabular-nums">
                  السؤال {currentIdx + 1} من {activeQuestions.length}
                </span>
              </div>

              <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
                {currentQuestion.question}
              </h2>

              <div className="space-y-3">
                {currentQuestion.options.map((option, optIdx) => {
                  const isChosen = answers[currentQuestion.id] === optIdx;
                  const letter = ['أ', 'ب', 'ج', 'د'][optIdx] || String(optIdx + 1);
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(optIdx)}
                      className={`w-full min-h-[52px] p-4 rounded-xl border text-right flex items-center gap-3 transition-all cursor-pointer ${
                        isChosen
                          ? 'border-blue-600 bg-blue-50/80 text-blue-950 font-bold'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-800 font-medium'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                          isChosen ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="text-sm sm:text-base leading-relaxed">{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* Prev / Next / Finish Controls */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    السابق
                  </button>
                  <button
                    type="button"
                    disabled={currentIdx >= activeQuestions.length - 1}
                    onClick={() => setCurrentIdx((i) => Math.min(activeQuestions.length - 1, i + 1))}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                  >
                    التالي
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSubmitted(true)}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  تصحيح الاختبار وعرض النتيجة ({answeredCount}/{activeQuestions.length})
                </button>
              </div>
            </div>

            {/* Question Navigator Sidebar */}
            <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <h3 className="font-heading text-base font-bold text-slate-900">
                خريطة الأسئلة ({answeredCount} مجاب عليها)
              </h3>
              <div className="grid grid-cols-5 gap-2">
                {activeQuestions.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined;
                  const isCurrent = idx === currentIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`min-h-[44px] rounded-xl text-sm font-bold tabular-nums transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-blue-600 text-white ring-2 ring-blue-200'
                          : isAnswered
                          ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-600 space-y-2">
                <p>
                  {negativeScoring
                    ? 'السلم المفعل: +1 للإجابة الصحيحة، -0.5 للخطأ، 0 لترك السؤال فارغاً.'
                    : 'السلم المفعل: +1 لكل إجابة صحيحة دون خصم على الأخطاء.'}
                </p>
                <Link
                  to={`/search?q=${encodeURIComponent(currentQuestion.relatedSearchQuery)}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-blue-600 font-bold hover:underline"
                >
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span>تحميل نماذج PDF لمادة {currentQuestion.module}</span>
                </Link>
              </div>
            </aside>
          </div>
        ) : (
          /* Results & Detailed Explanations */
          <div className="mt-6 space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-right">
                <span className="text-sm font-bold text-slate-500 block">نتيجتك النهائية في الاختبار</span>
                <div className="font-heading text-4xl sm:text-5xl font-black text-slate-900 tabular-nums">
                  {stats.scoreOver20.toFixed(2)} <span className="text-xl text-slate-400">/ 20</span>
                </div>
                <p className="text-sm sm:text-base text-slate-600">
                  إجابات صحيحة: <strong className="text-emerald-700 tabular-nums">{stats.correct}</strong> · خاطئة:{' '}
                  <strong className="text-rose-700 tabular-nums">{stats.wrong}</strong> · بدون إجابة:{' '}
                  <strong className="text-slate-700 tabular-nums">{stats.unanswered}</strong> · المدة:{' '}
                  <strong className="font-mono tabular-nums">{formatTime(elapsedSeconds)}</strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" />
                  <span>إعادة الاختبار من جديد</span>
                </button>
                <Link
                  to="/calcul-moyenne-lmd"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-800 hover:bg-slate-100"
                >
                  <span>حاسبة المعدل الجامعي</span>
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            </section>

            {/* Detailed Question-by-Question Review */}
            <section className="space-y-4">
              <h2 className="font-heading text-xl font-bold text-slate-900">
                التصحيح المفصل والتعليل الأكاديمي لجميع الأسئلة
              </h2>
              {activeQuestions.map((q, idx) => {
                const chosen = answers[q.id];
                const isCorrect = chosen === q.correctIndex;
                const isUnanswered = chosen === undefined;

                return (
                  <article
                    key={q.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                      <span className="font-bold text-slate-500">
                        السؤال {idx + 1} · {q.module}
                      </span>
                      {isUnanswered ? (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                          <AlertTriangle className="h-4 w-4" />
                          <span>لم تتم الإجابة عنه</span>
                        </span>
                      ) : isCorrect ? (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>إجابة صحيحة</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-bold text-rose-700">
                          <XCircle className="h-4 w-4" />
                          <span>إجابة خاطئة</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-heading text-base sm:text-lg font-bold text-slate-900">
                      {q.question}
                    </h3>

                    <div className="space-y-1.5 text-sm">
                      <p className="text-emerald-800 font-semibold">
                        ✓ الإجابة الصحيحة: {q.options[q.correctIndex]}
                      </p>
                      {!isCorrect && !isUnanswered && (
                        <p className="text-rose-700 font-medium">
                          ✗ اختيارك: {q.options[chosen]}
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-sm text-slate-700 leading-[1.7]">
                      <strong>التعليل العلمي:</strong> {q.explanation}
                    </div>
                  </article>
                );
              })}
            </section>
          </div>
        )}

        <AdSlot />
      </div>
    </>
  );
}
