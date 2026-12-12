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

import { SUMMARIES_DATA } from '../data/summaries';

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
