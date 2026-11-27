import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Download,
  CheckCircle2,
  XCircle,
  Sparkles,
  Search,
  BookOpen,
  ArrowLeft,
  GraduationCap,
  ShieldCheck,
  Eye,
  Zap,
  HelpCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { StorageService, EnrichedExam } from '../services/storageService';
import ExamCard from '../components/ExamCard';
import SEO from '../components/SEO';

const STUDOCU_FAQS = [
  {
    q: 'لماذا يُعد ExamMaroc أفضل بديل مغربي مجاني لمنصة Studocu؟',
    a: 'لأن Studocu تفرض اشتراكاً شهرياً مدفوعاً أو تشترط عليك رفع 5 وثائق ومستندات دراسية لمشاهدة صفحات الامتحانات، كما تقوم بتشويش وتعتيم (Blur) معظم الصفحات. في المقابل، ExamMaroc منصة مغربية مجانية 100% تتيح لك معاينة وتنزيل كامل صفحات الامتحان بصيغة PDF نقية ومباشرة دون أي مقابل وبدون حاجة للتسجيل.'
  },
  {
    q: 'هل جميع الامتحانات المتاحة مطابقة للمقررات الجامعية المغربية؟',
    a: 'نعم، 100% من الامتحانات المتوفرة هي نماذج أصلية ورسمية من امتحانات الدورة العادية والاستدراكية لكليات الحقوق والاقتصاد (FSJES)، العلوم والتقنيات (FST)، والآداب (FLSH) بالجامعات المغربية الـ 12 مع ذكر اسم الأستاذ والكلية والسنة الدراسية.'
  },
  {
    q: 'هل تتوفر الامتحانات مع التصحيح وسلم التنقيط المعتمد؟',
    a: 'نعم، معظم النماذج الأكثر طلباً في المحاسبة العامة، التحليل المالي، الاقتصاد الجزئي، وقوانين الالتزامات والعقود مرفقة بعناصر الإجابة الرسمية للأساتذة أو حلول مقترحة ومفصلة من متفوقين.'
  },
  {
    q: 'كيف يمكنني تنزيل ملف الامتحان بصيغة PDF مباشرة؟',
    a: 'ببساطة اضغط على أي نموذج امتحان، وستجد زر "تحميل PDF" وزر "معاينة مباشرة" للوثيقة فوراً دون أي صفحات وسيطة أو انتظار.'
  }
];

