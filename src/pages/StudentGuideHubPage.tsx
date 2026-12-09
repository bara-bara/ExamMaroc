import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  Building2,
  HeartPulse,
  Calendar,
  BookOpen,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Calculator
} from 'lucide-react';
import Breadcrumbs, { BreadcrumbItem } from '../components/Breadcrumbs';
import SEO from '../components/SEO';
import AdSlot from '../components/AdSlot';

const UNIVERSITY_GLOSSARY = [
  {
    term: 'Apogée / ENT',
    desc: 'النظام الرقمي لتدبير شؤون الطلبة (سحب استدعاء الامتحانات، الاطلاع على النقط، طلب بيان النقط والبطاقة الجامعية).',
  },
  {
    term: 'Module (الوحدة / المجزوءة)',
    desc: 'المادة الدراسية الأساسية في الفصل. تستوفى بنقطة 10/20 فأكثر.',
  },
  {
    term: 'Compensation (المعاوضة)',
    desc: 'تعويض وحدة نقطتها بين 5 و 9.99 بوحدة أخرى تفوق 10 حتى يصبح المعدل العام للفصل أو السنة 10/20 فأكثر.',
  },
  {
    term: 'Session Normale / Rattrapage',
    desc: 'الدورة العادية للامتحانات، وتليها الدورة الاستدراكية للطلبة الذين لم يستوفوا بعض الوحدات أو غابوا بمبرر طبي.',
  },
  {
    term: 'Minhaty (منحتي)',
    desc: 'البوابة الوطنية لتدبير وتتبع المنح الجامعية في سلك الإجازة والماستر والدكتوراه عبر وزارة التعليم العالي والمكتب الوطني ONOUSC.',
  },
  {
    term: 'AMO Étudiant',
    desc: 'نظام التأمين الإجباري الأساسي عن المرض الخاص بالطلبة المسجلين بالمؤسسات الجامعية العمومية والخاصة.',
  },
];

const OFFICIAL_PORTALS = [
  { name: 'بوابة المنحة الجامعية منحتي', url: 'https://www.minhaty.ma', note: 'تتبع ملف المنحة وأشطر الصرف' },
  { name: 'المكتب الوطني للأعمال الجامعية ONOUSC', url: 'https://www.onousc.ma', note: 'الأحياء الجامعية والسكن والمطاعم' },
  { name: 'منصة تتبع صرف المنح E-Bourse', url: 'https://e-bourse-maroc.onousc.ma', note: 'وضعية الأشطر الثلاثة للمنحة' },
  { name: 'التغطية الصحية للطلبة CNOPS / AMO', url: 'https://www.cnops.org.ma', note: 'ملف التسجيل الصحي للطالب' },
  { name: 'وزارة التعليم العالي ENSSUP', url: 'https://www.enssup.gov.ma', note: 'المذكرات الرسمية والتقويم الجامعي' },
  { name: 'بوابة توجيهي للتوجيه الجامعي', url: 'https://www.tawjihi.ma', note: 'المباريات والمسالك ذات الاستقطاب المحدود' },
];

