import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Scale,
  Briefcase,
  GraduationCap,
  BookOpen,
  CheckCircle2,
  Calendar,
  FileText,
  Search,
  ExternalLink,
  HelpCircle,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import Breadcrumbs, { BreadcrumbItem } from '../components/Breadcrumbs';
import SEO from '../components/SEO';
import AdSlot from '../components/AdSlot';

interface ConcoursSection {
  id: string;
  title: string;
  badge: string;
  icon: any;
  color: string;
  description: string;
  topics: {
    title: string;
    year: string;
    type: string;
    details: string;
    searchQuery: string;
  }[];
}

const CONCOURS_DATA: ConcoursSection[] = [
  {
    id: 'avocat',
    title: 'مباراة الأهلية لمزاولة مهنة المحاماة بالمغرب',
    badge: 'الأكثر طلباً لطلبة القانون',
    icon: Scale,
    color: 'emerald',
    description: 'نماذج أسئلة الاختبارات الكتابية (نظام QCM والأسئلة الموضوعية) لمباراة منح شهادة الأهلية لمزاولة مهنة المحاماة بوزارة العدل المغربية:',
    topics: [
      {
        title: 'اختبار مادة قانون المسطرة المدنية وقانون الالتزامات والعقود (DOC)',
        year: 'دورة 2023 / 2024',
        type: 'QCM موضوعي',
        details: 'أسئلة الاختيار من متعدد حول القواعد الموضوعية والإجرائية مع التصحيح المعتمد.',
        searchQuery: 'المسطرة المدنية'
      },
      {
        title: 'اختبار مادة قانون المسطرة الجنائية والقانون الجنائي العام والخاص',
        year: 'دورة 2023',
        type: 'QCM موضوعي',
        details: 'أسئلة حول إجراءات البحث التمهيدي، التحقيق الإعدادي، وضمانات المحاكمة العادلة.',
        searchQuery: 'المسطرة الجنائية'
      },
      {
        title: 'اختبار قانون المحاماة، التنظيم القضائي، وأخلاقيات المهنة',
        year: 'دورة 2022 / 2023',
        type: 'QCM موضوعي',
        details: 'حقوق وواجبات المحامي، مؤسسة النقيب ومجلس الهيئة وفق القانون 28.08.',
        searchQuery: 'التنظيم القضائي'
      },
      {
        title: 'موضوع الاختبار الشفوي في القانون والقضايا المعاصرة',
        year: '2023',
        type: 'عرض ومناقشة',
        details: 'محاور أسئلة لجان الاختبارات الشفوية بمحاكم الاستئناف بالمغرب.',
        searchQuery: 'القانون'
      }
    ]
  },
  {
    id: 'justice',
    title: 'مباريات المنتدبين والمحررين القضائيين (وزارة العدل)',
    badge: 'توظيف قطاع العدل',
    icon: Briefcase,
    color: 'blue',
    description: 'مواضيع ونماذج اختبارات ولوج درجات منتدب قضائي (السلم 11) ومحرر قضائي (السلم 9):',
    topics: [
      {
        title: 'مباراة توظيف منتدبين قضائيين من الدرجة الثالثة (تخصص العلوم القانونية)',
        year: '2024',
        type: 'سؤال عام + مادة التخصص',
        details: 'مواضيع حول إصلاح منظومة العدالة، الترقيم والرقمنة القضائية، ومساطر التقاضي.',
        searchQuery: 'منتدبين قضائيين'
      },
      {
        title: 'مباراة توظيف محررين قضائيين من الدرجة الثالثة (القانون والاقتصاد)',
        year: '2023',
        type: 'اختبار كتابي',
        details: 'تدبير كتابة الضبط، الإجراءات المحاسبية والقانونية داخل المحاكم الابتدائية والاستئناف.',
        searchQuery: 'محررين قضائيين'
      },
      {
        title: 'موضوع التنظيم القضائي للمملكة وميثاق إصلاح العدالة',
        year: '2023',
        type: 'موضوع عام للتحليل',
        details: 'منهجية معالجة الموضوع العام مع تصميم مفصل (مقدمة، عرض، خاتمة).',
        searchQuery: 'التنظيم القضائي'
      }
    ]
  },
  {
    id: 'crmef',
    title: 'مباريات التعليم وأطر التدريس (CRMEF)',
    badge: 'مراكز مهن التربية والتكوين',
    icon: GraduationCap,
    color: 'purple',
    description: 'نماذج اختبارات مباريات ولوج المراكز الجهوية لمهن التربية والتكوين (ابتدائي، إعدادي، وتأهيلي):',
    topics: [
      {
        title: 'اختبار مادة التخصص وديداكتيك مادة الرياضيات (Secondary Math)',
        year: '2023 / 2024',
        type: 'تخصص + ديداكتيك',
        details: 'تمارين التحليل والجبر مع تخطيط جذاذة درس ومصفوفة التقويم التربوي.',
        searchQuery: 'Math'
      },
      {
        title: 'اختبار تخصص وديداكتيك اللغة الإنجليزية (English Teaching)',
        year: '2023',
        type: 'Written Test',
        details: 'Linguistics, Literature, Methodology, and Lesson Planning for Moroccan High Schools.',
        searchQuery: 'English'
      },
      {
        title: 'اختبار علوم التربية ومستجدات المنهاج الدراسي المغربي',
        year: 'دورة دجنبر 2023',
        type: 'QCM ووضعيات مهنية',
        details: 'نظريات التعلم (البنائية، السلوكية)، خارطة الطريق 2022-2026، والمقاربة بالكفايات.',
        searchQuery: 'علوم التربية'
      }
    ]
  }
];

