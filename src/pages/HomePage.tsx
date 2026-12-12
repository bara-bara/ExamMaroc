import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  School,
  BookOpen,
  ArrowLeft,
  Zap,
  Layers,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  GraduationCap,
  Calculator,
  Award,
  Wallet,
  FileCheck,
  FileText,
  Scale,
  BarChart3,
  Clock
} from 'lucide-react';
import { StorageService, EnrichedExam } from '../services/storageService';
import { University, Subject } from '../data/initialData';
import { matchDisciplineExam } from '../data/disciplines';
import { getSubjectsByDisciplineAndSemester } from '../data/subjectGuides';
import { SUMMARIES_DATA } from '../data/summaries';
import ExamCard from '../components/ExamCard';
import StudentKeywordsHub from '../components/StudentKeywordsHub';
import AdSlot from '../components/AdSlot';
import SEO from '../components/SEO';

const POPULAR_SEARCHES = [
  'نماذج امتحانات شعبة القانون S1',
  'الالتزامات والعقود S2',
  'القانون الجنائي العام S2',
  'Microéconomie 1 S1',
  'Comptabilité Générale 1 S1',
  'امتحانات جامعة ابن زهر',
  'Reading Comprehension S1',
  'Grammar 1 S1',
  'المدخل لدراسة العلوم القانونية S1',
  'استدعاء الامتحانات Apogee',
  'كلية الحقوق أكدال الرباط',
  'حاسبة المعدل LMD'
];

const SEMESTERS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];

const DISCIPLINE_OPTIONS = [
  { value: 'droit-arabe', label: 'القانون باللغة العربية (FSJES)' },
  { value: 'economie-gestion', label: 'الاقتصاد والتدبير (Éco & Gestion)' },
  { value: 'etudes-anglaises', label: 'الدراسات الإنجليزية (English Studies)' },
  { value: 'sciences-technologies', label: 'العلوم والتقنيات (SMIA · SMP · SMC)' },
  { value: 'etudes-islamiques', label: 'الدراسات الإسلامية (FLSH)' },
];

const PRIORITY_LINKS = [
  { to: '/examens/droit-arabe', title: 'امتحانات شعبة القانون بالعربية (S1 - S6)' },
  { to: '/examens/droit-arabe/madkhal-dirasat-al-qanun-s1', title: 'امتحانات المدخل لدراسة القانون S1' },
  { to: '/examens/droit-arabe/iltizamat-wa-ouqoud-s2', title: 'امتحانات الالتزامات والعقود S2' },
  { to: '/examens/economie-gestion', title: 'امتحانات الاقتصاد والتدبير (S1 - S3)' },
  { to: '/examens/economie-gestion/microeconomie-1-s1', title: 'امتحانات وملخص Microéconomie 1 S1' },
  { to: '/examens/economie-gestion/comptabilite-generale-1-s1', title: 'امتحانات وملخص Comptabilité Générale 1 S1' },
  { to: '/examens/etudes-anglaises', title: 'امتحانات الدراسات الإنجليزية S1 - S3' },
  { to: '/universites/ibn-zohr', title: 'امتحانات جامعة ابن زهر أكادير وأيت ملول' },
  { to: '/calcul-moyenne-lmd', title: 'حاسبة المعدل والمعاوضة الجامعية LMD' },
  { to: '/qcm-entrainement', title: 'بنك تدريبات QCM المصححة للطلبة' },
];