const FAQS = [
  {
    question: 'ما هي قيمة المنحة الجامعية بالمغرب ومتى تُصرف الأشطر الثلاثة؟',
    answer: 'تبلغ المنحة الكاملة للطلبة القاطنين خارج المدينة الجامعية حوالي 1900 درهم في الشطرين الأول والثاني وحوالي 2533 درهم في الشطر الثالث (أو النصف 950/1266 درهم للطلبة القاطنين بنفس المدينة). يُصرف الشطر الأول عادة في الخريف (أكتوبر-دجنبر)، والثاني في الربيع (فبراير-مارس)، والثالث في نهاية الموسم (ماي-يونيو).',
  },
  {
    question: 'كيف أحافظ على المنحة الجامعية الكاملة في السنة الثانية والثالثة من الإجازة؟',
    answer: 'للحفاظ على 100% من المنحة في السنة الثانية، يجب استيفاء جميع وحدات السنة الأولى (أو أغلبها وفق الشروط التنظيمية: استيفاء ما لا يقل عن 50% إلى 70% من الوحدات حسب سلكك، بينما يؤدي تكرار نفس السنة أو عدم استيفاء النصاب إلى تخفيض المنحة إلى النصف أو توقيفها مؤقتاً حتى استيفاء الوحدات).',
  },
  {
    question: 'كيف يتم التسجيل في الحي الجامعي (السكن الجامعي ONOUSC)؟',
    answer: 'يتم فتح منصة السكن الجامعي عبر الموقع الرسمي للمكتب الوطني ONOUSC غالباً في شهري غشت وشتنبر بعد إيداع شهادة البكالوريا بالكلية، ويخضع القبول لمعايير البعد الجغرافي، الدخل الأسري، والتفوق الدراسي.',
  },
  {
    question: 'أين أجد استمارة شهادة التسجيل وبيان النقط بالكلية؟',
    answer: 'يمكنك طلب شهادة التسجيل (Attestation d’inscription) وبيان النقط (Relevé de notes) مباشرة عبر فضاء الطالب الرقمي ENT/Apogée أو عبر الشباك الإداري للشؤون الطلابية بكليتك مرفوقاً ببطاقة الطالب.',
  },
];

