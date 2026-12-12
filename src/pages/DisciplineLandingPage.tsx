import React, { useState, useMemo } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  BookOpen,
  FileText,
  Search,
  CheckCircle2,
  School,
  ArrowLeft,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Download,
  GraduationCap,
  Calculator,
  Award,
} from 'lucide-react';
import { StorageService } from '../services/storageService';
import { DISCIPLINE_CONFIGS, matchDisciplineExam } from '../data/disciplines';
import Breadcrumbs, { BreadcrumbItem } from '../components/Breadcrumbs';
import ExamCard from '../components/ExamCard';
import SEO from '../components/SEO';

const SEMESTER_ORDER = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'] as const;

export default function DisciplineLandingPage() {
  const { pathname } = useLocation();

  const currentKey =
    Object.keys(DISCIPLINE_CONFIGS).find((key) => pathname.includes(key)) || 'droit-arabe';

  const config = DISCIPLINE_CONFIGS[currentKey];

  const [selectedSemester, setSelectedSemester] = useState<string>('all');
  const [selectedCorrType, setSelectedCorrType] = useState<string>('all');
  const [selectedUni, setSelectedUni] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const allExams = useMemo(() => StorageService.getExams(), []);
  const universities = useMemo(() => StorageService.getUniversities(), []);
  const allPrograms = useMemo(() => StorageService.getPrograms(), []);

  const disciplineExams = useMemo(() => {
    return allExams.filter((exam) =>
      matchDisciplineExam(config.slug, exam, exam._program)
    );
  }, [allExams, config.slug]);

  const filteredExams = useMemo(() => {
    return disciplineExams.filter((exam) => {
      if (selectedSemester !== 'all' && exam.semester !== selectedSemester) {
        return false;
      }

      if (selectedUni && exam.university_id !== selectedUni) {
        return false;
      }

      if (selectedCorrType === 'officiel' && exam.correction_type !== 'officiel') return false;
      if (selectedCorrType === 'with_corr' && exam.correction_type === 'sans_corrige') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          exam.title.toLowerCase().includes(q) ||
          exam.description?.toLowerCase().includes(q) ||
          (exam._university?.name_ar || '').includes(searchQuery)
        );
      }

      return true;
    });
  }, [disciplineExams, selectedSemester, selectedCorrType, selectedUni, searchQuery]);

  // Universities with uploaded exams or official programs in this discipline
  const linkedUniversities = useMemo(() => {
    const examCountsByUni = new Map<string, number>();
    for (const ex of disciplineExams) {
      examCountsByUni.set(ex.university_id, (examCountsByUni.get(ex.university_id) || 0) + 1);
    }

    const matchingProgByUni = new Map<string, string>();
    for (const p of allPrograms) {
      const pSlug = p.slug.toLowerCase();
      if (config.programSlugHints.some((hint) => pSlug.includes(hint))) {
        matchingProgByUni.set(p.university_id, p.slug);
      }
    }

    return universities
      .filter((u) => examCountsByUni.has(u.id) || matchingProgByUni.has(u.id))
      .map((u) => ({
        uni: u,
        examCount: examCountsByUni.get(u.id) || 0,
        programSlug: matchingProgByUni.get(u.id) || null,
      }))
      .sort((a, b) => b.examCount - a.examCount);
  }, [disciplineExams, allPrograms, universities, config.programSlugHints]);

  // Visible semester sections (always S1, S2, S3 plus any S4-S6 that have real exams)
  const visibleSemesters = useMemo(() => {
    return SEMESTER_ORDER.filter((sem) => {
      if (sem === 'S1' || sem === 'S2' || sem === 'S3') return true;
      return filteredExams.some((ex) => ex.semester === sem);
    });
  }, [filteredExams]);

  const hasActiveFilter =
    selectedSemester !== 'all' ||
    selectedCorrType !== 'all' ||
    selectedUni !== '' ||
    searchQuery.trim() !== '';

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'الرئيسية', to: '/' },
    { label: 'الامتحانات', to: '/examens' },
    { label: config.name_ar },
  ];

  const canonicalUrl = `https://www.exammaroc.online/examens/${config.slug}`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: config.title,
      description: config.description,
      url: canonicalUrl,
      numberOfItems: disciplineExams.length,
      about: {
        '@type': 'Course',
        name: config.name_ar,
        alternateName: config.name_fr,
      },
    },
  ];

  return (
    <>
      <SEO
        title={config.title}
        description={config.description}
        canonical={canonicalUrl}
        keywords={config.keywords}
        breadcrumbs={breadcrumbs.map((b) => ({
          name: b.label,
          url: b.to ? `https://www.exammaroc.online${b.to}` : canonicalUrl,
        }))}
        faqs={config.faqs}
        jsonLd={jsonLd}
      />

      <div className="container-academic py-6 sm:py-10">
        <Breadcrumbs items={breadcrumbs} />

        {/* Hero Section */}
        <header className="mt-4 rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-5 sm:p-10 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3.5 py-1 text-xs sm:text-sm font-semibold text-blue-300 border border-blue-400/30 mb-3">
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>{config.badge}</span>
            </span>
            <h1 className="font-heading font-extrabold leading-tight">
              {config.h1}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-[1.7] max-w-2xl">
              {config.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-slate-200">
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-xs tabular-nums">
                <FileText className="h-4 w-4 text-blue-400 shrink-0" />
                <span>{disciplineExams.length} نموذج متاح حالياً</span>
              </span>
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>الفصول S1 – S6 نظام LMD</span>
              </span>
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-xs">
                <Download className="h-4 w-4 text-amber-400 shrink-0" />
                <span>صيغة PDF مجانية ومباشرة</span>
              </span>
            </div>
          </div>
        </header>

        {/* Semester Quick Selector */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
          <h2 className="font-heading text-base sm:text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-blue-600 shrink-0" />
            <span>مواد ومجزوءات {config.name_ar} حسب الفصول (S1 - S6)</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {SEMESTER_ORDER.map((sem) => {
              const semCount = disciplineExams.filter((e) => e.semester === sem).length;
              return (
                <button
                  key={sem}
                  onClick={() => setSelectedSemester(selectedSemester === sem ? 'all' : sem)}
                  className={`min-h-[60px] p-3 rounded-xl border text-right transition-all cursor-pointer ${
                    selectedSemester === sem
                      ? 'border-blue-600 bg-blue-50/80 shadow-xs'
                      : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/70 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm sm:text-base text-blue-700">{sem}</span>
                    {semCount > 0 && (
                      <span className="text-xs font-bold text-emerald-700 tabular-nums">
                        {semCount}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-xs text-slate-600 font-medium truncate">
                    {config.modulesBySemester[sem]?.[0] || 'المجزوءات'}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Filters and Search Bar */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="ابحث عن مادة أو أستاذ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-10 pl-3 text-base text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <select
                value={selectedUni}
                onChange={(e) => setSelectedUni(e.target.value)}
                aria-label="اختر الجامعة"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 px-3 text-base text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                <option value="">جميع الجامعات</option>
                {universities.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name_ar}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={selectedCorrType}
                onChange={(e) => setSelectedCorrType(e.target.value)}
                aria-label="نوع التصحيح"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 px-3 text-base text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                <option value="all">كافة النماذج (مصححة وبدون تصحيح)</option>
                <option value="with_corr">نماذج مرفقة بالتصحيح فقط</option>
                <option value="officiel">تصحيح رسمي معتمد فقط</option>
              </select>
            </div>
          </div>
        </section>

        {/* Filtered View OR Structured S1/S2/S3 (+S4) Sections */}
        {hasActiveFilter ? (
          <section className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600 shrink-0" />
                <span>
                  امتحانات {config.name_ar}{' '}
                  {selectedSemester !== 'all' ? `— الفصل ${selectedSemester}` : ''} ({filteredExams.length} نموذج)
                </span>
              </h2>
              <button
                onClick={() => {
                  setSelectedSemester('all');
                  setSelectedCorrType('all');
                  setSelectedUni('');
                  setSearchQuery('');
                }}
                className="inline-flex min-h-[44px] items-center px-3 rounded-xl text-xs sm:text-sm font-semibold text-blue-600 hover:bg-blue-50 cursor-pointer"
              >
                عرض جميع الفصول (S1 - S6)
              </button>
            </div>

            {filteredExams.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {filteredExams.map((exam) => (
                  <ExamCard key={exam.id} exam={exam} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 sm:p-10 text-center">
                <BookOpen className="mx-auto h-12 w-12 text-slate-400" />
                <h3 className="mt-3 font-heading font-bold text-lg text-slate-800">
                  لا توجد نماذج مضافة في هذا التصفية حالياً
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  يمكنك إزالة الفلاتر لعرض جميع النماذج الموثقة المتوفرة في الشعبة أو التدرب عبر بنك QCM.
                </p>
                <button
                  onClick={() => {
                    setSelectedSemester('all');
                    setSelectedCorrType('all');
                    setSelectedUni('');
                    setSearchQuery('');
                  }}
                  className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 cursor-pointer"
                >
                  عرض جميع الفصول
                </button>
              </div>
            )}
          </section>
        ) : (
          <div className="mt-8 space-y-8">
            {visibleSemesters.map((sem) => {
              const semExams = disciplineExams.filter((ex) => ex.semester === sem);
              const modules = config.modulesBySemester[sem] || [];
              return (
                <section
                  key={sem}
                  id={`semester-${sem.toLowerCase()}`}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900">
                        امتحانات {config.name_ar} — الفصل {sem}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        الوحدات الأساسية: {modules.join(' · ')}
                      </p>
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-blue-700 tabular-nums">
                      {semExams.length > 0 ? `${semExams.length} نموذج متوفر` : 'قيد الإضافة'}
                    </span>
                  </div>

                  {semExams.length > 0 ? (
                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                      {semExams.map((exam) => (
                        <ExamCard key={exam.id} exam={exam} />
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <p className="text-sm text-slate-600 leading-relaxed">
                        نماذج PDF للفصل <strong className="text-slate-900">{sem}</strong> في طور الفحص والرفع لضمان روابط مباشرة 100%. يمكنك في هذه الأثناء مراجعة الوحدات عبر بنك QCM وحساب معدلك الفصلي.
                      </p>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Link
                          to="/qcm-entrainement"
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-blue-700"
                        >
                          <Award className="h-4 w-4 shrink-0" />
                          <span>تدريبات QCM</span>
                        </Link>
                        <Link
                          to="/calcul-moyenne-lmd"
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-800 hover:bg-slate-50"
                        >
                          <Calculator className="h-4 w-4 shrink-0" />
                          <span>حاسبة المعدل</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* Cross-linking to Universities offering this Discipline */}
        {linkedUniversities.length > 0 && (
          <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                <School className="h-5 w-5 text-blue-600 shrink-0" />
                <span>الجامعات المغربية التي تدرّس {config.name_ar}</span>
              </h2>
              <Link
                to="/universites"
                className="inline-flex min-h-[44px] items-center text-sm font-bold text-blue-600 hover:underline"
              >
                دليل الجامعات الـ 12
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {linkedUniversities.map(({ uni, examCount, programSlug }) => (
                <Link
                  key={uni.id}
                  to={
                    programSlug
                      ? `/universites/${uni.slug}/${programSlug}`
                      : `/universites/${uni.slug}`
                  }
                  className="min-h-[60px] p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50/50 hover:border-blue-400 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-900 truncate">
                      {uni.name_ar}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                      {uni.city_ar} · {examCount > 0 ? `${examCount} نموذج متوفر` : 'صفحة المسلك والوحدات'}
                    </div>
                  </div>
                  <ArrowLeft className="h-4 w-4 text-blue-600 shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* FAQs */}
        {config.faqs && config.faqs.length > 0 && (
          <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-blue-600" />
              <span>الأسئلة المتكررة حول {config.name_ar}</span>
            </h2>
            <div className="space-y-3">
              {config.faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/50 overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full min-h-[52px] flex items-center justify-between gap-3 p-4 text-right font-bold text-sm sm:text-base text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-sm sm:text-base text-slate-600 leading-[1.7] border-t border-slate-200/40 pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