const CONCOURS_FAQS = [
  {
    q: 'ما هو نظام الاختبار المعتمد في مباراة المحاماة والمنتدبين القضائيين بالمغرب؟',
    a: 'اعتمدت وزارة العدل نظام الأسئلة متعددة الاختيارات (QCM) في الاختبارات الكتابية لتسهيل التصحيح الآلي وضمان تكافؤ الفرص، وتتضمن الأسئلة مجالات القانون المدني، الجنائي، الإداري، والتنظيم القضائي، يعقبها اختبار شفوي للمؤهلين.'
  },
  {
    q: 'كيف أستعد لمباراة التعليم والمراكز الجهوية لمهن التربية والتكوين (CRMEF)؟',
    a: 'يشمل التحضير شقين أساسيين: 1) مراجعة معارف مادة التخصص الأكاديمي (مقررات الإجازة والمستويات الثانوية)، 2) الإلمام بمستجدات التربية والتعليم بالمغرب ونظريات التعلم وديداكتيك المادة (طرق تدريس المفاهيم وتخطيط التعلمات وتقويمها).'
  },
  {
    q: 'هل نماذج مباريات التوظيف على ExamMaroc مجانية؟',
    a: 'نعم، المنصة توفر النماذج مجاناً 100% بصيغة PDF بروابط مباشرة دون أي اشتراك أو دفع.'
  }
];

