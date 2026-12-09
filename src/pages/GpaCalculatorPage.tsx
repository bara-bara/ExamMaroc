import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Calculator,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  BookOpen,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Info,
  Sparkles
} from 'lucide-react';
import Breadcrumbs, { BreadcrumbItem } from '../components/Breadcrumbs';
import SEO from '../components/SEO';
import AdSlot from '../components/AdSlot';

interface ModuleRow {
  id: string;
  name: string;
  grade: string; // empty string = pending / rattrapage
  coef: number;
}

interface PresetTemplate {
  id: string;
  label: string;
  description: string;
  modules: { name: string; coef: number }[];
}

const PRESETS: PresetTemplate[] = [
  {
    id: 'droit-s1',
    label: 'القانون بالعربية S1 (7 وحدات)',
    description: 'النظام البيداغوجي الجديد أو القديم لكليات الحقوق FSJES',
    modules: [
      { name: 'المدخل لدراسة العلوم القانونية', coef: 1 },
      { name: 'المدخل لدراسة الشريعة الإسلامية', coef: 1 },
      { name: 'المدخل للعلوم السياسية', coef: 1 },
      { name: 'المدخل للعلاقات الدولية', coef: 1 },
      { name: 'مناهج العلوم القانونية والاجتماعية', coef: 1 },
      { name: 'مدخل للعلوم الاقتصادية والتدبير', coef: 1 },
      { name: 'اللغات الأجنبية / المهارات الحياتية (LT)', coef: 1 },
    ],
  },
  {
    id: 'droit-s2',
    label: 'القانون بالعربية S2 (7 وحدات)',
    description: 'مواد الأسدوس الثاني لشعبة القانون الخاص والعام',
    modules: [
      { name: 'النظرية العامة للالتزامات والعقود', coef: 1 },
      { name: 'القانون الجنائي العام', coef: 1 },
      { name: 'القانون الدستوري والأنظمة السياسية', coef: 1 },
      { name: 'التنظيم الإداري المغربي', coef: 1 },
      { name: 'القانون التجاري الأساسي', coef: 1 },
      { name: 'قانون الشغل / مدخل علم الاجتماع', coef: 1 },
      { name: 'اللغات والمهارات الرقمية (Power Skills)', coef: 1 },
    ],
  },
  {
    id: 'eco-s1',
    label: 'الاقتصاد والتدبير S1 (7 وحدات)',
    description: 'Sciences Économiques et Gestion - Semestre 1',
    modules: [
      { name: 'Microéconomie 1', coef: 1 },
      { name: 'Comptabilité Générale 1', coef: 1 },
      { name: 'Management 1', coef: 1 },
      { name: 'Statistique Descriptive', coef: 1 },
      { name: 'Analyse Mathématique', coef: 1 },
      { name: 'Introduction à l’Économie', coef: 1 },
      { name: 'Langues et Terminologie / Soft Skills', coef: 1 },
    ],
  },
  {
    id: 'sciences-s1',
    label: 'العلوم والتقنيات SMIA/SMP (6 وحدات)',
    description: 'كليات العلوم FS وكليات العلوم والتقنيات FST',
    modules: [
      { name: 'Analyse 1', coef: 1 },
      { name: 'Algèbre 1', coef: 1 },
      { name: 'Mécanique du Point', coef: 1 },
      { name: 'Thermodynamique 1', coef: 1 },
      { name: 'Informatique / Algorithmique', coef: 1 },
      { name: 'Langues & Méthodologie', coef: 1 },
    ],
  },
  {
    id: 'english-s1',
    label: 'الدراسات الإنجليزية S1 (7 وحدات)',
    description: 'English Studies - FLSH Morocco',
    modules: [
      { name: 'Reading Comprehension & Précis 1', coef: 1 },
      { name: 'Grammar 1', coef: 1 },
      { name: 'Paragraph Writing', coef: 1 },
      { name: 'Spoken English', coef: 1 },
      { name: 'Study Skills & Guided Reading', coef: 1 },
      { name: 'Introduction to Culture', coef: 1 },
      { name: 'Langue Étrangère / Soft Skills', coef: 1 },
    ],
  },
  {
    id: 's5-s6',
    label: 'الفصل الخامس أو السادس S5/S6 (6 وحدات)',
    description: 'مسالك التخصص ونهاية الإجازة',
    modules: [
      { name: 'الوحدة التخصصية 1', coef: 1 },
      { name: 'الوحدة التخصصية 2', coef: 1 },
      { name: 'الوحدة التخصصية 3', coef: 1 },
      { name: 'الوحدة التخصصية 4', coef: 1 },
      { name: 'الوحدة التخصصية 5', coef: 1 },
      { name: 'مشروع نهاية الدراسة (PFE) / وحدة المهارات', coef: 1 },
    ],
  },
];