const FAQS = [
  {
    question: 'كيف يمكنني تحميل نماذج امتحانات الجامعات المغربية بصيغة PDF؟',
    answer: 'يمكنك اختيار جامعتك أو شعبتك أو البحث السريع عبر الأداة العلوية باسم المادة والفصل الدراسي. يتوفر كل نموذج منشور على رابط معاينة وتحميل PDF مباشر ومجاني دون تسجيل.',
  },
  {
    question: 'ما الفرق بين التصحيح الرسمي الموثق والحل المقترح في الموقع؟',
    answer: 'يميّز الموقع بوضوح في كل بطاقة امتحان بين: (1) تصحيح رسمي موثق صادر عن أستاذ المادة أو الكلية، (2) حل مقترح وعناصر إجابة للمساعدة على المراجعة، (3) موضوع الامتحان فقط عند عدم توفر الحل.',
  },
  {
    question: 'ما هي المواد المتوفرة لطلبة القانون S1–S3 والاقتصاد والتدبير S1–S3؟',
    answer: 'تضم بوابات القانون والاقتصاد صفحات مخصصة لجميع المواد الأساسية للفصول S1 وS2 وS3، وتشمل النماذج المتوفرة مع توضيح صريح للمواد التي لا تزال نماذجها قيد الإضافة إلى جانب الملخصات وتدريبات QCM.',
  },
  {
    question: 'ما هي الجامعات المغربية الـ 12 المشمولة في الدليل؟',
    answer: 'يغطي الدليل الجامعات المغربية العمومية الـ 12: ابن زهر، محمد الخامس، الحسن الثاني، القاضي عياض، سيدي محمد بن عبد الله، مولاي إسماعيل، محمد الأول، عبد المالك السعدي، ابن طفيل، شعيب الدكالي، السلطان مولاي سليمان، والحسن الأول.',
  },
  {
    question: 'كيف يمكنني اقتراح نموذج امتحان أو الإبلاغ عن رابط معطل؟',
    answer: 'تتوفر كل صفحة امتحان على زر للإبلاغ عن رابط معطل، كما يمكن للطلبة المساهمة بإرسال نماذج جديدة عبر صفحة التواصل أو نافذة المساهمة المباشرة.',
  },
];

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterUni, setFilterUni] = useState('');
  const [filterDiscipline, setFilterDiscipline] = useState('');
  const [filterSemester, setFilterSemester] = useState('');

  const [universities, setUniversities] = useState<University[]>([]);
  const [droitExams, setDroitExams] = useState<EnrichedExam[]>([]);
  const [droitCount, setDroitCount] = useState<number>(17);
  const [englishExams, setEnglishExams] = useState<EnrichedExam[]>([]);
  const [englishCount, setEnglishCount] = useState<number>(14);
  const [archiveSample, setArchiveSample] = useState<EnrichedExam[]>([]);
  const [ibnZohrCount, setIbnZohrCount] = useState<number>(13);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [stats, setStats] = useState({
    universities: 12,
    faculties: 35,
    exams: 55,
    correctedExams: 46,
    downloads: 0,
  });
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const navigate = useNavigate();

  const droitS1 = getSubjectsByDisciplineAndSemester('droit-arabe', 'S1');
  const droitS2 = getSubjectsByDisciplineAndSemester('droit-arabe', 'S2');
  const droitS3 = getSubjectsByDisciplineAndSemester('droit-arabe', 'S3');

  const ecoS1 = getSubjectsByDisciplineAndSemester('economie-gestion', 'S1');
  const ecoS2 = getSubjectsByDisciplineAndSemester('economie-gestion', 'S2');
  const ecoS3 = getSubjectsByDisciplineAndSemester('economie-gestion', 'S3');

  const ecoSummaries = SUMMARIES_DATA.filter((s) => s.field === 'eco');

  useEffect(() => {
    setUniversities(StorageService.getUniversities());
    const allLoadedExams = StorageService.getExams();

    // 1. Droit Arabe slice (up to 6)
    const allDroit = allLoadedExams.filter((e) =>
      matchDisciplineExam('droit-arabe', e, e._program)
    );
    setDroitCount(allDroit.length);
    const chosenDroit = allDroit.slice(0, 6);
    setDroitExams(chosenDroit);

    const usedIds = new Set<string>(chosenDroit.map((e) => e.id));

    // 2. English Studies slice (deduplicated from Droit)
    const allEng = allLoadedExams.filter((e) =>
      matchDisciplineExam('etudes-anglaises', e, e._program)
    );
    setEnglishCount(allEng.length);
    const chosenEng = allEng.filter((e) => !usedIds.has(e.id)).slice(0, 6);
    setEnglishExams(chosenEng);
    chosenEng.forEach((e) => usedIds.add(e.id));

    // 3. Remaining unique archive sample (strictly NO duplicates across HomePage)
    const remaining = allLoadedExams.filter((e) => !usedIds.has(e.id));
    setArchiveSample(remaining.slice(0, 6));

    const uizUni = StorageService.getUniversityBySlug('ibn-zohr');
    if (uizUni) {
      setIbnZohrCount(StorageService.getExams({ university_id: uizUni.id }).length);
    }

    setSubjects(StorageService.getSubjects().slice(0, 16));
    setStats(StorageService.getStats());
  }, []);

  const handleMultiFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qTrim = searchQuery.trim();
    const params = new URLSearchParams();
    if (filterUni) params.set('uni', filterUni);
    if (filterSemester) params.set('semester', filterSemester);
    if (qTrim) params.set('q', qTrim);

    if (filterDiscipline) {
      const qs = params.toString();
      navigate(`/examens/${filterDiscipline}${qs ? `?${qs}` : ''}`);
      return;
    }

    if (filterUni && !filterSemester && !qTrim) {
      navigate(`/examens/${filterUni}`);
      return;
    }

    const qs = params.toString();
    navigate(qs ? `/examens?${qs}` : '/examens');
  };

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  return (
    <>
      <SEO
        title="نماذج امتحانات الجامعات المغربية المصححة PDF (S1 - S6) | ExamMaroc"
        description="نماذج امتحانات الجامعات المغربية بصيغة PDF مجاناً من S1 إلى S6 مع ملخصات المواد، تدريبات QCM وحاسبة المعدل LMD حسب الكليات والفصول."
        canonical="https://www.exammaroc.online/"
        keywords={[
          'امتحانات جامعية المغرب',
          'نماذج امتحانات شعبة القانون s1 مع التصحيح',
          'نماذج امتحانات الجامعات المغربية',
          'امتحانات القانون باللغة العربية S1 S2 S3',
          'امتحانات الاقتصاد والتدبير S1 S2 S3',
          'امتحانات الدراسات الإنجليزية S1',
          'امتحانات جامعة ابن زهر أكادير',
          'حاسبة المعدل الجامعي LMD',
          'QCM القانون والاقتصاد المغرب',
        ]}
        faqs={FAQS}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'ExamMaroc',
          url: 'https://www.exammaroc.online',
          potentialAction: {
            '@type': 'SearchAction',
            target: 'https://www.exammaroc.online/search?q={search_term_string}',
            'query-input': 'required name=search_term_string',
          },
        }}
      />

      {/* Hero Section with Fast Mobile Multi-Filter */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-blue-50/70 via-slate-50/40 to-white">
        <div className="container-academic py-7 sm:py-10 lg:py-14 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100/90 text-blue-800 font-bold mb-3 px-4 py-1.5 shadow-2xs text-xs sm:text-sm">
            <GraduationCap className="h-4 w-4 shrink-0" />
            <span>منصة مراجعة لطلبة الجامعات المغربية · LMD</span>
          </div>

          <h1 className="font-heading font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto">
            نماذج امتحانات الجامعات المغربية بصيغة PDF (S1 - S6)
          </h1>

          <p className="mt-3 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-[1.7]">
            أرشيف منظم يضم <strong className="tabular-nums text-slate-900">{stats.exams}</strong> نموذج امتحان مفحوص لعدد من الكليات المغربية، إلى جانب ملخصات الدروس وتدريبات QCM وحاسبة المعدل الجامعي مجاناً.
          </p>

          {/* Fast Top Search + University / Discipline / Semester Multi-Filter */}
          <form
            onSubmit={handleMultiFilterSubmit}
            className="mt-6 sm:mt-8 mx-auto max-w-4xl rounded-2xl border border-slate-300 bg-white p-3 sm:p-4 shadow-sm text-right space-y-3"
          >
            <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
              <div className="relative flex-1 min-w-0">
                <Search className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  type="search"
                  placeholder="ابحث باسم المادة أو الكلية (مثال: الالتزامات والعقود، Microéconomie، ابن زهر...)"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-11 pl-3 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white placeholder:text-slate-400"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-blue-600 px-6 py-2.5 text-sm sm:text-base font-bold text-white hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <Search className="h-4 w-4 shrink-0" />
                <span>ابحث وتصفح</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={filterDiscipline}
                onChange={(e) => setFilterDiscipline(e.target.value)}
                aria-label="اختر الشعبة"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm sm:text-base text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
              >
                <option value="">كل الشعب والتخصصات</option>
                {DISCIPLINE_OPTIONS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>

              <select
                value={filterSemester}
                onChange={(e) => setFilterSemester(e.target.value)}
                aria-label="اختر الفصل الدراسي"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm sm:text-base text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
              >
                <option value="">كل الفصول (S1 - S6)</option>
                {SEMESTERS.map((s) => (
                  <option key={s} value={s}>
                    الفصل {s}
                  </option>
                ))}
              </select>

              <select
                value={filterUni}
                onChange={(e) => setFilterUni(e.target.value)}
                aria-label="اختر الجامعة"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm sm:text-base text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
              >
                <option value="">كل الجامعات (12 جامعة)</option>
                {universities.map((u) => (
                  <option key={u.id} value={u.slug}>
                    {u.name_ar}
                  </option>
                ))}
              </select>
            </div>
          </form>

          {/* Popular searches tags - 6 crisp tags on mobile, 12 on tablet/desktop */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs sm:text-sm text-slate-500 font-bold">بحث سريع:</span>
            {POPULAR_SEARCHES.map((query, idx) => (
              <button
                key={query}
                type="button"
                onClick={() => navigate(`/search?q=${encodeURIComponent(query)}`)}
                className={`${idx >= 6 ? 'hidden sm:inline-flex' : 'inline-flex'} items-center min-h-[44px] rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors cursor-pointer text-xs sm:text-sm font-semibold px-3 py-1.5`}
              >
                {query}
              </button>
            ))}
          </div>

          {/* Factual Dataset Stats Bar (no fabricated numbers) */}
          <div className="mt-7 pt-6 border-t border-slate-200/80 max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-center">
            <div className="p-3 bg-white/80 rounded-2xl border border-slate-200/70 md:bg-transparent md:border-0 shadow-2xs md:shadow-none">
              <span className="block font-heading text-2xl sm:text-3xl font-black text-blue-600 tabular-nums">
                {stats.universities}
              </span>
              <span className="text-xs sm:text-sm text-slate-600 font-semibold">جامعة مغربية في الدليل</span>
            </div>
            <div className="p-3 bg-white/80 rounded-2xl border border-slate-200/70 md:bg-transparent md:border-0 shadow-2xs md:shadow-none">
              <span className="block font-heading text-2xl sm:text-3xl font-black text-purple-600 tabular-nums">
                {stats.faculties}
              </span>
              <span className="text-xs sm:text-sm text-slate-600 font-semibold">كلية ومؤسسة مسجلة</span>
            </div>
            <div className="p-3 bg-white/80 rounded-2xl border border-slate-200/70 md:bg-transparent md:border-0 shadow-2xs md:shadow-none">
              <span className="block font-heading text-2xl sm:text-3xl font-black text-slate-900 tabular-nums">
                {stats.exams}
              </span>
              <span className="text-xs sm:text-sm text-slate-600 font-semibold">نموذج امتحان مفحوص</span>
            </div>
            <div className="p-3 bg-white/80 rounded-2xl border border-slate-200/70 md:bg-transparent md:border-0 shadow-2xs md:shadow-none">
              <span className="block font-heading text-2xl sm:text-3xl font-black text-emerald-600 tabular-nums">
                {stats.correctedExams}
              </span>
              <span className="text-xs sm:text-sm text-slate-600 font-semibold">نموذج مرفق بحل مقترح</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Ordered by Real Moroccan Student Demand */}
      <div className="container-academic py-8 sm:py-12 space-y-10 sm:space-y-14">
        {/* 1) DEMAND PRIORITY #1: شعبة القانون باللغة العربية (S1 - S3) */}
        <section className="rounded-2xl sm:rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 via-white to-blue-50/40 p-5 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-3 py-1 text-xs sm:text-sm mb-2">
                <Scale className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>الطلبة الأعلى بحثاً · شعبة القانون باللغة العربية (FSJES)</span>
              </span>
              <h2 className="font-heading font-black text-slate-900">
                نماذج امتحانات شعبة القانون S1 وS2 وS3 مع التصحيح PDF
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-3xl leading-relaxed">
                بوابة مخصصة لطلبة القانون الخاص والعام تضم <strong className="tabular-nums text-slate-900">{droitCount}</strong> نموذج امتحان متوفر حالياً، إلى جانب صفحات المواد الأساسية للفصول S1 وS2 وS3 مع الملخصات وتدريبات QCM.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                to="/examens/droit-arabe"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition-colors"
              >
                <span>دخول بوابة شعبة القانون</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
              <Link
                to="/resumes-cours"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 transition-colors"
              >
                <span>ملخصات القانون PDF</span>
              </Link>
            </div>
          </div>

          {/* S1 - S3 Core Modules Grid for Droit Arabe */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { sem: 'S1', list: droitS1, badge: 'الفصل الأول S1 (ملخصات + QCM)' },
              { sem: 'S2', list: droitS2, badge: 'الفصل الثاني S2 (نماذج + ملخصات)' },
              { sem: 'S3', list: droitS3, badge: 'الفصل الثالث S3 (نماذج قيد الإضافة)' },
            ].map((group) => (
              <div key={group.sem} className="rounded-2xl border border-emerald-200/80 bg-white p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <span className="font-heading font-extrabold text-sm text-emerald-800">{group.badge}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.list.map((mod) => (
                    <Link
                      key={mod.slug}
                      to={`/examens/droit-arabe/${mod.slug}`}
                      className="inline-flex items-center min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-800 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                    >
                      {mod.name_ar}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {droitExams.length > 0 && (
            <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {droitExams.map((exam) => (
                <ExamCard key={exam.id} exam={exam} />
              ))}
            </div>
          )}
        </section>

        {/* 2) DEMAND PRIORITY #2: شعبة الاقتصاد والتدبير (S1 - S3) */}
        <section className="rounded-2xl sm:rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50/60 via-white to-slate-50 p-5 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-100 text-blue-800 border border-blue-300 font-bold px-3 py-1 text-xs sm:text-sm mb-2">
                <BarChart3 className="h-4 w-4 text-blue-700 shrink-0" />
                <span>الطلبة الأعلى بحثاً · الاقتصاد والتدبير (Économie & Gestion S1 - S3)</span>
              </span>
              <h2 className="font-heading font-black text-slate-900">
                شعبة الاقتصاد والتدبير S1 وS2 وS3: المواد، الملخصات، وتدريبات QCM
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-3xl leading-relaxed">
                بوابة منظمة تضم المواد الأساسية للاقتصاد والتدبير مع ملخصات شاملة لمواد S1 وS2 وتدريبات QCM، مع الإشارة الصريحة أن نماذج الامتحانات المصورة بصيغة PDF لا تزال قيد الإضافة والمراجعة.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                to="/examens/economie-gestion"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-bold text-white transition-colors"
              >
                <span>بوابة الاقتصاد والتدبير</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
              <Link
                to="/contact?subject=%D9%86%D9%85%D8%A7%D8%B0%D8%AC%20%D8%A7%D9%84%D8%A7%D9%82%D8%AA%D8%B5%D8%A7%D8%AF%20%D9%88%D8%A7%D9%84%D8%AA%D8%AF%D8%A8%D9%8A%D8%B1"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 transition-colors"
              >
                <span>اطلب مادة أو أرسل نموذجاً</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { sem: 'S1', list: ecoS1, label: 'الفصل الأول S1' },
              { sem: 'S2', list: ecoS2, label: 'الفصل الثاني S2' },
              { sem: 'S3', list: ecoS3, label: 'الفصل الثالث S3' },
            ].map((group) => (
              <div key={group.sem} className="rounded-2xl border border-blue-200/80 bg-white p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <span className="font-heading font-extrabold text-sm text-blue-800">{group.label}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg">
                    <Clock className="h-3 w-3 shrink-0" />
                    النماذج قيد الإضافة
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.list.map((mod) => (
                    <Link
                      key={mod.slug}
                      to={`/examens/economie-gestion/${mod.slug}`}
                      className="inline-flex items-center min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-800 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-800 transition-colors"
                    >
                      {mod.name_fr}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Available Real Summaries & QCM in Economy */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {ecoSummaries.map((sum) => (
              <Link
                key={sum.id}
                to="/resumes-cours"
                className="rounded-xl border border-blue-100 bg-white p-4 hover:border-blue-400 transition-colors flex flex-col justify-between gap-2"
              >
                <div>
                  <span className="text-xs font-bold text-blue-700">ملخص متوفر · {sum.semester}</span>
                  <h3 className="font-heading font-bold text-sm sm:text-base text-slate-900 mt-0.5">
                    {sum.title}
                  </h3>
                </div>
                <span className="text-xs font-semibold text-blue-600 inline-flex items-center gap-1">
                  <span>قراءة الملخص ({sum.pages} صفحات)</span>
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 3) DEMAND PRIORITY #3: شعبة الدراسات الإنجليزية (English Studies S1 - S3) */}
        {englishExams.length > 0 && (
          <section className="rounded-2xl sm:rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50/50 via-white to-slate-50 p-5 sm:p-8 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-100 text-indigo-800 border border-indigo-300 font-bold px-3 py-1 text-xs sm:text-sm">
                    <BookOpen className="h-4 w-4 text-indigo-600 shrink-0" />
                    شعبة الدراسات الإنجليزية · English Studies S1 – S3
                  </span>
                  <span className="inline-flex items-center rounded-lg bg-emerald-100 text-emerald-800 px-2.5 py-1 text-xs sm:text-sm font-bold tabular-nums">
                    {englishCount} نموذج متوفر
                  </span>
                </div>
                <h2 className="font-heading font-black text-slate-900">
                  امتحانات شعبة الدراسات الإنجليزية (English Studies)
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
                  نماذج حقيقية من كليات الآداب والعلوم الإنسانية لمواد: Reading Comprehension, Grammar 1, Paragraph Writing, Spoken English, Study Skills.
                </p>
              </div>

              <Link
                to="/examens/etudes-anglaises"
                className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] text-sm font-bold text-indigo-700 hover:text-indigo-800 bg-white border border-indigo-200 px-4 py-2 rounded-xl"
              >
                <span>دخول بوابة الدراسات الإنجليزية</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-6 text-xs sm:text-sm">
              <span className="text-slate-600 font-bold ml-1">مواد الفصل الأول:</span>
              {[
                'Reading Comprehension and Précis 1',
                'Grammar 1',
                'Paragraph Writing',
                'Guided Reading',
                'Spoken English',
                'Study Skills'
              ].map((subTitle) => (
                <Link
                  key={subTitle}
                  to={`/search?q=${encodeURIComponent(subTitle)}`}
                  className="inline-flex items-center min-h-[44px] rounded-xl bg-white border border-indigo-200/80 px-3 py-1.5 text-indigo-800 font-semibold hover:bg-indigo-600 hover:text-white transition-colors shadow-2xs"
                >
                  {subTitle}
                </Link>
              ))}
            </div>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {englishExams.map((exam) => (
                <ExamCard key={exam.id} exam={exam} />
              ))}
            </div>
          </section>
        )}

        {/* 4) DEMAND PRIORITY #4: أدوات الطالب الجامعي بالمغرب */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-heading font-bold text-slate-900">
                أدوات وخدمات الطالب الجامعي بالمغرب
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-0.5">
                أدوات مجانية يبحث عنها الطلبة طوال الموسم الدراسي: حساب المعدل، تدريبات QCM، المنحة، والاستدعاء.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/calcul-moyenne-lmd"
              className="card-academic p-5 flex flex-col justify-between gap-4 hover:border-blue-400 transition-all group"
            >
              <div className="space-y-2.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Calculator className="h-5 w-5" />
                </span>
                <h3 className="font-heading text-base font-bold text-slate-900 group-hover:text-blue-700">
                  حاسبة المعدل والمعاوضة LMD
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  احسب معدل الفصل S1–S6، تحقق من الاستيفاء والمعاوضة، واعرف النقطة المطلوبة في الاستدراكية.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600">
                <span>افتح الحاسبة الآن</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </span>
            </Link>

            <Link
              to="/qcm-entrainement"
              className="card-academic p-5 flex flex-col justify-between gap-4 hover:border-emerald-400 transition-all group"
            >
              <div className="space-y-2.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <Award className="h-5 w-5" />
                </span>
                <h3 className="font-heading text-base font-bold text-slate-900 group-hover:text-emerald-700">
                  بنك تدريبات QCM التفاعلي
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  أسئلة QCM مصححة مع التعليل في القانون، الاقتصاد، الإنجليزية، ومباريات المحاماة والتعليم.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                <span>ابدأ التدريب المجاني</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </span>
            </Link>

            <Link
              to="/guide-etudiant-maroc"
              className="card-academic p-5 flex flex-col justify-between gap-4 hover:border-amber-400 transition-all group"
            >
              <div className="space-y-2.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                  <Wallet className="h-5 w-5" />
                </span>
                <h3 className="font-heading text-base font-bold text-slate-900 group-hover:text-amber-700">
                  دليل منحتي والسكن و AMO
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  مواعيد صرف أشطر المنحة، حاسبة تجديد المنحة، السكن الجامعي ONOUSC، ومصطلحات الكلية.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-700">
                <span>تصفح الدليل والمحاكي</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </span>
            </Link>

            <Link
              to="/guide-convocation-examens"
              className="card-academic p-5 flex flex-col justify-between gap-4 hover:border-indigo-400 transition-all group"
            >
              <div className="space-y-2.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <FileCheck className="h-5 w-5" />
                </span>
                <h3 className="font-heading text-base font-bold text-slate-900 group-hover:text-indigo-700">
                  دليل استدعاء Apogee والامتحانات
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  طريقة سحب الاستدعاء الفردي عبر ENT، بوابات الكليات الـ 12، والوثائق اللازمة للمدرجات.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-700">
                <span>استخراج الاستدعاء</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </span>
            </Link>
          </div>
        </section>

        {/* Ad Slot */}
        <AdSlot />

        {/* 5) Non-overlapping Archive Sample (merged Corrected + Latest with zero duplicate cards) */}
        {archiveSample.length > 0 && (
          <section>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
                    <FileText className="h-4 w-4" />
                  </span>
                  <h2 className="font-heading font-bold text-slate-900">
                    نماذج أخرى من الأرشيف (مصححة ومضافة حديثاً)
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-slate-500 mt-1">
                  اختيارات إضافية من تخصصات متعددة دون تكرار للبطاقات المعروضة أعلاه.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/examens-corriges"
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-emerald-700 hover:underline"
                >
                  <span>قسم الامتحانات المصححة</span>
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                </Link>
                <Link
                  to="/latest-exams"
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-blue-600 hover:underline"
                >
                  <span>كل النماذج الحديثة</span>
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {archiveSample.map((exam) => (
                <ExamCard key={exam.id} exam={exam} />
              ))}
            </div>
          </section>
        )}

        {/* Top 10 Priority Internal Links Block */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="font-heading text-lg font-bold text-slate-900 mb-3">
            أهم 10 صفحات يبحث عنها الطلبة
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {PRIORITY_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="min-h-[48px] p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50/60 hover:border-blue-300 transition-colors flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-slate-800"
              >
                <span className="leading-snug">{item.title}</span>
                <ArrowLeft className="h-3.5 w-3.5 text-blue-600 shrink-0" />
              </Link>
            ))}
          </div>
        </section>

        {/* Featured High-Authority Hub: Université Ibn Zohr Agadir (UIZ) */}
        <section className="rounded-2xl sm:rounded-3xl border-2 border-blue-500/30 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-5 sm:p-8 shadow-md relative overflow-hidden">
          <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
          <div className="relative z-10 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                  <span className="chip bg-blue-500/20 text-blue-200 border border-blue-400/30 font-bold text-xs sm:text-sm">
                    جامعة ابن زهر · UIZ Agadir
                  </span>
                  <span className="chip bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 font-bold text-xs sm:text-sm tabular-nums">
                    {ibnZohrCount} نموذج متوفر حالياً
                  </span>
                  <span className="chip bg-amber-500/20 text-amber-200 border border-amber-400/30 font-bold text-xs sm:text-sm">
                    دليل استدعاء Apogee 2026
                  </span>
                </div>
                <h2 className="font-heading font-black text-white">
                  امتحانات جامعة ابن زهر بأكادير والكليات التابعة لها (FSJES · FLSH · FSA)
                </h2>
                <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-3xl leading-relaxed">
                  أرشيف نماذج امتحانات كلية العلوم القانونية والاقتصادية بأكادير وأيت ملول، كلية الآداب، وكلية العلوم مع عناصر الإجابة، تواريخ الدورة العادية والاستدراكية، ودليل طبع الاستدعاء عبر أبوجي.
                </p>
              </div>

              <Link
                to="/universites/ibn-zohr"
                className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-3 text-sm sm:text-base font-bold text-white transition-all shadow-md"
              >
                <span>دخول قسم امتحانات ابن زهر</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
            </div>

            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              <span className="text-slate-400 font-bold">أقسام ابن زهر السريعة:</span>
              <Link
                to="/universites/ibn-zohr"
                className="inline-flex items-center min-h-[44px] rounded-xl px-3 py-1.5 bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10 font-semibold"
              >
                كلية القانون بالعربية (S1-S6)
              </Link>
              <Link
                to="/universites/ibn-zohr"
                className="inline-flex items-center min-h-[44px] rounded-xl px-3 py-1.5 bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10 font-semibold"
              >
                كلية الاقتصاد والتدبير (FSJES)
              </Link>
              <Link
                to="/universites/ibn-zohr"
                className="inline-flex items-center min-h-[44px] rounded-xl px-3 py-1.5 bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10 font-semibold"
              >
                كلية العلوم بأكادير (FSA)
              </Link>
              <Link
                to="/universites/ibn-zohr"
                className="inline-flex items-center min-h-[44px] rounded-xl px-3 py-1.5 bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10 font-semibold"
              >
                كلية الآداب والدراسات الإنجليزية
              </Link>
              <Link
                to="/universites/ibn-zohr#convocation-guide"
                className="inline-flex items-center min-h-[44px] rounded-xl px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 font-semibold"
              >
                دليل استدعاء الامتحانات Apogee
              </Link>
            </div>
          </div>
        </section>

        {/* Fast Browse by Semester (S1 - S6) */}
        <section>
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-heading font-bold text-slate-900">
              تصفح سريع حسب الفصل الدراسي (S1 - S6)
            </h2>
            <Link
              to="/examens"
              className="inline-flex items-center min-h-[44px] text-sm font-semibold text-blue-600 hover:underline shrink-0"
            >
              تصفح الأرشيف الكامل
            </Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {SEMESTERS.map((sem) => (
              <Link
                key={sem}
                to={`/examens?semester=${sem}`}
                className="card-academic min-h-[64px] py-3 px-2 flex flex-col items-center justify-center text-center hover:border-blue-500 hover:bg-blue-50/40 transition-all group shadow-2xs active:scale-95"
              >
                <span className="font-heading text-lg sm:text-2xl font-black text-blue-600 group-hover:scale-105 inline-block transition-transform">
                  {sem}
                </span>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  الفصل {sem.replace('S', '')}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Discipline Direct Pillar Hubs */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-heading text-lg font-bold text-slate-900">
              بوابات التخصصات والشعب الجامعية (S1 - S6)
            </h2>
            <Link
              to="/resumes-cours"
              className="inline-flex items-center min-h-[44px] text-sm font-bold text-blue-600 hover:underline"
            >
              ملخصات الدروس PDF
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              { to: '/examens/droit-arabe', label: 'القانون بالعربية', sub: 'FSJES · S1-S6' },
              { to: '/examens/economie-gestion', label: 'الاقتصاد والتدبير', sub: 'Éco & Gestion' },
              { to: '/examens/sciences-technologies', label: 'العلوم والتقنيات', sub: 'SMIA · SMP · SMC' },
              { to: '/examens/etudes-anglaises', label: 'الدراسات الإنجليزية', sub: 'English Studies' },
              { to: '/examens/etudes-islamiques', label: 'الدراسات الإسلامية', sub: 'FLSH · S1-S6' },
            ].map((disc) => (
              <Link
                key={disc.to}
                to={disc.to}
                className="min-h-[60px] p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50/50 hover:border-blue-400 transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-heading text-sm font-bold text-slate-900 truncate">{disc.label}</div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">{disc.sub}</div>
                </div>
                <ArrowLeft className="h-4 w-4 text-blue-600 shrink-0" />
              </Link>
            ))}
          </div>
        </section>

        {/* Browse by the 12 Universities */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-heading font-bold text-slate-900">
                تصفح حسب الجامعة المغربية (12 جامعة)
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-1">
                اختر جامعتك للوصول إلى كلياتها وشعبها والنماذج المتوفرة.
              </p>
            </div>
            <Link
              to="/universites"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline shrink-0"
            >
              <span>الدليل الكامل</span>
              <ArrowLeft className="h-4 w-4 shrink-0" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {universities.map((uni) => (
              <Link
                key={uni.id}
                to={`/universites/${uni.slug}`}
                className="card-academic p-4 sm:p-5 flex items-center gap-3.5 hover:border-blue-400 group transition-all min-h-[72px]"
              >
                <span className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-blue-50 text-blue-600 group-hover:scale-105 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-xs">
                  <School className="h-5 w-5 sm:h-6 sm:w-6" />
                </span>
                <div className="space-y-0.5 min-w-0 flex-1">
                  <h3 className="font-heading font-bold text-slate-900 group-hover:text-blue-600 transition-colors text-base truncate">
                    {uni.name_ar}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium truncate">
                    {uni.name_fr}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-400 truncate">
                    {uni.city_ar}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Moroccan Student Keywords & Fast Directory Hub */}
        <StudentKeywordsHub />

        {/* Most Searched Subjects */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="font-heading font-bold text-slate-900">
              أكثر الوحدات والمواد بحثاً
            </h2>
            <Link
              to="/subjects"
              className="inline-flex items-center min-h-[44px] text-sm font-semibold text-blue-600 hover:underline shrink-0"
            >
              جميع المواد ({subjects.length})
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {subjects.map((sub) => (
              <Link
                key={sub.id}
                to={`/search?q=${encodeURIComponent(sub.name_ar)}`}
                className="card-academic min-h-[44px] px-4 py-2 flex items-center gap-2 hover:border-blue-300 hover:bg-blue-50/30 transition-all max-w-full"
              >
                <BookOpen className="h-4 w-4 text-blue-600 shrink-0" />
                <span className="font-semibold text-sm text-slate-800">
                  {sub.name_ar}
                </span>
                <span className="text-xs sm:text-sm text-slate-500 font-mono truncate">
                  · {sub.name_fr}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Why ExamMaroc? */}
        <section className="rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 lg:p-12 shadow-sm">
          <h2 className="font-heading font-bold text-slate-900 text-center">
            مميزات منصة ExamMaroc للطلبة الجامعيين
          </h2>
          <p className="text-center text-sm sm:text-base text-slate-500 mt-2 max-w-xl mx-auto leading-relaxed">
            صُممت المنصة لتنظيم النماذج المتوفرة وأدوات المراجعة الأكاديمية بوضوح وشفافية.
          </p>

          <div className="mt-8 sm:mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Zap,
                title: 'روابط مباشرة بدون قيود',
                desc: 'معاينة وتحميل مباشر لملفات PDF المتوفرة مجاناً دون تسجيل أو اشتراكات.',
              },
              {
                icon: Layers,
                title: 'هيكلة دقيقة للفصول',
                desc: 'تصنيف أكاديمي منظم: الجامعة ← الكلية ← الشعبة ← الفصل S1-S6 ← المادة.',
              },
              {
                icon: CheckCircle2,
                title: 'وضوح في حالة التصحيح',
                desc: 'تمييز صريح بين التصحيح الموثق، الحل المقترح وعناصر الإجابة، وموضوع الامتحان فقط.',
              },
              {
                icon: ShieldCheck,
                title: 'فحص ومراجعة الروابط',
                desc: 'مراجعة دورية لروابط الملفات مع خاصية الإبلاغ عن أي رابط معطل أو إضافة نماذج جديدة.',
              },
            ].map((feature) => (
              <div key={feature.title} className="text-center space-y-3">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shadow-sm">
                  <feature.icon className="h-7 w-7" />
                </span>
                <h3 className="font-heading font-bold text-slate-900">
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Accordion Section */}
        <section className="rounded-3xl border border-slate-200 bg-slate-50/60 p-6 sm:p-10">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <h2 className="font-heading font-bold text-slate-900">
                الأسئلة الشائعة حول امتحانات الجامعات المغربية
              </h2>
              <p className="text-sm sm:text-base text-slate-500">
                إجابات واضحة على أكثر التساؤلات تداولاً بين طلبة الكليات والتعليم العالي بالمغرب.
              </p>
            </div>

            <div className="space-y-3">
              {FAQS.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs transition-all"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    aria-expanded={openFaq === idx}
                    className="w-full min-h-[52px] p-4 sm:p-5 flex items-center justify-between gap-4 text-right cursor-pointer"
                  >
                    <span className="font-heading font-bold text-base text-slate-900 leading-snug">
                      {faq.question}
                    </span>
                    <span className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg bg-slate-100 text-slate-600 shrink-0">
                      {openFaq === idx ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  </button>
                  {openFaq === idx && (
                    <div className="px-5 pb-5 pt-2 text-sm sm:text-base text-slate-600 leading-[1.7] border-t border-slate-100">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
