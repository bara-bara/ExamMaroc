import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  BookOpen,
  FileText,
  ArrowLeft,
  CheckCircle2,
  Award,
  Calculator,
  Clock,
  MessageSquarePlus,
  Send,
  Layers,
  ListChecks,
  HelpCircle,
} from 'lucide-react';
import { StorageService } from '../services/storageService';
import { DISCIPLINE_CONFIGS } from '../data/disciplines';
import {
  getSubjectGuideBySlug,
  getSubjectsByDisciplineAndSemester,
  matchSubjectExams,
  getSubjectSummary,
  getSubjectQcms,
} from '../data/subjectGuides';
import Breadcrumbs, { BreadcrumbItem } from '../components/Breadcrumbs';
import ExamCard from '../components/ExamCard';
import StudentContributionModal from '../components/StudentContributionModal';
import SEO from '../components/SEO';
import NotFoundPage from './NotFoundPage';

interface SubjectHubPageProps {
  disciplineSlug: 'droit-arabe' | 'economie-gestion';
}

export default function SubjectHubPage({ disciplineSlug }: SubjectHubPageProps) {
  const { subjectSlug } = useParams<{ subjectSlug: string }>();
  const guide = subjectSlug ? getSubjectGuideBySlug(disciplineSlug, subjectSlug) : undefined;

  const [isContributeOpen, setIsContributeOpen] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const allExams = useMemo(() => StorageService.getExams(), []);

  if (!guide) {
    return <NotFoundPage />;
  }

  const disciplineConfig = DISCIPLINE_CONFIGS[disciplineSlug];
  const matchedExams = matchSubjectExams(guide, allExams);
  const realSummary = getSubjectSummary(guide);
  const realQcms = getSubjectQcms(guide);
  const sisterModules = getSubjectsByDisciplineAndSemester(
    guide.disciplineSlug,
    guide.semester
  ).filter((m) => m.slug !== guide.slug);

  const canonicalUrl = `https://www.exammaroc.online/examens/${guide.disciplineSlug}/${guide.slug}`;
  const pageTitle = `امتحانات ${guide.name_ar} ${guide.semester} مع التصحيح PDF | ExamMaroc`;
  const pageDescription =
    matchedExams.length > 0
      ? `تحميل ${matchedExams.length} نموذج امتحان لمادة ${guide.name_ar} (${guide.name_fr}) للفصل ${guide.semester} بصيغة PDF مع ${
          realSummary ? 'ملخص المادة و' : ''
        }عناصر الإجابة وتدريبات QCM.`
      : `صفحة مادة ${guide.name_ar} (${guide.name_fr}) للفصل ${guide.semester}: محاور المقرر، ${
          realSummary ? 'ملخص المادة PDF، ' : ''
        }وتدريبات QCM مع التنبيه بأن نماذج الامتحانات قيد الإضافة.`;

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'الرئيسية', to: '/' },
    { label: 'الامتحانات', to: '/examens' },
    { label: disciplineConfig.name_ar, to: `/examens/${disciplineConfig.slug}` },
    { label: `${guide.name_ar} (${guide.semester})` },
  ];

  const subjectFaqs = [
    {
      question: `هل تتوفر امتحانات ${guide.name_ar} ${guide.semester} بصيغة PDF حالياً؟`,
      answer:
        matchedExams.length > 0
          ? `نعم، يتوفر حالياً ${matchedExams.length} نموذج امتحان لمادة ${guide.name_ar} (${guide.semester}) للتحميل المباشر مع توضيح حالة التصحيح في كل بطاقة.`
          : `نماذج امتحانات PDF لمادة ${guide.name_ar} (${guide.semester}) لا تزال قيد الإضافة والمراجعة حالياً. يمكنك مراجعة محاور المقرر${
              realSummary ? ' والملخص المتوفر' : ''
            } أو إرسال نموذج امتحان لمساعدة زملائك الطلبة.`,
    },
    {
      question: `ما هي المحاور الأساسية لمادة ${guide.name_ar} (${guide.semester})؟`,
      answer: `تشمل الوحدة المحاور التالية: ${guide.syllabusOutline.join('، ')}.`,
    },
    {
      question: `هل يتوفر ملخص أو QCM لمادة ${guide.name_ar}؟`,
      answer:
        realSummary || realQcms.length > 0
          ? `نعم، ${realSummary ? `يتوفر ملخص "${realSummary.title}" (${realSummary.pages} صفحات)` : 'تتوفر محاور المراجعة'}${
              realQcms.length > 0 ? ` بالإضافة إلى ${realQcms.length} أسئلة QCM تفاعلية مع التعليل` : ''
            }.`
          : `تتوفر محاور المقرر التفصيلية بهذه الصفحة، ونعمل على إضافة الملخصات وأسئلة QCM فور توثيقها.`,
    },
  ];

  const handleSelectQcm = (qId: string, idx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: idx }));
  };

  return (
    <>
      <SEO
        title={pageTitle}
        description={pageDescription}
        canonical={canonicalUrl}
        keywords={[
          `امتحانات ${guide.name_ar} ${guide.semester}`,
          `امتحانات ${guide.name_fr} ${guide.semester} PDF`,
          `ملخص ${guide.name_ar} ${guide.semester}`,
          `QCM ${guide.name_ar}`,
          disciplineConfig.name_ar,
        ]}
        breadcrumbs={breadcrumbs.map((b) => ({
          name: b.label,
          url: b.to ? `https://www.exammaroc.online${b.to}` : canonicalUrl,
        }))}
        faqs={subjectFaqs}
      />

      <div className="container-academic py-6 sm:py-10 space-y-8">
        <Breadcrumbs items={breadcrumbs} />

        {/* Header */}
        <header className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-5 sm:p-9 text-white shadow-xl">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 px-3 py-1 text-xs sm:text-sm font-bold text-blue-200">
                <Layers className="h-4 w-4 shrink-0" />
                <span>{disciplineConfig.name_ar} · الفصل {guide.semester}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs sm:text-sm font-semibold text-slate-200">
                {matchedExams.length > 0
                  ? `${matchedExams.length} نموذج متوفر`
                  : 'النماذج قيد الإضافة'}
              </span>
            </div>

            <h1 className="font-heading font-extrabold leading-tight">
              امتحانات {guide.name_ar} {guide.semester} مع التصحيح PDF
            </h1>

            <p className="text-sm sm:text-base text-slate-300 font-medium">
              {guide.name_fr} — {disciplineConfig.name_fr}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <Link
                to={`/contact?subject=${encodeURIComponent(`${guide.name_ar} ${guide.semester}`)}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white text-slate-900 px-4 py-2 text-xs sm:text-sm font-bold hover:bg-blue-50 transition-colors"
              >
                <MessageSquarePlus className="h-4 w-4 text-blue-600 shrink-0" />
                <span>اطلب نماذج هذه المادة</span>
              </Link>
              <button
                type="button"
                onClick={() => setIsContributeOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4 shrink-0" />
                <span>أرسل نموذج امتحان</span>
              </button>
            </div>
          </div>
        </header>

        {/* Section 1: Exams List OR Honest Pending Notice */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600 shrink-0" />
              <span>نماذج امتحانات {guide.name_ar} {guide.semester} PDF</span>
            </h2>
            <span className="text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
              {matchedExams.length > 0 ? `${matchedExams.length} نموذج منشور` : 'النماذج قيد الإضافة'}
            </span>
          </div>

          {matchedExams.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {matchedExams.map((exam) => (
                <ExamCard key={exam.id} exam={exam} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/60 p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm sm:text-base">
                <Clock className="h-5 w-5 text-amber-600 shrink-0" />
                <span>النماذج قيد الإضافة والمراجعة</span>
              </div>
              <p className="text-sm text-slate-700 leading-[1.7]">
                لا توجد حالياً ملفات PDF مفحوصة ومؤكدة لمادة <strong>{guide.name_ar} ({guide.semester})</strong> في الأرشيف. لا ننشر روابط غير محققة؛ إذا كان لديك نموذج امتحان لهذه المادة أو ترغب في إضافته أولاً، يمكنك طلبه أو إرساله مباشرة عبر الأزرار التالية:
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  to={`/contact?subject=${encodeURIComponent(`${guide.name_ar} ${guide.semester}`)}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-blue-700"
                >
                  <MessageSquarePlus className="h-4 w-4 shrink-0" />
                  <span>اطلب المادة</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setIsContributeOpen(true)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-emerald-800 hover:bg-emerald-50 cursor-pointer"
                >
                  <Send className="h-4 w-4 shrink-0" />
                  <span>أرسل نموذج امتحان</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Section 2: Summary & Syllabus */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-4 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-emerald-600 shrink-0" />
              <span>ملخص {guide.name_ar} {guide.semester} ومحاور الوحدة</span>
            </h2>
            {realSummary && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>ملخص متوفر ({realSummary.pages} صفحات)</span>
              </span>
            )}
          </div>

          {realSummary ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-4">
              <div>
                <h3 className="font-heading text-base sm:text-lg font-bold text-slate-900">
                  {realSummary.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                  {realSummary.description}
                </p>
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-800 mb-2">
                  أبرز المفاهيم والمحاور المغطاة في الملخص:
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-700">
                  {realSummary.keyConcepts.map((c) => (
                    <li key={c} className="flex items-start gap-2 bg-white border border-emerald-100 rounded-xl p-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/resumes-cours"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
              >
                <span>عرض الملخص الكامل في قسم الملخصات</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-slate-600 leading-relaxed">
                المحاور الأساسية المعتمدة في مقرر <strong>{guide.name_ar}</strong> ({guide.semester}) بكليات الجامعات المغربية:
              </p>
              <ul className="space-y-2">
                {guide.syllabusOutline.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-sm text-slate-800"
                  >
                    <ListChecks className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs sm:text-sm text-slate-500">
                ملاحظة: ملف الملخص المفصل (PDF) لهذه الوحدة قيد الإعداد، ويمكنك الاطلاع على باقي الملخصات المتاحة في{' '}
                <Link to="/resumes-cours" className="text-blue-600 font-semibold hover:underline">
                  صفحة ملخصات الدروس
                </Link>
                .
              </p>
            </div>
          )}
        </section>

        {/* Section 3: QCM Practice */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <Award className="h-5 w-5 text-indigo-600 shrink-0" />
              <span>QCM {guide.name_ar} مع التصحيح</span>
            </h2>
            <Link
              to="/qcm-entrainement"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-indigo-700 hover:underline"
            >
              <span>بنك QCM الكامل</span>
              <ArrowLeft className="h-4 w-4 shrink-0" />
            </Link>
          </div>

          {realQcms.length > 0 ? (
            <div className="space-y-4">
              {realQcms.map((q, qIdx) => {
                const chosen = selectedAnswers[q.id];
                const isAnswered = chosen !== undefined;
                return (
                  <div key={q.id} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-relaxed">
                        {qIdx + 1}. {q.question}
                      </h3>
                      <span className="shrink-0 rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                        {q.module}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, idx) => {
                        const isSelected = chosen === idx;
                        const isCorrect = idx === q.correctIndex;
                        let btnClass = 'border-slate-200 bg-white text-slate-800 hover:border-blue-400';
                        if (isAnswered) {
                          if (isCorrect) {
                            btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                          } else if (isSelected) {
                            btnClass = 'border-rose-400 bg-rose-50 text-rose-900';
                          }
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectQcm(q.id, idx)}
                            className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-right text-sm transition-colors cursor-pointer ${btnClass}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs sm:text-sm text-emerald-950 leading-relaxed">
                        <strong>التعليل:</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                أسئلة QCM المخصصة لمادة <strong>{guide.name_ar}</strong> قيد الإضافة حالياً. يمكنك التدرب فوراً على أسئلة QCM المصححة المتوفرة في بنك التدريب التفاعلي.
              </p>
              <Link
                to="/qcm-entrainement"
                className="shrink-0 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700"
              >
                <Award className="h-4 w-4 shrink-0" />
                <span>تصفح أسئلة QCM</span>
              </Link>
            </div>
          )}
        </section>

        {/* Sister Modules & Discipline Links */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-base sm:text-lg font-bold text-slate-900">
              مواد أخرى في {disciplineConfig.name_ar} — الفصل {guide.semester}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/examens/${disciplineConfig.slug}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-600 hover:underline"
              >
                <span>العودة لبوابة {disciplineConfig.name_ar}</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
              <Link
                to="/calcul-moyenne-lmd"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-800 hover:bg-slate-100"
              >
                <Calculator className="h-4 w-4 text-blue-600 shrink-0" />
                <span>حاسبة المعدل LMD</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {sisterModules.map((mod) => (
              <Link
                key={mod.slug}
                to={`/examens/${mod.disciplineSlug}/${mod.slug}`}
                className="min-h-[52px] p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-blue-400 hover:bg-blue-50/40 transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-bold text-xs sm:text-sm text-slate-900 truncate">{mod.name_ar}</div>
                  <div className="text-[11px] text-slate-500 truncate">{mod.name_fr}</div>
                </div>
                <ArrowLeft className="h-3.5 w-3.5 text-blue-600 shrink-0" />
              </Link>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-7 space-y-3">
          <h2 className="font-heading text-lg font-bold text-slate-900 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-blue-600 shrink-0" />
            <span>أسئلة شائعة حول {guide.name_ar} ({guide.semester})</span>
          </h2>
          <div className="space-y-2.5">
            {subjectFaqs.map((f, i) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 mb-1">{f.question}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <StudentContributionModal
        isOpen={isContributeOpen}
        onClose={() => setIsContributeOpen(false)}
        defaultSubject={`${guide.name_ar} (${guide.semester})`}
        defaultSemester={guide.semester}
      />
    </>
  );
}