const STORAGE_KEY = 'exammaroc_lmd_calc_v1';

const FAQS = [
  {
    question: 'كيف يتم حساب معدل الفصل الجامعي بالمغرب (Système LMD)؟',
    answer: 'يتم حساب معدل الفصل عبر جمع نقط جميع الوحدات (Modules) مضروبة في معاملاتها ثم قسمة المجموع على عدد الوحدات (أو مجموع المعاملات). إذا كانت جميع الوحدات بنفس المعامل (1)، فالمعدل هو مجموع النقط مقسوم على عدد الوحدات.',
  },
  {
    question: 'ما هي نقطة المعاوضة (Compensation) وما هي النقطة الموجبة للرسوب (Note Éliminatoire)؟',
    answer: 'تستوفى الوحدة تلقائياً بنقطة 10/20 فأكثر. وإذا كانت النقطة أقل من 10 ولكنها تساوي أو تفوق عتبة المعاوضة (5/20 في أغلب كليات الحقوق والآداب والعلوم، أو 7/20 في بعض المسالك التقنية وFST)، يمكن تعويضها بوحدة أخرى تفوق 10 بشرط أن يساوي المعدل العام للفصل 10/20 فأكثر.',
  },
  {
    question: 'متى تُطبّق المعاوضة السنوية بين فصلين (S1+S2 أو S3+S4)؟',
    answer: 'إذا لم يستوفِ الطالب الفصل الأول بمعدل 10/20، يمكن استيفاؤه بالمعاوضة السنوية إذا كان مجموع معدل الفصلين مقسوماً على 2 يساوي أو يفوق 10/20، بشرط عدم وجود أي وحدة تقل نقطتها عن النقطة الموجبة للرسوب (5/20 أو 7/20 حسب الملف الوصفي للشعبة).',
  },
  {
    question: 'ما هي الميزات الجامعية (Mentions) المعتمدة في كشف النقط المغربي؟',
    answer: 'من 10 إلى 11.99: مقبول (Passable) · من 12 إلى 13.99: مستحسن (Assez Bien) · من 14 إلى 15.99: حسن (Bien) · من 16 إلى 20: حسن جداً (Très Bien).',
  },
];

function getMention(avg: number): { ar: string; fr: string; color: string } {
  if (avg >= 16) return { ar: 'حسن جداً', fr: 'Très Bien', color: 'text-emerald-700' };
  if (avg >= 14) return { ar: 'حسن', fr: 'Bien', color: 'text-blue-700' };
  if (avg >= 12) return { ar: 'مستحسن', fr: 'Assez Bien', color: 'text-indigo-700' };
  if (avg >= 10) return { ar: 'مقبول', fr: 'Passable', color: 'text-teal-700' };
  return { ar: 'غير مستوفى', fr: 'Non Validé', color: 'text-rose-700' };
}

