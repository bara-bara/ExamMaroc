import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  FileText,
  Search,
  Scale,
  TrendingUp,
  Atom,
  Languages,
  CheckCircle2,
  Sparkles,
  Download,
  ArrowLeft,
  School,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import Breadcrumbs, { BreadcrumbItem } from '../components/Breadcrumbs';
import SEO from '../components/SEO';
import AdSlot from '../components/AdSlot';

interface SummaryItem {
  id: string;
  title: string;
  subjectAr: string;
  subjectFr: string;
  semester: string;
  field: 'droit' | 'eco' | 'sciences' | 'lettres';
  fieldLabel: string;
  author: string;
  pages: number;
  description: string;
  searchQuery: string;
  keyConcepts: string[];
}

const SUMMARIES_DATA: SummaryItem[] = [
  {
    id: 'res-doc-s2',
    title: 'ملخص شامل في مادة النظرية العامة للالتزامات والعقود (DOC)',
    subjectAr: 'الالتزامات والعقود',
    subjectFr: 'Théorie Générale des Obligations et Contrats',
    semester: 'S2',
    field: 'droit',
    fieldLabel: 'القانون الخاص',
    author: 'تلخيص مركز ومراجع أكاديمية موثقة',
    pages: 18,
    description: 'ملخص مركز يغطي مصادر الالتزام (العقد، الإرادة المنفردة، العمل غير المشروع/المسؤولية التقصيرية، الإثراء بلا سبب)، أركان العقد وشروط صحته وعيوب الرضا والجزاءات المدنية (البطلان والإبطال).',
    searchQuery: 'الالتزامات والعقود',
    keyConcepts: ['أركان العقد', 'عيوب الرضا', 'البطلان والإبطال', 'المسؤولية العقدية والتقصيرية']
  },
  {
    id: 'res-intro-droit-s1',
    title: 'ملخص مركز في مادة المدخل لدراسة القانون (Introduction au Droit)',
    subjectAr: 'المدخل لدراسة القانون',
    subjectFr: 'Introduction aux Sciences Juridiques',
    semester: 'S1',
    field: 'droit',
    fieldLabel: 'القانون باللغة العربية',
    author: 'إعداد أكاديمي موحد',
    pages: 14,
    description: 'شرح مفهوم القاعدة القانونية وخصائصها (عامة، مجردة، ملزمة، اجتماعية)، التمييز بين القواعد الآمرة والمكملة، فروع القانون العام والخاص، ومصادر القانون الرسمية والتفسيرية وتطبيق القانون من حيث الزمان والمكان.',
    searchQuery: 'المدخل لدراسة القانون',
    keyConcepts: ['خصائص القاعدة القانونية', 'القواعد الآمرة والمكملة', 'مصادر القانون', 'تنازع القوانين في الزمان']
  },
  {
    id: 'res-droit-penal-s2',
    title: 'ملخص مادة القانون الجنائي العام (Droit Pénal Général)',
    subjectAr: 'القانون الجنائي العام',
    subjectFr: 'Droit Pénal Général',
    semester: 'S2',
    field: 'droit',
    fieldLabel: 'القانون الجنائي',
    author: 'موجز لمحاضرات كليات الحقوق',
    pages: 16,
    description: 'أركان الجريمة الثلاثة (الركن الشرعي/مبدأ الشرعية، الركن المادي/المحاولة والمساهمة والمشاركة، والركن المعنوي/القصد الجنائي والخطأ غير العمدي)، أسباب التبرير والإباحة، موانع المسؤولية وموانع العقاب.',
    searchQuery: 'القانون الجنائي العام',
    keyConcepts: ['مبدأ لا جريمة ولا عقوبة إلا بنص', 'المحاولة الجنائية', 'المساهمة والمشاركة', 'الدفاع الشرعي']
  },
  {
    id: 'res-micro1-s1',
    title: 'Résumé Complet de Microéconomie 1 (Comportement du Consommateur & Producteur)',
    subjectAr: 'الاقتصاد الجزئي 1',
    subjectFr: 'Microéconomie 1',
    semester: 'S1',
    field: 'eco',
    fieldLabel: 'الاقتصاد والتدبير',
    author: 'Formules, Graphiques & Exercices types',
    pages: 20,
    description: 'Synthèse mathématique et économique complète : Utilité cardinale et ordinale, Courbes d\'indifférence, Taux Marginal de Substitution (TMS), Droite budgétaire, Équilibre du consommateur (Lagrange), Fonctions de demande, et Équilibre du producteur.',
    searchQuery: 'Microéconomie',
    keyConcepts: ['Courbes d\'indifférence', 'Multiplicateur de Lagrange', 'Élasticité-prix', 'TMS & TMST']
  },
  {
    id: 'res-compta1-s1',
    title: 'Résumé & Mémento de Comptabilité Générale 1 (Plan Comptable Marocain)',
    subjectAr: 'المحاسبة العامة 1',
    subjectFr: 'Comptabilité Générale 1',
    semester: 'S1',
    field: 'eco',
    fieldLabel: 'Gestion & Finance',
    author: 'Conforme au PCM (Plan Comptable Marocain)',
    pages: 22,
    description: 'Principes fondamentaux de la comptabilité générale : Le Bilan, Le Compte de Produits et Charges (CPC), Le Journal et Grand-Livre, Enregistrement des opérations courantes (Achats, Ventes, Facturation, TVA, Règlements par chèque/effet de commerce).',
    searchQuery: 'Comptabilité Générale',
    keyConcepts: ['Actif & Passif', 'Journal & Grand-Livre', 'Facturation & TVA', 'Balançe de clôture']
  },
  {
    id: 'res-macro1-s1',
    title: 'Résumé de Macroéconomie 1 (Modèle Classique & Keynesianisme)',
    subjectAr: 'الاقتصاد الكلي 1',
    subjectFr: 'Macroéconomie 1',
    semester: 'S1',
    field: 'eco',
    fieldLabel: 'الاقتصاد العام',
    author: 'Synthèse des modèles d\'équilibre',
    pages: 15,
    description: 'Agrégats de la comptabilité nationale (PIB, PNB, Revenu National), Fonction de consommation keynésienne, Fonction d\'investissement, Multiplicateur d\'investissement, et comparaison entre pensée classique et keynésienne.',
    searchQuery: 'Macroéconomie',
    keyConcepts: ['Agrégats du PIB', 'Multiplicateur keynésien', 'Propension marginale à consommer', 'Épargne & Investissement']
  },
  {
    id: 'res-procedure-civile-s3',
    title: 'ملخص مادة المسطرة المدنية والتنظيم القضائي للمملكة',
    subjectAr: 'المسطرة المدنية',
    subjectFr: 'Procédure Civile',
    semester: 'S3',
    field: 'droit',
    fieldLabel: 'القانون الإجرائي',
    author: 'تلخيص للمقتضيات الإجرائية وقانون التنظيم القضائي',
    pages: 18,
    description: 'شروط رفع الدعوى (المصلحة، الصفة، الأهلية)، الاختصاص النوعي والمكاني، إجراءات التحقيق والتحكيم وإصدار الأحكام، وطرق الطعن العادية (التعرض، الاستئناف) وغير العادية (النقض، إعادة النظر، تعرض الغير الخارج عن الخصومة).',
    searchQuery: 'المسطرة المدنية',
    keyConcepts: ['شروط قبول الدعوى', 'الاختصاص النوعي والمحلي', 'طرق الطعن العادية', 'مؤسسة قاضي التنفيذ']
  },
  {
    id: 'res-english-grammar-s1',
    title: 'Essential Grammar 1 & Sentence Structure Summary (English Studies S1)',
    subjectAr: 'قواعد اللغة الإنجليزية 1',
    subjectFr: 'Grammar 1 (English Studies)',
    semester: 'S1',
    field: 'lettres',
    fieldLabel: 'الدراسات الإنجليزية',
    author: 'Academic rules, tense formulas & sample exercises',
    pages: 12,
    description: 'Complete breakdown of English verb tenses, Parts of Speech, Sentence Patterns (SV, SVO, SVOO, SVOC), Clauses and Phrases, Subject-Verb Agreement, and common student errors in FLSH semester 1 exams.',
    searchQuery: 'Grammar',
    keyConcepts: ['Verb Tenses', 'Sentence Structures', 'Subject-Verb Agreement', 'Subordination & Coordination']
  }
];