export default function ConcoursRecrutementPage() {
  const [activeTab, setActiveTab] = useState('avocat');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'الرئيسية', to: '/' },
    { label: 'مباريات التوظيف والمحاماة والتعليم بالمغرب' }
  ];

  const currentSection = CONCOURS_DATA.find(s => s.id === activeTab) || CONCOURS_DATA[0];

  return (
    <>
      <SEO
        title="نماذج مباريات المحاماة، المنتدبين القضائيين ومباريات التعليم بالمغرب PDF | ExamMaroc"
        description="أرشيف شامل لنماذج امتحانات مباريات التوظيف بالمغرب: مباراة الأهلية للمحاماة QCM، المنتدبين والمحررين القضائيين بوزارة العدل، ومباريات التعليم CRMEF مع التصحيح بصيغة PDF مجاناً."
        canonical="https://www.exammaroc.online/concours-recrutement-maroc"
        keywords={[
          'مباراة المحاماة بالمغرب',
          'نماذج مباراة المحاماة qcm pdf',
          'مباراة المنتدبين القضائيين',
          'مباراة المحررين القضائيين',
          'مباريات التعليم بالمغرب crmef',
          'امتحانات وزارة العدل مع التصحيح',
          'ديداكتيك مادة التخصص',
          'علوم التربية المغرب'
        ]}
        breadcrumbs={breadcrumbs.map(b => ({
          name: b.label,
          url: b.to || '/concours-recrutement-maroc'
        }))}
        faqs={CONCOURS_FAQS.map(f => ({ question: f.q, answer: f.a }))}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'نماذج مباريات التوظيف والمحاماة والتعليم بالمغرب مع التصحيح',
          description: 'أرشيف امتحانات مباريات التوظيف لقطاعات العدل والتربية الوطنية بالمملكة المغربية بصيغة PDF مجانية.',
          url: 'https://www.exammaroc.online/concours-recrutement-maroc'
        }}
      />

      <div className="container-academic py-6 sm:py-10 space-y-8">
        <Breadcrumbs items={breadcrumbs} />

        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white p-5 sm:p-10 border border-emerald-900/40 shadow-xl">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3.5 py-1 text-xs sm:text-sm font-bold text-emerald-300">
              <Scale className="h-4 w-4 shrink-0" />
              <span>مباريات التوظيف والمهن القانونية والتربوية بالمغرب 🇲🇦</span>
            </div>

            <h1 className="font-heading font-black leading-tight">
              نماذج امتحانات مباريات <span className="text-emerald-400">المحاماة، العدل، والتعليم</span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-[1.7]">
              بنك موثّق لأسئلة ومواضيع مباريات التوظيف لطلبة وخريجي كليات الحقوق والاقتصاد والآداب والعلوم، بنظام الأسئلة متعددة الاختيارات (QCM) مع عناصر الإجابة والحلول المعتمدة.
            </p>
          </div>
        </section>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 border-b border-slate-200 scrollbar-none">
          {CONCOURS_DATA.map((section) => {
            const Icon = section.icon;
            const isActive = section.id === activeTab;
            return (
              <button
                key={section.id}
                onClick={() => setActiveTab(section.id)}
                className={`min-h-[44px] flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{section.title.split('(')[0].trim()}</span>
              </button>
            );
          })}
        </div>

        {/* Active Section Topics Grid */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg sm:text-2xl font-bold text-slate-900">
                {currentSection.title}
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                {currentSection.description}
              </p>
            </div>
            <span className="hidden sm:inline-block px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 shrink-0">
              {currentSection.badge}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {currentSection.topics.map((t, idx) => (
              <div
                key={idx}
                className="card-academic p-5 flex flex-col justify-between gap-3 hover:border-emerald-400 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="chip bg-emerald-50 text-emerald-800 border border-emerald-200/60 font-bold px-2.5 py-1 text-xs">
                      {t.type}
                    </span>
                    <span className="chip bg-slate-100 text-slate-600 text-xs">
                      {t.year}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-slate-900 text-base leading-snug">
                    {t.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-[1.7]">
                    {t.details}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    to={`/search?q=${encodeURIComponent(t.searchQuery)}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-700 hover:text-emerald-800 hover:underline px-1"
                  >
                    <Search className="h-4 w-4 shrink-0" />
                    <span>تصفح نماذج الامتحان ذات الصلة</span>
                  </Link>
                  <span className="text-xs text-slate-500">PDF مجاناً</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <AdSlot />

        {/* FAQs Section */}
        <section className="rounded-3xl border border-slate-200 bg-slate-50/70 p-5 sm:p-8 space-y-4">
          <div className="space-y-1">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900">
              الأسئلة الشائعة حول مباريات التوظيف والمهن القانونية
            </h2>
            <p className="text-sm text-slate-600">
              إرشادات الاستعداد وشروط المشاركة وطبيعة الاختبارات الكتابية والشفوية بالمغرب.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            {CONCOURS_FAQS.map((faq, idx) => (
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