export default function GpaCalculatorPage() {
  const [modules, setModules] = useState<ModuleRow[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return PRESETS[0].modules.map((m, idx) => ({
      id: `m-${idx}`,
      name: m.name,
      grade: '',
      coef: m.coef,
    }));
  });

  const [elimThreshold, setElimThreshold] = useState<number>(5);
  const [pairedSemesterGrade, setPairedSemesterGrade] = useState<string>('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(modules));
    } catch {
      // ignore
    }
  }, [modules]);

  const applyPreset = (preset: PresetTemplate) => {
    setModules(
      preset.modules.map((m, idx) => ({
        id: `m-${Date.now()}-${idx}`,
        name: m.name,
        grade: '',
        coef: m.coef,
      }))
    );
  };

  const handleGradeChange = (id: string, val: string) => {
    const normalized = val.replace(',', '.');
    if (normalized === '' || (/^\d{0,2}(\.\d{0,2})?$/.test(normalized) && parseFloat(normalized) <= 20)) {
      setModules((prev) => prev.map((m) => (m.id === id ? { ...m, grade: normalized } : m)));
    }
  };

  const handleNameChange = (id: string, val: string) => {
    setModules((prev) => prev.map((m) => (m.id === id ? { ...m, name: val } : m)));
  };

  const handleCoefChange = (id: string, coef: number) => {
    setModules((prev) =>
      prev.map((m) => (m.id === id ? { ...m, coef: Math.max(1, Math.min(5, coef)) } : m))
    );
  };

  const addModule = () => {
    if (modules.length >= 10) return;
    setModules((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, name: `الوحدة ${prev.length + 1}`, grade: '', coef: 1 },
    ]);
  };

  const removeModule = (id: string) => {
    if (modules.length <= 2) return;
    setModules((prev) => prev.filter((m) => m.id !== id));
  };

  const resetGrades = () => {
    setModules((prev) => prev.map((m) => ({ ...m, grade: '' })));
    setPairedSemesterGrade('');
  };

  const analysis = useMemo(() => {
    let totalCoef = 0;
    let enteredCoef = 0;
    let enteredWeightedSum = 0;
    let pendingCoef = 0;
    let validatedCount = 0;
    let compensableCount = 0;
    let eliminatoryCount = 0;
    let pendingCount = 0;

    const evaluated = modules.map((m) => {
      const num = m.grade.trim() === '' ? null : parseFloat(m.grade);
      totalCoef += m.coef;

      if (num === null || Number.isNaN(num)) {
        pendingCoef += m.coef;
        pendingCount++;
        return { ...m, numeric: null as number | null, status: 'pending' as const };
      }

      enteredCoef += m.coef;
      enteredWeightedSum += num * m.coef;

      if (num >= 10) {
        validatedCount++;
        return { ...m, numeric: num, status: 'valid' as const };
      } else if (num >= elimThreshold) {
        compensableCount++;
        return { ...m, numeric: num, status: 'compensable' as const };
      } else {
        eliminatoryCount++;
        return { ...m, numeric: num, status: 'eliminated' as const };
      }
    });

    const currentAvg = enteredCoef > 0 ? enteredWeightedSum / enteredCoef : 0;
    const projectedSemesterAvg = totalCoef > 0 ? enteredWeightedSum / totalCoef : 0;
    const neededTotalPoints = totalCoef * 10 - enteredWeightedSum;
    const neededPerPending = pendingCoef > 0 ? neededTotalPoints / pendingCoef : null;

    // How many points short from 10.00 if all modules are entered
    const pointsMissingToTen = pendingCount === 0 ? Math.max(0, totalCoef * 10 - enteredWeightedSum) : 0;

    let overallStatus: 'waiting' | 'valid_full' | 'valid_comp' | 'rattrapage_needed' | 'annual_possible' = 'waiting';
    if (enteredCoef > 0) {
      if (pendingCount === 0) {
        if (eliminatoryCount === 0 && validatedCount === modules.length) {
          overallStatus = 'valid_full';
        } else if (eliminatoryCount === 0 && currentAvg >= 10) {
          overallStatus = 'valid_comp';
        } else {
          overallStatus = 'rattrapage_needed';
        }
      } else {
        overallStatus = 'waiting';
      }
    }

    const pairedNum = pairedSemesterGrade.trim() !== '' ? parseFloat(pairedSemesterGrade.replace(',', '.')) : null;
    const annualAvg =
      pairedNum !== null && !Number.isNaN(pairedNum) && enteredCoef > 0
        ? (projectedSemesterAvg + pairedNum) / 2
        : null;

    return {
      evaluated,
      totalCoef,
      enteredCoef,
      pendingCoef,
      pendingCount,
      validatedCount,
      compensableCount,
      eliminatoryCount,
      currentAvg,
      projectedSemesterAvg,
      neededPerPending,
      pointsMissingToTen,
      overallStatus,
      annualAvg,
      mention: getMention(pendingCount === 0 ? currentAvg : projectedSemesterAvg),
    };
  }, [modules, elimThreshold, pairedSemesterGrade]);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'الرئيسية', to: '/' },
    { label: 'حاسبة المعدل الجامعي والمعاوضة LMD' },
  ];

  const canonicalUrl = 'https://www.exammaroc.online/calcul-moyenne-lmd';

  const webAppSchema = {
    '@type': 'WebApplication',
    name: 'حاسبة المعدل الجامعي ونقطة المعاوضة بالمغرب LMD',
    url: canonicalUrl,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'All',
    inLanguage: ['ar-MA', 'fr-MA'],
    description:
      'أداة مجانية لحساب معدل الفصل الجامعي بالجامعات المغربية، التحقق من استيفاء الوحدات والمعاوضة، ومعرفة النقطة المطلوبة في الدورة الاستدراكية.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'MAD',
    },
  };

  return (
    <>
      <SEO
        title="حاسبة المعدل الجامعي المغرب LMD ونقطة المعاوضة والاستدراكية | ExamMaroc"
        description="احسب معدل الفصل الجامعي (S1-S6) في الجامعات المغربية، تحقق من استيفاء الوحدات والمعاوضة (Compensation)، واعرف النقطة اللازمة للنجاح في الاستدراكية مجاناً."
        canonical={canonicalUrl}
        keywords={[
          'حساب معدل الفصل الجامعي المغرب',
          'calcul moyenne semestre fac maroc',
          'حاسبة المعاوضة LMD المغرب',
          'كم يلزم للاستيفاء في الاستدراكية',
          'نقطة المعاوضة جامعة ابن زهر محمد الخامس',
          'حساب معدل الإجازة الأساسية المغرب',
          'validation module semestre maroc',
        ]}
        breadcrumbs={breadcrumbs.map((b) => ({
          name: b.label,
          url: b.to || canonicalUrl,
        }))}
        faqs={FAQS}
        jsonLd={webAppSchema}
      />

      <div className="container-academic py-6 sm:py-10">
        <Breadcrumbs items={breadcrumbs} />

        {/* Header */}
        <header className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-2xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5 max-w-3xl">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-blue-700">
                <Calculator className="h-4 w-4 shrink-0" />
                <span>أداة مجانية لطلبة الجامعات المغربية</span>
                <span aria-hidden="true">·</span>
                <span>نظام الإجازة LMD</span>
              </div>
              <h1 className="font-heading font-extrabold text-slate-900">
                حاسبة المعدل الجامعي، المعاوضة والاستدراكية بالمغرب
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-[1.7]">
                أدخل نقط وحداتك الحالية لتحصل فوراً على معدلك العام، حالة كل وحدة (مستوفاة، قابلة للمعاوضة، أو استدراكية إجبارية)، والنقطة الدقيقة التي تحتاجها في المواد المتبقية لاستيفاء الفصل بـ 10/20.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
              <Link
                to="/examens-corriges"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>نماذج مصححة للاستدراكية</span>
              </Link>
              <Link
                to="/guide-etudiant-maroc"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100 transition-colors"
              >
                <span>دليل المنحة والجامعة</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </div>
        </header>

        {/* Presets & Rules Config */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-base sm:text-lg font-bold text-slate-900">
                1. اختر نموذج شعبتك لملء المواد تلقائياً (أو عدّلها يدوياً):
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                تحفظ الحاسبة نقطك تلقائياً في متصفحك لمتابعة نتائجك في أي وقت.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="elim-rule" className="text-xs sm:text-sm font-semibold text-slate-700">
                النقطة الموجبة للرسوب:
              </label>
              <select
                id="elim-rule"
                value={elimThreshold}
                onChange={(e) => setElimThreshold(Number(e.target.value))}
                className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-bold text-slate-800 focus:border-blue-500 focus:outline-none"
              >
                <option value={5}>أقل من 5/20 (FSJES / FLSH / FS)</option>
                <option value={7}>أقل من 7/20 (FST / ENCG / مسالك خاصة)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-800 text-xs sm:text-sm font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </section>

        {/* Main 2-Column Workspace */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left/Primary Column: Modules Entry Table */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="font-heading text-base sm:text-lg font-bold text-slate-900">
                2. أدخل نقط الوحدات (على 20)
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetGrades}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" />
                  <span>مسح النقط</span>
                </button>
                <button
                  type="button"
                  onClick={addModule}
                  disabled={modules.length >= 10}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-bold hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4 shrink-0" />
                  <span>إضافة وحدة</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {analysis.evaluated.map((mod, idx) => {
                const statusInfo =
                  mod.status === 'valid'
                    ? { label: 'مستوفاة (V)', cls: 'text-emerald-700', Icon: CheckCircle2 }
                    : mod.status === 'compensable'
                    ? { label: 'للمعاوضة', cls: 'text-amber-700', Icon: AlertTriangle }
                    : mod.status === 'eliminated'
                    ? { label: 'استدراك إجباري', cls: 'text-rose-700', Icon: XCircle }
                    : { label: 'لم تُدخل بعد', cls: 'text-slate-400', Icon: Info };

                return (
                  <div
                    key={mod.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 sm:p-3.5 space-y-2.5 sm:space-y-0 sm:flex sm:items-center sm:gap-3"
                  >
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-400 tabular-nums">
                          وحدة {idx + 1}
                        </span>
                        <span className={`inline-flex items-center gap-1 text-xs font-bold ${statusInfo.cls}`}>
                          <statusInfo.Icon className="h-3.5 w-3.5 shrink-0" />
                          <span>{statusInfo.label}</span>
                        </span>
                      </div>
                      <input
                        type="text"
                        value={mod.name}
                        onChange={(e) => handleNameChange(mod.id, e.target.value)}
                        aria-label={`اسم الوحدة ${idx + 1}`}
                        className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm sm:text-base font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-28">
                        <label className="block text-xs text-slate-500 font-medium mb-0.5">
                          النقطة (/20)
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder="0 - 20"
                          value={mod.grade}
                          onChange={(e) => handleGradeChange(mod.id, e.target.value)}
                          aria-label={`نقطة ${mod.name}`}
                          className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-center font-mono font-bold text-base text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none"
                        />
                      </div>

                      <div className="w-20">
                        <label className="block text-xs text-slate-500 font-medium mb-0.5">
                          المعامل
                        </label>
                        <select
                          value={mod.coef}
                          onChange={(e) => handleCoefChange(mod.id, Number(e.target.value))}
                          aria-label={`معامل ${mod.name}`}
                          className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-center font-mono font-bold text-base text-slate-800 tabular-nums focus:border-blue-500 focus:outline-none"
                        >
                          {[1, 2, 3, 4].map((c) => (
                            <option key={c} value={c}>
                              ×{c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeModule(mod.id)}
                        disabled={modules.length <= 2}
                        title="حذف الوحدة"
                        aria-label="حذف الوحدة"
                        className="mt-5 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-rose-600 hover:border-rose-200 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Live LMD Results & Rattrapage Advisor */}
          <aside className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="font-heading text-lg font-bold text-slate-900">
                  النتيجة التحليلية للفصل
                </h2>
                <span className={`text-sm font-extrabold ${analysis.mention.color}`}>
                  {analysis.mention.ar} ({analysis.mention.fr})
                </span>
              </div>

              {/* Big Numeric Readout */}
              <div className="rounded-xl bg-slate-900 text-white p-5 text-center space-y-1.5">
                <span className="text-xs sm:text-sm text-slate-300 font-semibold block">
                  {analysis.pendingCount > 0 ? 'المعدل الحالي للمواد المدخلة' : 'المعدل العام للفصل'}
                </span>
                <div className="font-heading text-4xl sm:text-5xl font-black tabular-nums tracking-tight">
                  {analysis.enteredCoef > 0 ? analysis.currentAvg.toFixed(2) : '--.--'}
                  <span className="text-lg sm:text-xl font-bold text-slate-400 mr-1">/ 20</span>
                </div>
              </div>

              {/* Breakdown Grid */}
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <span className="block font-heading text-2xl font-black text-emerald-600 tabular-nums">
                    {analysis.validatedCount}
                  </span>
                  <span className="text-xs text-slate-600 font-semibold">وحدات مستوفاة (≥10)</span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <span className="block font-heading text-2xl font-black text-amber-600 tabular-nums">
                    {analysis.compensableCount}
                  </span>
                  <span className="text-xs text-slate-600 font-semibold">
                    قابلة للمعاوضة ({elimThreshold}–9.99)
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <span className="block font-heading text-2xl font-black text-rose-600 tabular-nums">
                    {analysis.eliminatoryCount}
                  </span>
                  <span className="text-xs text-slate-600 font-semibold">
                    رسوب موجِب للاستدراك (&lt;{elimThreshold})
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <span className="block font-heading text-2xl font-black text-blue-600 tabular-nums">
                    {analysis.pendingCount}
                  </span>
                  <span className="text-xs text-slate-600 font-semibold">وحدات في الانتظار</span>
                </div>
              </div>

              {/* Dynamic Rattrapage / Status Callout */}
              {analysis.overallStatus === 'valid_full' && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    <span>مبروك! الفصل مستوفى بالكامل (Validé)</span>
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed">
                    لقد نجحت في جميع الوحدات بنقطة تعادل أو تفوق 10/20 بميزة {analysis.mention.ar}.
                  </p>
                </div>
              )}

              {analysis.overallStatus === 'valid_comp' && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    <span>مستوفى بالمعاوضة (Validé par Compensation)</span>
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed">
                    معدلك العام يفوق 10/20 ولا توجد أي نقطة موجبة للرسوب (أقل من {elimThreshold}). وحداتك المعاوضة أصبحت مستوفاة نهائياً.
                  </p>
                </div>
              )}

              {analysis.overallStatus === 'rattrapage_needed' && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-950 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                    <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
                    <span>يلزمك اجتياز الدورة الاستدراكية</span>
                  </div>
                  {analysis.eliminatoryCount > 0 ? (
                    <p className="text-xs sm:text-sm text-rose-800 leading-relaxed">
                      لديك {analysis.eliminatoryCount} وحدة بنقطة تقل عن عتبة الرسوب ({elimThreshold}/20)، ما يمنع المعاوضة ويلزم استدراكها أولاً.
                    </p>
                  ) : (
                    <p className="text-xs sm:text-sm text-rose-800 leading-relaxed">
                      ينقصك <strong className="tabular-nums">{analysis.pointsMissingToTen.toFixed(2)}</strong> نقطة إجمالية للوصول إلى 10.00/20 في الفصل. ركّز على إعادة أضعف وحدة في الاستدراكية أو انتظر المعاوضة السنوية.
                    </p>
                  )}
                </div>
              )}

              {analysis.pendingCount > 0 && analysis.enteredCoef > 0 && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-950 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                    <Sparkles className="h-5 w-5 text-blue-600 shrink-0" />
                    <span>شحال خاصك تجيب في الوحدات المتبقية؟</span>
                  </div>
                  <p className="text-xs sm:text-sm text-blue-900 leading-relaxed">
                    لتحقيق معدل <strong>10.00/20</strong> في الفصل، يجب أن تحصل على معدل{' '}
                    <strong className="font-mono text-base tabular-nums text-blue-700">
                      {analysis.neededPerPending !== null
                        ? Math.max(0, analysis.neededPerPending).toFixed(2)
                        : '0.00'}
                      /20
                    </strong>{' '}
                    في الوحدات المتبقية ({analysis.pendingCount}).
                    {analysis.neededPerPending !== null && analysis.neededPerPending > 20 && (
                      <span className="block mt-1 text-rose-700 font-semibold">
                        ملاحظة: المعدل المطلوب يتجاوز 20؛ ستحتاج لتحسين إحدى الوحدات في الاستدراكية أو الاستفادة من المعاوضة السنوية.
                      </span>
                    )}
                  </p>
                </div>
              )}

              {/* Annual Compensation Simulator */}
              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <label htmlFor="paired-sem" className="block text-sm font-bold text-slate-800">
                  التحقق من المعاوضة السنوية (S1+S2 أو S3+S4):
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="paired-sem"
                    type="text"
                    inputMode="decimal"
                    placeholder="نقطة الفصل المقابل (مثلاً 11.25)"
                    value={pairedSemesterGrade}
                    onChange={(e) => {
                      const val = e.target.value.replace(',', '.');
                      if (val === '' || (/^\d{0,2}(\.\d{0,2})?$/.test(val) && parseFloat(val) <= 20)) {
                        setPairedSemesterGrade(val);
                      }
                    }}
                    className="flex-1 min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-base text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                  {analysis.annualAvg !== null && (
                    <div className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-center">
                      <span className="text-xs text-slate-500 block">المعدل السنوي</span>
                      <strong
                        className={`font-mono text-base font-black tabular-nums ${
                          analysis.annualAvg >= 10 && analysis.eliminatoryCount === 0
                            ? 'text-emerald-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {analysis.annualAvg.toFixed(2)}/20
                      </strong>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>

        <AdSlot />

        {/* FAQ Section */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
          <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-blue-600 shrink-0" />
            <span>الأسئلة الشائعة حول نظام النقط والمعاوضة بالجامعة المغربية</span>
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