const SUMMARIES_FAQS = [
  {
    q: 'هل هذه الملخصات تغني عن حضور المحاضرات الجامعية؟',
    a: 'الملخصات المركزة أداة ممتازة للمراجعة السريعة وترتيب الأفكار قبل الامتحانات، لكنها تعتبر مكملة للمحاضرات الجامعية الرسمية ومراجع أساتذة المادة لاجتياز الاختبار بتفوق.'
  },
  {
    q: 'كيف أستخدم الملخصات مع نماذج الامتحانات السابقة في موقع ExamMaroc؟',
    a: 'أفضل طريقة هي: 1) قراءة ملخص المادة لفهم المفاهيم الأساسية، 2) الانتقال مباشرة لنماذج الامتحانات السابقة لتلك المادة وتطبيق الإجابات على أسئلة الامتحانات الحقيقية.'
  },
  {
    q: 'هل تحميل ملخصات الدروس مجاني وبصيغة PDF؟',
    a: 'نعم، جميع ملخصات المواد ونماذج الامتحانات على ExamMaroc متاحة للتحميل والطباعة مجاناً 100% بدون أي اشتراك أو قيود.'
  }
];

export default function CourseSummariesPage() {
  const [selectedField, setSelectedField] = useState<'all' | 'droit' | 'eco' | 'lettres'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'الرئيسية', to: '/' },
    { label: 'ملخصات الدروس الجامعية المركزة' }
  ];

  const filteredSummaries = SUMMARIES_DATA.filter(item => {
    if (selectedField !== 'all' && item.field !== selectedField) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.subjectAr.toLowerCase().includes(q) ||
        item.subjectFr.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.keyConcepts.some(c => c.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <>
      <SEO
        title="ملخصات دروس الجامعات المغربية المركزة مع نماذج الامتحانات PDF | ExamMaroc"
        description="تحميل أفضل ملخصات دروس كليات الحقوق والاقتصاد والآداب بالمغرب (FSJES, FLSH) للفصول S1 إلى S6 مجاناً بصيغة PDF قابلة للطباعة للتحضير السريع للامتحانات."
        canonical="https://www.exammaroc.online/resumes-cours"
        keywords={[
          'ملخصات دروس القانون بالمغرب',
          'ملخص الالتزامات والعقود s2 pdf',
          'ملخص المدخل لدراسة القانون s1',
          'resume microeconomie 1 s1 pdf',
          'resume comptabilite generale s1',
          'ملخص المسطرة المدنية والجنائية s3',
          'ملخصات دروس fsjes pdf',
          'تلخيص مواد الكلية المغرب'
        ]}
        breadcrumbs={breadcrumbs.map(b => ({
          name: b.label,
          url: b.to || '/resumes-cours'
        }))}
        faqs={SUMMARIES_FAQS.map(f => ({ question: f.q, answer: f.a }))}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'ملخصات الدروس والمحاضرات الجامعية المركزة بالمغرب',
          description: 'مكتبة ملخصات وموجزات مقررات التعليم العالي بالمغرب بصيغة PDF مجاناً.',
          url: 'https://www.exammaroc.online/resumes-cours'
        }}
      />

      <div className="container-academic py-6 sm:py-10 space-y-8">
        <Breadcrumbs items={breadcrumbs} />

        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-5 sm:p-10 border border-blue-900/40 shadow-xl">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/20 border border-blue-400/30 px-3.5 py-1 text-xs sm:text-sm font-bold text-blue-300">
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>مكتبة التلاخيص والملخصات الأكاديمية المركزة 🇲🇦</span>
            </div>

            <h1 className="font-heading font-black leading-tight">
              ملخصات دروس الجامعات المغربية <span className="text-blue-400">PDF مجاناً</span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-[1.7]">
              وفّر عشرات الساعات من القراءة مع تلخيصات مركزة وموثقة لأهم مواد كليات الحقوق والاقتصاد والآداب، مرتبة حسب الفصول (S1 إلى S6) ومرفقة بالأسئلة والمصطلحات المفتاحية.
            </p>
          </div>
        </section>

        {/* Filters and Search */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Filter Pills */}
            <div className="flex gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
              {[
                { id: 'all', label: 'جميع التخصصات' },
                { id: 'droit', label: '⚖️ القانون بالعربية' },
                { id: 'eco', label: '📊 الاقتصاد والتدبير' },
                { id: 'lettres', label: '📚 الآداب واللغات' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setSelectedField(f.id as any)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                    selectedField === f.id
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Quick Search inside summaries */}
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none h-4 w-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="ابحث في أسماء الملخصات والمواد..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] pr-9 pl-3 py-2 text-base rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Summaries List */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-600 font-semibold">
            <span>تم العثور على {filteredSummaries.length} ملخص دراسي</span>
            <span>PDF جاهز للتحميل والطباعة</span>
          </div>

          <div className="grid gap-4 sm:gap-5 sm:grid-cols-2">
            {filteredSummaries.map(item => (
              <article
                key={item.id}
                className="card-academic p-5 flex flex-col justify-between gap-4 hover:border-blue-400 transition-all shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="chip bg-blue-50 text-blue-700 font-bold border border-blue-200/60 px-2.5 py-1 text-xs">
                      {item.semester} · {item.fieldLabel}
                    </span>
                    <span className="chip bg-slate-100 text-slate-600 text-xs tabular-nums">
                      {item.pages} صفحة ملخصة
                    </span>
                  </div>

                  <h2 className="font-heading font-bold text-slate-900 text-base sm:text-lg leading-snug">
                    {item.title}
                  </h2>

                  <p className="text-sm text-slate-600 leading-[1.7] line-clamp-3">
                    {item.description}
                  </p>

                  {/* Key Concepts Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.keyConcepts.map((concept, i) => (
                      <span
                        key={i}
                        className="text-xs px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200/80 text-slate-600 font-medium"
                      >
                        ✓ {concept}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <Link
                    to={`/search?q=${encodeURIComponent(item.searchQuery)}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-800 hover:underline px-1"
                  >
                    <FileText className="h-4 w-4 shrink-0" />
                    <span>تصفح امتحانات {item.subjectAr}</span>
                  </Link>
                  <Link
                    to={`/examens?semester=${item.semester}`}
                    className="inline-flex min-h-[44px] items-center rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs px-3 py-1.5"
                  >
                    امتحانات {item.semester} &larr;
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>

        <AdSlot />

        {/* FAQs Section */}
        <section className="rounded-3xl border border-slate-200 bg-slate-50/70 p-5 sm:p-8 space-y-4">
          <div className="space-y-1">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900">
              الأسئلة الشائعة حول ملخصات الدروس الجامعية بالمغرب
            </h2>
            <p className="text-sm text-slate-600">
              كيفية استغلال الملخصات مع نماذج الامتحانات السابقة لتحصيل أعلى النقط.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            {SUMMARIES_FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full min-h-[52px] p-4 text-right flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-900 cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <span className="p-1.5 rounded-lg bg-slate-100 text-slate-500 shrink-0">
                    {openFaq === idx ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </span>
                </button>
                {openFaq === idx && (
                  <div className="px-4 pb-4 pt-2 text-sm sm:text-base text-slate-600 leading-[1.7] border-t border-slate-100">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