export default function StudentGuideHubPage() {
  const [totalYearModules, setTotalYearModules] = useState<number>(14);
  const [validatedModules, setValidatedModules] = useState<number>(10);
  const [residenceType, setResidenceType] = useState<'outside' | 'same_city'>('outside');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const ratio = totalYearModules > 0 ? validatedModules / totalYearModules : 0;

  let bourseStatus: 'full' | 'half' | 'suspended';
  if (ratio >= 0.7) {
    bourseStatus = 'full';
  } else if (ratio >= 0.5) {
    bourseStatus = 'half';
  } else {
    bourseStatus = 'suspended';
  }

  const annualEstimatedAmount =
    bourseStatus === 'suspended'
      ? 0
      : residenceType === 'outside'
      ? bourseStatus === 'full'
        ? 6333
        : 3166
      : bourseStatus === 'full'
      ? 3166
      : 1583;

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'الرئيسية', to: '/' },
    { label: 'دليل الطالب الجامعي: منحتي، السكن، والبوابات 2026' },
  ];

  const canonicalUrl = 'https://www.exammaroc.online/guide-etudiant-maroc';

  return (
    <>
      <SEO
        title="دليل الطالب الجامعي بالمغرب 2026: منحتي، الحي الجامعي، AMO والمعجم | ExamMaroc"
        description="الدليل الشامل للطالب المغربي: تتبع المنحة الجامعية منحتي (Minhaty) ومواعيد الأشطر، حاسبة تجديد المنحة، السكن الجامعي ONOUSC، التغطية الصحية AMO، ومصطلحات Apogée."
        canonical={canonicalUrl}
        keywords={[
          'تتبع المنحة الجامعية منحتي',
          'موعد صرف المنحة الجامعية المغرب 2026',
          'شروط تجديد المنحة الجامعية',
          'التسجيل في الحي الجامعي ONOUSC',
          'التغطية الصحية للطلبة AMO',
          'دليل الطالب الجامعي المغرب',
          'معجم المصطلحات الجامعية Apogee',
        ]}
        breadcrumbs={breadcrumbs.map((b) => ({
          name: b.label,
          url: b.to || canonicalUrl,
        }))}
        faqs={FAQS}
      />

      <div className="container-academic py-6 sm:py-10">
        <Breadcrumbs items={breadcrumbs} />

        {/* Hero */}
        <header className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-2xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5 max-w-3xl">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-blue-700">
                <Wallet className="h-4 w-4 shrink-0" />
                <span>الخدمات الطلابية بالمغرب 2026</span>
                <span aria-hidden="true">·</span>
                <span>منحتي · الحي الجامعي · AMO</span>
              </div>
              <h1 className="font-heading font-extrabold text-slate-900">
                الدليل الشامل للطالب الجامعي بالمغرب: المنحة، السكن، والتغطية الصحية
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-[1.7]">
                كل ما يهم الطالب المغربي طوال الموسم الجامعي: مواعيد صرف أشطر المنحة الجامعية (Minhaty)، شروط الاحتفاظ بالمنحة الكاملة، التسجيل في الأحياء الجامعية، التغطية الصحية، ومعجم مصطلحات النظام الجامعي.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
              <Link
                to="/calcul-moyenne-lmd"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
              >
                <Calculator className="h-4 w-4 shrink-0" />
                <span>حاسبة المعدل الجامعي</span>
              </Link>
              <Link
                to="/guide-convocation-examens"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100 transition-colors"
              >
                <span>دليل استدعاء Apogée</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </div>
        </header>

        {/* Interactive Minhaty Renewal Calculator */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-2xs space-y-6">
          <div className="space-y-1">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <Wallet className="h-5 w-5 text-emerald-600 shrink-0" />
              <span>محاكي تجديد وقيمة المنحة الجامعية حسب الوحدات المستوفاة</span>
            </h2>
            <p className="text-sm text-slate-600 leading-[1.7]">
              تحقق من تأثير عدد الوحدات المستوفاة خلال السنة الجامعية على قيمة المنحة في السنة الموالية:
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="total-mods" className="block text-sm font-bold text-slate-800 mb-1.5">
                    مجموع وحدات السنة (S1+S2 أو S3+S4):
                  </label>
                  <select
                    id="total-mods"
                    value={totalYearModules}
                    onChange={(e) => {
                      const nextTotal = Number(e.target.value);
                      setTotalYearModules(nextTotal);
                      if (validatedModules > nextTotal) setValidatedModules(nextTotal);
                    }}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-base font-bold text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    <option value={12}>12 وحدة (6 وحدات في كل فصل)</option>
                    <option value={14}>14 وحدة (النظام الجديد 7 في كل فصل)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="res-city" className="block text-sm font-bold text-slate-800 mb-1.5">
                    وضعية الإقامة الجامعية:
                  </label>
                  <select
                    id="res-city"
                    value={residenceType}
                    onChange={(e) => setResidenceType(e.target.value as 'outside' | 'same_city')}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-base font-bold text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="outside">خارج المدينة الأصلية (منحة كاملة)</option>
                    <option value="same_city">بنفس مدينة السكن العائلي (نصف منحة)</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-800 mb-2">
                  <label htmlFor="val-range">عدد الوحدات التي استوفيتها:</label>
                  <span className="font-mono text-base text-blue-700 tabular-nums">
                    {validatedModules} / {totalYearModules} ({Math.round(ratio * 100)}%)
                  </span>
                </div>
                <input
                  id="val-range"
                  type="range"
                  min={0}
                  max={totalYearModules}
                  value={validatedModules}
                  onChange={(e) => setValidatedModules(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              {bourseStatus === 'full' && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-base">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    <span>تحتفظ بالمنحة بنسبة 100%</span>
                  </div>
                  <p className="text-sm text-emerald-900 leading-relaxed">
                    بفضل استيفائك للعتبة التنظيمية، تستمر منحتك كاملة بمجموع سنوي تقديري يقارب{' '}
                    <strong className="font-mono tabular-nums">{annualEstimatedAmount} درهم</strong> موزعة على 3 أشطر.
                  </p>
                </div>
              )}

              {bourseStatus === 'half' && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-950 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-base">
                    <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                    <span>انتبه: احتمال تخفيض المنحة إلى 50%</span>
                  </div>
                  <p className="text-sm text-amber-900 leading-relaxed">
                    عند استيفاء نصف الوحدات فقط وتأجيل السنة، قد يتم صرف نصف قيمة المنحة المخصصة لوضعيتك (حوالي{' '}
                    <strong className="font-mono tabular-nums">{annualEstimatedAmount} درهم</strong> سنوياً).
                  </p>
                </div>
              )}

              {bourseStatus === 'suspended' && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-rose-950 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-base">
                    <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                    <span>خطر توقيف المنحة مؤقتاً</span>
                  </div>
                  <p className="text-sm text-rose-900 leading-relaxed">
                    استيفاء أقل من نصف وحدات السنة قد يؤدي لتوقيف المنحة في الموسم الموالي إلى حين استدراك الوحدات المتبقية. راجع مصلحة المنح بكليتك.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Core Pillars: Minhaty Tranches, Cité U, AMO */}
        <section className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 text-emerald-700 font-bold">
              <Calendar className="h-5 w-5 shrink-0" />
              <h2 className="font-heading text-lg text-slate-900">جدول صرف أشطر المنحة</h2>
            </div>
            <ul className="space-y-2 text-sm text-slate-600 leading-[1.7]">
              <li>• <strong>الشطر الأول:</strong> يُصرف بين أكتوبر ودجنبر (1900 درهم كاملة / 950 نصف منحة).</li>
              <li>• <strong>الشطر الثاني:</strong> يُصرف بين فبراير ومارس بعد التحقق من التسجيل الفعلي.</li>
              <li>• <strong>الشطر الثالث:</strong> يُصرف في نهاية ماي ويونيو (2533 درهم كاملة / 1266 نصف منحة).</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 text-blue-700 font-bold">
              <Building2 className="h-5 w-5 shrink-0" />
              <h2 className="font-heading text-lg text-slate-900">الحي الجامعي والإطعام ONOUSC</h2>
            </div>
            <ul className="space-y-2 text-sm text-slate-600 leading-[1.7]">
              <li>• التسجيل الإلكتروني يفتح في غشت–شتنبر للطلبة الجدد عبر منصة ONOUSC.</li>
              <li>• يستفيد المقيمون من المطعم الجامعي بتسعيرة رمزية مدعمة طيلة أيام الأسبوع.</li>
              <li>• يُجدد طلب السكن سنوياً للطلبة المستمرين حسب معيار النجاح البيداغوجي.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 text-rose-700 font-bold">
              <HeartPulse className="h-5 w-5 shrink-0" />
              <h2 className="font-heading text-lg text-slate-900">التغطية الصحية للطلبة AMO</h2>
            </div>
            <ul className="space-y-2 text-sm text-slate-600 leading-[1.7]">
              <li>• تغطية مجانية للطلبة غير المستفيدين من تغطية صحية عبر الوالدين.</li>
              <li>• يتم تفعيلها إلكترونياً عند التسجيل الأولي بالجامعة عبر منصة AMO Étudiant.</li>
              <li>• تضمن استرجاع مصاريف العلاج، الأدوية، والتحاليل الطبية عبر CNOPS.</li>
            </ul>
          </div>
        </section>

        {/* Official Portals */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="font-heading text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-blue-600 shrink-0" />
            <span>البوابات الوطنية الرسمية لخدمات الطالب الجامعي</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {OFFICIAL_PORTALS.map((portal) => (
              <a
                key={portal.url}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[60px] flex items-center justify-between gap-2 p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-blue-400 transition-colors"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm text-slate-900 truncate">{portal.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">{portal.note}</div>
                </div>
                <ExternalLink className="h-4 w-4 text-slate-400 shrink-0" />
              </a>
            ))}
          </div>
        </section>

        {/* Glossary */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
          <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900 mb-4">
            معجم المصطلحات الجامعية المغربية (للجدد في الكلية)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {UNIVERSITY_GLOSSARY.map((item) => (
              <div key={item.term} className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-1">
                <h3 className="font-heading text-base font-bold text-blue-800">{item.term}</h3>
                <p className="text-sm text-slate-600 leading-[1.7]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <AdSlot />

        {/* FAQs */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
          <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-blue-600 shrink-0" />
            <span>أسئلة متكررة حول المنحة الجامعية والسكن بالمغرب</span>
          </h2>
          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/50 overflow-hidden"
                >
                  <button
                    type="button"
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
      </div>
    </>
  );
}
