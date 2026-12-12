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
  Sparkles,
  Calculator,
  Award,
  Wallet,
  FileCheck
} from 'lucide-react';
import { StorageService, EnrichedExam } from '../services/storageService';
import { University, Subject } from '../data/initialData';
import { matchDisciplineExam } from '../data/disciplines';
import ExamCard from '../components/ExamCard';
import StudentKeywordsHub from '../components/StudentKeywordsHub';
import AdSlot from '../components/AdSlot';
import SEO from '../components/SEO';

const POPULAR_SEARCHES = [
  'بديل Studocu المغربي',
  'امتحانات جامعة ابن زهر',
  'الالتزامات والعقود S2',
  'المدخل لدراسة القانون S1',
  'استدعاء امتحانات ابن زهر Apogee',
  'القانون الجنائي S2',
  'Reading Comprehension S1',
  'المسطرة المدنية والجنائية S3',
  'مباريات الماستر بالمغرب',
  'Grammar 1 S1',
  'كلية الحقوق أكدال الرباط',
  'FLSH Agadir'
];

const SEMESTERS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];

const FAQS = [
  {
    question: 'كيف يمكنني تحميل نماذج امتحانات الجامعات المغربية بصيغة PDF؟',
    answer: 'يمكنك تصفح الامتحانات حسب جامعتك وكليتك وشعبتك أو البحث المباشر في شريط البحث. كل نموذج امتحان يتوفر على زر تحميل PDF مباشر مجاني بروابط سحابية موثقة دون الحاجة لإنشاء حساب أو دفع أي رسوم.',
  },
  {
    question: 'هل تتوفر امتحانات مع التصحيح وعناصر الإجابة الرسمية؟',
    answer: 'نعم! تخصص المنصة قسماً كاملاً للامتحانات المصححة (Avec Corrigé) يميّز بين النماذج المرفقة بالتصحيح الرسمي وسلم التنقيط المعتمد من الأساتذة، والنماذج المرفقة بحلول نموذجية مقترحة ومفصلة.',
  },
  {
    question: 'هل تتوفر امتحانات الدورة العادية والاستدراكية (Rattrapage)؟',
    answer: 'نعم، تضم المنصة نماذج امتحانات الدورة العادية (Session Normale) ودورة الاستدراك (Session Rattrapage) لمختلف الفصول من الفصل الأول S1 حتى الفصل السادس S6 مع تواريخ وتفاصيل كل دورة للأعوام 2021 إلى 2024.',
  },
  {
    question: 'ما هي الجامعات الـ 12 المشمولة في المنصة؟',
    answer: 'تغطي المنصة جميع الجامعات المغربية العمومية الـ 12: جامعة ابن زهر، جامعة محمد الخامس، جامعة الحسن الثاني، جامعة القاضي عياض، جامعة سيدي محمد بن عبد الله، جامعة مولاي إسماعيل، جامعة محمد الأول، جامعة عبد المالك السعدي، جامعة ابن طفيل، جامعة شعيب الدكالي، جامعة السلطان مولاي سليمان، وجامعة الحسن الأول، مع مختلف كلياتها (FSJES, FS, FLSH, FST).',
  },
  {
    question: 'ماذا أفعل إذا واجهت رابط تحميل معطل أو نموذجاً ناقصاً؟',
    answer: 'كل صفحة امتحان تشتمل على زر "الإبلاغ عن رابط معطل أو مشكلة". بمجرد الضغط عليه يمكنك إرسال الملاحظة ليقوم فريق التدقيق والتحقق بفحص الرابط وتحديثه فوراً.',
  },
];

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [universities, setUniversities] = useState<University[]>([]);
  const [latestExams, setLatestExams] = useState<EnrichedExam[]>([]);
  const [correctedSample, setCorrectedSample] = useState<EnrichedExam[]>([]);
  const [englishExams, setEnglishExams] = useState<EnrichedExam[]>([]);
  const [englishCount, setEnglishCount] = useState<number>(12);
  const [droitExams, setDroitExams] = useState<EnrichedExam[]>([]);
  const [droitCount, setDroitCount] = useState<number>(17);
  const [ibnZohrCount, setIbnZohrCount] = useState<number>(13);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [stats, setStats] = useState({
    universities: 12,
    faculties: 35,
    exams: 55,
    correctedExams: 46,
    downloads: 12400
  });
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setUniversities(StorageService.getUniversities());
    const allLoadedExams = StorageService.getExams();
    setLatestExams(allLoadedExams.slice(0, 6));
    setCorrectedSample(StorageService.getCorrectedExams({ limit: 6 }));

    const allDroit = allLoadedExams.filter((e) =>
      matchDisciplineExam('droit-arabe', e, e._program)
    );
    setDroitCount(allDroit.length);
    setDroitExams(allDroit.slice(0, 6));

    const allEng = allLoadedExams.filter(
      (e) =>
        e.semester === 'S1' &&
        (e.tags?.some((t) =>
          t.toLowerCase().includes('english') ||
          t.toLowerCase().includes('reading') ||
          t.toLowerCase().includes('grammar') ||
          t.toLowerCase().includes('writing')
        ) ||
          e.title.toLowerCase().includes('english') ||
          e.title.toLowerCase().includes('reading') ||
          e.title.toLowerCase().includes('grammar'))
    );
    setEnglishCount(allEng.length);
    setEnglishExams(allEng.slice(0, 6));

    const uizUni = StorageService.getUniversityBySlug('ibn-zohr');
    if (uizUni) {
      setIbnZohrCount(StorageService.getExams({ university_id: uizUni.id }).length);
    }

    setSubjects(StorageService.getSubjects().slice(0, 16));
    setStats(StorageService.getStats());
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  return (
    <>
      <SEO
        title="ExamMaroc - جميع امتحانات الجامعات المغربية 2026 مع التصحيح [PDF مجاناً]"
        description="أكبر بنك لنماذج امتحانات الجامعات المغربية الـ 12 مع عناصر الإجابة والتصحيح الرسمي [PDF مجاناً]. ابحث وحمّل امتحانات S1 إلى S6 لجميع كليات الحقوق والاقتصاد والعلوم والآداب للدورة العادية والاستدراكية."
        canonical="https://www.exammaroc.online/"
        keywords={[
          'امتحانات جامعية المغرب',
          'نماذج امتحانات الجامعات المغربية',
          'امتحانات مصححة المغرب',
          'امتحانات FSJES',
          'امتحانات كلية الحقوق المغرب',
          'امتحانات كلية العلوم المغرب',
          'امتحانات القانون باللغة العربية',
          'امتحانات الاقتصاد والتدبير',
          'امتحانات S1 S2 S3 S4 S5 S6',
          'امتحانات الدورة العادية والاستدراكية',
          'تحميل امتحانات المغرب PDF',
          'جامعة ابن زهر أكادير',
          'جامعة محمد الخامس الرباط',
          'جامعة الحسن الثاني الدار البيضاء',
          'جامعة القاضي عياض مراكش',
          'جامعة سيدي محمد بن عبد الله فاس',
          'جامعة مولاي إسماعيل مكناس',
          'جامعة محمد الأول وجدة',
          'جامعة عبد المالك السعدي طنجة تطوان',
          'جامعة ابن طفيل القنيطرة',
          'جامعة شعيب الدكالي الجديدة',
          'جامعة السلطان مولاي سليمان بني ملال',
          'جامعة الحسن الأول سطات',
          'examens universitaires maroc pdf',
          'examens corrigés fsjes maroc'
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

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-blue-50/60 via-slate-50/40 to-white">
        <div className="container-academic py-8 sm:py-12 lg:py-16 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100/90 text-blue-800 font-bold mb-4 px-4 py-1.5 shadow-2xs text-xs sm:text-sm">
            <GraduationCap className="h-4 w-4 shrink-0" />
            <span>المنصة الأكاديمية للامتحانات الجامعية بالمغرب</span>
          </div>

          <h1 className="font-heading font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto">
            جميع امتحانات الجامعات المغربية في مكان واحد
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-[1.7]">
            بنك موثّق يضم <strong className="tabular-nums text-slate-900">{stats.exams}</strong> نموذج امتحان مفحوص 100% لكليات الحقوق والاقتصاد والآداب والعلوم، منظمة حسب الجامعة والكلية والفصل الدراسي، بروابط مباشرة مجانية.
          </p>

          {/* Central Search Bar - Flex layout prevents overlap on 360px */}
          <form onSubmit={handleSearch} className="mt-6 sm:mt-8 mx-auto max-w-2xl">
            <div className="flex items-center gap-2 rounded-2xl border border-slate-300 bg-white p-1.5 shadow-xs transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/15">
              <div className="relative flex-1 min-w-0">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  type="search"
                  placeholder="ابحث باسم المادة، الكلية، الشعبة، أو الأستاذ..."
                  className="w-full min-h-[44px] bg-transparent py-2.5 pr-10 pl-2 text-base text-slate-900 outline-none placeholder:text-slate-400"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 inline-flex items-center justify-center min-h-[44px] rounded-xl bg-blue-600 px-5 sm:px-6 text-sm sm:text-base font-bold text-white hover:bg-blue-700 transition-colors cursor-pointer"
              >
                بحث
              </button>
            </div>
          </form>

          {/* Popular searches tags - 6 crisp tags on mobile, 12 on tablet/desktop */}
          <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs sm:text-sm text-slate-500 font-bold">الأكثر بحثاً:</span>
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

          {/* Key Statistics Bar */}
          <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-slate-200/80 max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-center">
            <div className="p-3 sm:p-4 bg-white/80 rounded-2xl border border-slate-200/70 md:bg-transparent md:border-0 shadow-2xs md:shadow-none">
              <span className="block font-heading text-2xl sm:text-3xl font-black text-blue-600 tabular-nums">
                12
              </span>
              <span className="text-xs sm:text-sm text-slate-600 font-semibold">جامعة مغربية</span>
            </div>
            <div className="p-3 sm:p-4 bg-white/80 rounded-2xl border border-slate-200/70 md:bg-transparent md:border-0 shadow-2xs md:shadow-none">
              <span className="block font-heading text-2xl sm:text-3xl font-black text-purple-600 tabular-nums">
                {stats.faculties}
              </span>
              <span className="text-xs sm:text-sm text-slate-600 font-semibold">كلية ومؤسسة</span>
            </div>
            <div className="p-3 sm:p-4 bg-white/80 rounded-2xl border border-slate-200/70 md:bg-transparent md:border-0 shadow-2xs md:shadow-none">
              <span className="block font-heading text-2xl sm:text-3xl font-black text-slate-900 tabular-nums">
                {stats.exams}
              </span>
              <span className="text-xs sm:text-sm text-slate-600 font-semibold">امتحان موثق 100%</span>
            </div>
            <div className="p-3 sm:p-4 bg-white/80 rounded-2xl border border-slate-200/70 md:bg-transparent md:border-0 shadow-2xs md:shadow-none">
              <span className="block font-heading text-2xl sm:text-3xl font-black text-emerald-600 tabular-nums">
                {stats.correctedExams}
              </span>
              <span className="text-xs sm:text-sm text-slate-600 font-semibold">نموذج مع التصحيح</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="container-academic py-8 sm:py-12 space-y-10 sm:space-y-14">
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
              جميع الفصول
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

        {/* Interactive Moroccan Student Tools & Guides */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-heading font-bold text-slate-900">
                أدوات وخدمات الطالب الجامعي التفاعلية بالمغرب
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-0.5">
                أدوات مجانية يبحث عنها الطلبة طوال الموسم الدراسي: حساب النقط، تدريبات QCM، المنحة، والاستدعاء.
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

        {/* Discipline Direct Pillar Hubs */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-heading text-lg font-bold text-slate-900">
              بوابات التخصصات والشعب الجامعية الكبرى (S1 - S6)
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

        {/* Moroccan Student Keywords & Fast Directory Hub */}
        <StudentKeywordsHub />

        {/* Featured High-Demand Hubs: Droit Arabe & Économie-Gestion (FSJES) */}
        <section className="rounded-2xl sm:rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 via-white to-blue-50/40 p-5 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-3 py-1 text-xs sm:text-sm mb-2">
                <BookOpen className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>كليات الحقوق والاقتصاد المغربية · FSJES (S1 - S6)</span>
              </span>
              <h2 className="font-heading font-black text-slate-900">
                نماذج امتحانات شعبة القانون S1 S2 S3 والاقتصاد والتدبير مع التصحيح PDF
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-3xl leading-relaxed">
                بوابات مخصصة لطلبة القانون باللغة العربية ({droitCount} نموذج متوفر) وطلبة الاقتصاد والتدبير مع تصنيفات الفصول S1 وS2 وS3 وS4 وروابط الجامعات الـ 12.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                to="/examens/droit-arabe"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white transition-colors"
              >
                <span>بوابة القانون مع التصحيح</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
              <Link
                to="/examens/economie-gestion"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 transition-colors"
              >
                <span>بوابة الاقتصاد والتدبير S1</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </div>

          {droitExams.length > 0 && (
            <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {droitExams.map((exam) => (
                <ExamCard key={exam.id} exam={exam} />
              ))}
            </div>
          )}
        </section>

        {/* Dedicated High-Traffic Niche: English Studies S1 Section */}
        {englishExams.length > 0 && (
          <section className="rounded-2xl sm:rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50/70 via-indigo-50/30 to-white p-5 sm:p-8 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-100 text-blue-800 border border-blue-300 font-bold px-3 py-1 text-xs sm:text-sm">
                    <BookOpen className="h-4 w-4 text-blue-600 shrink-0" />
                    شعبة الدراسات الإنجليزية · English Studies S1
                  </span>
                  <span className="inline-flex items-center rounded-lg bg-emerald-100 text-emerald-800 px-2.5 py-1 text-xs sm:text-sm font-bold tabular-nums">
                    {englishCount} نموذج موثق
                  </span>
                </div>
                <h2 className="font-heading font-black text-slate-900">
                  امتحانات شعبة الدراسات الإنجليزية الفصل الأول (English S1)
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
                  نماذج حقيقية لكليات الآداب والعلوم الإنسانية (فاس، الدار البيضاء، مراكش، أكادير، مكناس...) لمواد: Reading Comprehension, Grammar 1, Paragraph Writing, Spoken English, Study Skills.
                </p>
              </div>

              <Link
                to="/search?q=English+S1"
                className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] text-sm font-bold text-blue-700 hover:text-blue-800 bg-white border border-blue-200 px-4 py-2 rounded-xl"
              >
                <span>عرض جميع نماذج English S1</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
            </div>

            {/* Quick module tags */}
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
                  className="inline-flex items-center min-h-[44px] rounded-xl bg-white border border-blue-200/80 px-3 py-1.5 text-blue-800 font-semibold hover:bg-blue-600 hover:text-white transition-colors shadow-2xs"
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
                    {ibnZohrCount} نموذج موثق متوفر
                  </span>
                  <span className="chip bg-amber-500/20 text-amber-200 border border-amber-400/30 font-bold text-xs sm:text-sm">
                    دليل استدعاء Apogee 2026
                  </span>
                </div>
                <h2 className="font-heading font-black text-white">
                  امتحانات جامعة ابن زهر بأكادير والكليات التابعة لها (FSJES · FLSH · FSA)
                </h2>
                <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-3xl leading-relaxed">
                  أكبر أرشيف لنماذج امتحانات كلية العلوم القانونية والاقتصادية بأكادير وأيت ملول، كلية الآداب، وكلية العلوم مع عناصر الإجابة، تواريخ الدورة العادية والاستدراكية، ودليل طبع الاستدعاء عبر أبوجي.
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

            {/* Quick Filter links for Ibn Zohr */}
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

        {/* Banner: Corrected Exams Feature */}
        <section className="rounded-2xl sm:rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50/50 to-white p-5 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6 shadow-xs">
          <div className="space-y-2 text-right">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-3 py-1 text-xs sm:text-sm">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              جديد: قسم الامتحانات المصححة
            </span>
            <h2 className="font-heading font-extrabold text-slate-900">
              تصفح {stats.correctedExams} نموذج امتحان مرفق بعناصر الإجابة والتصحيح
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
              وفّر وقتك في البحث واطلع مباشرة على النماذج التي تتضمن حلولاً نموذجية وسلم تنقيط معتمد للمساعدة في فهم طريقة الإجابة الصحيحة.
            </p>
          </div>
          <Link
            to="/examens-corriges"
            className="w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-emerald-600 px-6 py-3 text-sm sm:text-base font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors"
          >
            <span>دخول قسم الامتحانات المصححة</span>
            <ArrowLeft className="h-4 w-4 shrink-0" />
          </Link>
        </section>

        {/* Banner: Studocu 100% Free Moroccan Alternative */}
        <section className="rounded-2xl sm:rounded-3xl border-2 border-indigo-200/80 bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 p-5 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6 shadow-md relative overflow-hidden">
          <div className="space-y-2 text-right relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 text-xs sm:text-sm font-bold">
              <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
              بديل Studocu المجاني 100% في المغرب
            </span>
            <h2 className="font-heading font-black text-white">
              تصفح وحمّل نماذج امتحانات كليات المغرب مجاناً بدون اشتراك أو حجب
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              لا داعي لدفع اشتراكات شهرية أو رفع وثائق خاصة كما في Studocu. نوفر لك معاينة كاملة للـ PDF وتحميلاً مباشراً في ثانية واحدة لجميع كليات الحقوق والاقتصاد والعلوم.
            </p>
          </div>
          <Link
            to="/studocu-maroc"
            className="w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-600 px-6 py-3 text-sm sm:text-base font-bold text-slate-950 transition-colors shadow-xs relative z-10"
          >
            <span>دخول بديل Studocu المجاني</span>
            <ArrowLeft className="h-4 w-4 shrink-0" />
          </Link>
        </section>

        {/* Sample Corrected Exams */}
        {correctedSample.length > 0 && (
          <section>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <h2 className="font-heading font-bold text-slate-900">
                    نماذج امتحانات مختارة مع التصحيح
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-slate-500 mt-1">
                  نماذج امتحانات حديثة تتضمن عناصر الإجابة والحلول المعتمدة.
                </p>
              </div>
              <Link
                to="/examens-corriges"
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-emerald-700 hover:text-emerald-800 hover:underline shrink-0"
              >
                <span>عرض الكل</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
            </div>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {correctedSample.map((exam) => (
                <ExamCard key={exam.id} exam={exam} />
              ))}
            </div>
          </section>
        )}

        {/* Ad Slot */}
        <AdSlot />

        {/* Latest Exams */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-heading font-bold text-slate-900">
                أحدث نماذج الامتحانات المضافة
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-1">
                نماذج امتحانات جامعية حديثة تمت إضافتها وتوثيق روابطها.
              </p>
            </div>
            <Link
              to="/latest-exams"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline shrink-0"
            >
              <span>عرض الكل</span>
              <ArrowLeft className="h-4 w-4 shrink-0" />
            </Link>
          </div>

          <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {latestExams.map((exam) => (
              <ExamCard key={exam.id} exam={exam} />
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
                اختر جامعتك للوصول إلى كلياتها وشعبها وامتحاناتها السابقة.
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
            مميزات منصة ExamMaroc للطلاب الجامعيين
          </h2>
          <p className="text-center text-sm sm:text-base text-slate-500 mt-2 max-w-xl mx-auto leading-relaxed">
            صُممت المنصة لتلبية الاحتياجات الأكاديمية للطلبة في مختلف الكليات والجامعات المغربية.
          </p>

          <div className="mt-8 sm:mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Zap,
                title: 'تحميل مباشر وسريع',
                desc: 'روابط مباشرة لمعاينة وتحميل ملفات PDF دون إعلانات منبثقة مزعجة أو اشتراكات.',
              },
              {
                icon: Layers,
                title: 'هيكلة دقيقة للفصول',
                desc: 'تصنيف أكاديمي منظم: الجامعة ← الكلية ← الشعبة ← الفصل S1-S6 ← المادة.',
              },
              {
                icon: CheckCircle2,
                title: 'عناصر الإجابة والتصحيح',
                desc: 'تمييز النماذج التي تتضمن حلولاً معتمدة من الأساتذة أو مقترحات نموذجية مفصلة.',
              },
              {
                icon: ShieldCheck,
                title: 'روابط موثوقة ومفحوصة',
                desc: 'نظام فحص آلي دوري للروابط وخاصية الإبلاغ الفوري عن أي ملف غير متوفر.',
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
                إجابات على أكثر التساؤلات تداولاً بين طلبة الكليات والتعليم العالي بالمغرب.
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