export default function StudocuAlternativePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDiscipline, setSelectedDiscipline] = useState<'all' | 'eco' | 'droit' | 'sciences' | 'master'>('all');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const allExams: EnrichedExam[] = useMemo(() => StorageService.getExams(), []);

  // Filter exams that match Studocu search intent or top demanded subjects
  const studocuExams = useMemo(() => {
    return allExams.filter((exam: EnrichedExam) => {
      const matchText = `${exam.title} ${exam.description || ''} ${exam._subject?.name_fr || ''} ${exam._subject?.name_ar || ''} ${exam._faculty?.name_fr || ''} ${exam.tags?.join(' ') || ''}`.toLowerCase();
      
      const isSearchMatch = !searchTerm || matchText.includes(searchTerm.toLowerCase());
      if (!isSearchMatch) return false;

      if (selectedDiscipline === 'eco') {
        return exam._program?.slug === 'economie-gestion' || matchText.includes('comptab') || matchText.includes('micro') || matchText.includes('macro') || matchText.includes('financ');
      }
      if (selectedDiscipline === 'droit') {
        return exam._program?.slug === 'droit-arabe' || matchText.includes('قانون') || matchText.includes('التزامات') || matchText.includes('جنائي');
      }
      if (selectedDiscipline === 'sciences') {
        return exam._program?.slug === 'sciences-smpc-smi' || matchText.includes('alg') || matchText.includes('ana') || matchText.includes('phys');
      }
      if (selectedDiscipline === 'master') {
        return exam.tags?.includes('مباراة الماستر') || exam.tags?.includes('Concours Master') || matchText.includes('master');
      }

      // Default: Prioritize exams with corrections and top subjects
      return true;
    });
  }, [allExams, searchTerm, selectedDiscipline]);

  const displayedExams = useMemo(() => studocuExams.slice(0, 18), [studocuExams]);

  return (
    <>
      <SEO
        title="بديل Studocu المغربي المجاني 100% | امتحانات جامعية وحلول PDF بدون اشتراك"
        description={`البديل المغربي الأول لمنصة Studocu: تصفح ونزّل ${allExams.length} نموذج امتحان مفحوص 100% من كليات المغرب (FSJES, FLSH) مع التصحيح مجاناً دون دفع أو رفع وثائق.`}
        keywords={['studocu maroc', 'بديل studocu', 'examens corriges fsjes studocu gratuit', 'تحميل امتحانات بدون اشتراك', 'امتحانات كليات الحقوق والاقتصاد المغرب']}
        canonical="https://www.exammaroc.online/studocu-maroc"
      />

      <div className="container-academic py-8 space-y-10">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-5 sm:p-10 border border-blue-900/40 shadow-xl">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/20 border border-blue-400/30 px-3.5 py-1 text-xs sm:text-sm font-bold text-blue-200">
              <Sparkles className="h-3.5 w-3.5 text-blue-400 shrink-0" />
              <span>البديل المغربي الحر والمجاني لمنصة Studocu</span>
            </div>

            <h1 className="font-heading font-black leading-tight">
              لا تدفع مقابل امتحاناتك الجامعية بعد اليوم!
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-[1.7]">
              منصة <strong>ExamMaroc</strong> توفر لطلبة الجامعات المغربية <strong>{allExams.length} نموذج امتحان موثق</strong> بروابط شغالة 100% بصيغ PDF وJPG ومجلدات Drive — <span className="text-emerald-400 font-bold">مجاناً 100% مدى الحياة</span> دون إجبارية رفع مستندات أو اشتراكات شهرية.
            </p>

            {/* Quick Stats Banner */}
            <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <span className="block text-xl sm:text-2xl font-black text-emerald-400 tabular-nums">100%</span>
                <span className="text-xs text-slate-300">مجاني بالكامل</span>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <span className="block text-xl sm:text-2xl font-black text-blue-400 tabular-nums">{allExams.length}</span>
                <span className="text-xs text-slate-300">امتحان موثق</span>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <span className="block text-xl sm:text-2xl font-black text-indigo-400 tabular-nums">0 وثيقة</span>
                <span className="text-xs text-slate-300">لا تشترط الرفع</span>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <span className="block text-xl sm:text-2xl font-black text-amber-400 tabular-nums">1 ثانية</span>
                <span className="text-xs text-slate-300">تحميل مباشر</span>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Comparison: ExamMaroc vs Studocu */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-xs">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <h2 className="font-heading text-lg sm:text-2xl font-black text-slate-900">
              مقارنة صريحة: لماذا يفضل الطلبة المغاربة ExamMaroc؟
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              تعرّف على الفارق الحقيقي بين المنصتين في الوصول للامتحانات الجامعية
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Studocu Card */}
            <div className="rounded-2xl border border-rose-200 bg-rose-50/30 p-5 space-y-3.5">
              <div className="flex items-center gap-2 pb-2 border-b border-rose-200/60">
                <XCircle className="h-5 w-5 text-rose-500 shrink-0" />
                <h3 className="font-bold text-slate-900 text-base">منصة Studocu</h3>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-700 leading-[1.7]">
                <li className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-rose-500 shrink-0 mt-1" />
                  <span>تفرض اشتراكاً شهرياً مدفوعاً بالعملة الصعبة لقراءة الحلول كاملة.</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-rose-500 shrink-0 mt-1" />
                  <span>تشترط رفع 5 إلى 10 وثائق خاصة بك للحصول على يوم واحد مجاني.</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-rose-500 shrink-0 mt-1" />
                  <span>تعتيم وتشويش الصفحات (Blur) بعد الصفحة الأولى لمنع القراءة.</span>
                </li>
                <li className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-rose-500 shrink-0 mt-1" />
                  <span>صعوبة في تصفية الامتحانات حسب الجامعات والكليات المغربية المحددة.</span>
                </li>
              </ul>
            </div>

            {/* ExamMaroc Card */}
            <div className="rounded-2xl border-2 border-emerald-500/40 bg-emerald-50/30 p-5 space-y-3.5 shadow-xs">
              <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-emerald-200/60">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                <h3 className="font-bold text-slate-900 text-base">منصة ExamMaroc (المغرب)</h3>
                <span className="mr-auto text-xs font-bold bg-emerald-600 text-white px-2.5 py-0.5 rounded-full">
                  الموصى بها
                </span>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-800 font-medium leading-[1.7]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                  <span><strong>مجانية 100% مدى الحياة:</strong> لا توجد أي خطط مدفوعة أو طلب بطاقات بنكية.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                  <span><strong>بدون اشتراط رفع وثائق:</strong> يمكنك تصفح وتنزيل أي ملف فوراً دون تسجيل.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                  <span><strong>معاينة كاملة ونقية:</strong> قراءة صفحات الامتحان كاملة والتصحيح دون أي تعتيم أو حجب.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                  <span><strong>تصنيف مغربي دقيق:</strong> هرمية واضحة (الجامعة · الكلية · الشعبة · الفصل الدراسي S1-S6 · الدورة).</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Filter and Search Bar */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg sm:text-2xl font-black text-slate-900">
                مستودع نماذج الامتحانات المصححة الأكثر طلباً
              </h2>
              <p className="text-sm text-slate-600">
                اختر تخصصك الأكاديمي أو ابحث باسم المادة أو الكلية
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="ابحث عن مادة، كلية، أستاذ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full min-h-[44px] pl-3 pr-9 py-2 rounded-xl border border-slate-300 text-base focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          {/* Discipline Switcher Tabs */}
          <div className="flex flex-wrap gap-2 pt-1">
            {[
              { id: 'all', label: 'جميع الامتحانات' },
              { id: 'eco', label: '📊 الاقتصاد والتدبير (FSJES)' },
              { id: 'droit', label: '⚖️ القانون باللغة العربية' },
              { id: 'sciences', label: '🔬 كليات العلوم والتقنيات (FST/FS)' },
              { id: 'master', label: '🎓 مباريات الماستر' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedDiscipline(tab.id as any)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  selectedDiscipline === tab.id
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Exams Grid */}
          {displayedExams.length > 0 ? (
            <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 pt-2">
              {displayedExams.map((exam: EnrichedExam) => (
                <ExamCard key={exam.id} exam={exam} />
              ))}
            </div>
          ) : (
            <div className="card-academic text-center py-12 px-4">
              <BookOpen className="h-10 w-10 text-slate-400 mx-auto mb-2" />
              <p className="text-base font-bold text-slate-700">لم يتم العثور على نماذج تطابق بحثك</p>
              <button
                onClick={() => { setSearchTerm(''); setSelectedDiscipline('all'); }}
                className="mt-3 inline-flex min-h-[44px] items-center px-4 py-2 rounded-xl text-sm text-blue-600 font-semibold hover:bg-blue-50 cursor-pointer"
              >
                إعادة ضبط الفلاتر
              </button>
            </div>
          )}

          {studocuExams.length > 18 && (
            <div className="text-center pt-4">
              <Link
                to="/examens"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-bold hover:bg-blue-600 transition-colors"
              >
                <span>تصفح باقي النماذج (+{studocuExams.length - 18} نموذج إضافي)</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          )}
        </section>

        {/* FAQs Section */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 space-y-4 shadow-xs">
          <div className="text-center max-w-2xl mx-auto mb-4">
            <h2 className="font-heading text-lg sm:text-2xl font-bold text-slate-900">
              الأسئلة الشائعة حول بديل Studocu في المغرب
            </h2>
          </div>

          <div className="space-y-2.5 max-w-3xl mx-auto">
            {STUDOCU_FAQS.map((faq, index) => {
              const isExpanded = expandedFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/50 overflow-hidden"
                >
                  <button
                    onClick={() => setExpandedFaq(isExpanded ? null : index)}
                    className="w-full min-h-[52px] flex items-center justify-between gap-3 p-4 text-right hover:bg-slate-100/60 transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-sm sm:text-base text-slate-900">
                      {faq.q}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-blue-600 shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 text-sm sm:text-base text-slate-600 leading-[1.7] border-t border-slate-200/60 pt-3 bg-white">
                      {faq.a}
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
