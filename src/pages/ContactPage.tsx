import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, CheckCircle2, Send } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import AdSlot from '../components/AdSlot';
import SEO from '../components/SEO';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') || '';
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: initialSubject ? `طلب نماذج مادة: ${initialSubject}` : '',
    message: initialSubject
      ? `السلام عليكم، أرجو إضافة نماذج امتحانات وملخصات لمادة ${initialSubject} في الأرشيف.`
      : '',
  });

  useEffect(() => {
    const paramSub = searchParams.get('subject');
    if (paramSub) {
      setFormData((prev) => ({
        ...prev,
        subject: `طلب نماذج مادة: ${paramSub}`,
        message:
          prev.message ||
          `السلام عليكم، أرجو إضافة نماذج امتحانات وملخصات لمادة ${paramSub} في الأرشيف.`,
      }));
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <>
      <SEO
        title="اتصل بنا - تواصل مع فريق ExamMaroc"
        description="تواصل مع فريق منصة ExamMaroc لأي استفسار أو ملاحظة أو طلب خاص بحقوق النشر أو اقتراح إضافة امتحانات جديدة."
        canonical="https://www.exammaroc.online/contact"
        breadcrumbs={[
          { name: 'الرئيسية', url: '/' },
          { name: 'اتصل بنا', url: '/contact' },
        ]}
      />

      <div className="container-academic py-8 max-w-2xl">
        <Breadcrumbs
          items={[
            { label: 'الرئيسية', to: '/' },
            { label: 'اتصل بنا' },
          ]}
        />

        <header className="mt-4 mb-6">
          <h1 className="font-heading font-extrabold text-slate-900">
            اتصل بنا
          </h1>
          <p className="mt-2 text-base text-slate-600">
            يسعدنا تواصلك معنا لأي استفسار أو اقتراح أو ملاحظة بخصوص الامتحانات المنشورة.
          </p>
        </header>

        {/* WhatsApp Direct Contact Box */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs sm:text-sm font-bold text-emerald-950 block">تواصل مباشر عبر واتساب (WhatsApp):</span>
            <a
              href="https://wa.me/212626551379"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-emerald-700 text-lg hover:underline dir-ltr inline-flex items-center min-h-[44px] font-mono"
            >
              +212 626-551379
            </a>
            <p className="text-xs sm:text-sm text-emerald-800">
              متاح للرد على استفسارات الطلبة واستقبال نماذج الامتحانات والتصحيحات.
            </p>
          </div>
          <a
            href="https://wa.me/212626551379"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors shadow-xs shrink-0 inline-flex items-center gap-1.5"
          >
            <span>مراسلة عبر واتساب</span>
          </a>
        </div>

        {submitted ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm sm:text-base text-amber-950 space-y-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-amber-600 shrink-0" />
              <h3 className="font-bold text-base sm:text-lg">تم تجهيز نص رسالتك</h3>
            </div>
            <p className="text-sm text-amber-900 leading-[1.7]">
              تنبيه صادق: هذه المنصة غير متصلة بخادم إرسال آلي خلفي حتى الآن، لذا لم يتم إرسال الرسالة لأي بريد إلكتروني. لضمان وصول استفسارك أو نموذج الامتحان فورياً لمشرفي المنصة، يرجى الضغط على الزر أدناه لإرسال نص رسالتك مباشرة عبر تطبيق واتساب:
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={`https://wa.me/212626551379?text=${encodeURIComponent(
                  `السلام عليكم، رسالة من موقع ExamMaroc:\nالاسم: ${formData.name}\nالبريد: ${formData.email}\nالموضوع: ${formData.subject}\nالرسالة: ${formData.message}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors shadow-xs"
              >
                <Send className="h-4 w-4" />
                <span>إرسال نص الرسالة عبر واتساب الآن</span>
              </a>
              <button
                onClick={() => setSubmitted(false)}
                className="min-h-[44px] text-sm font-semibold text-slate-600 hover:text-slate-900 px-4 py-2 rounded-xl hover:bg-amber-100 cursor-pointer"
              >
                تعديل الرسالة
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card-academic p-5 sm:p-8 space-y-4 bg-white">
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 text-xs sm:text-sm text-blue-900 leading-relaxed">
              <strong>توضيح تقني:</strong> نظراً لعدم ربط استمارة الموقع بخادم خلفي لاستقبال المراسلات بعد، فإن إرسال الرسالة سيتيح لك تحويلها مباشرة إلى رقم الواتساب المعتمد لضمان وصولها والرد عليها دون وسيط.
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                الاسم الكامل *
              </label>
              <input
                required
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="مثال: يوسف العلمي"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                البريد الإلكتروني *
              </label>
              <input
                required
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="example@domain.com"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                الموضوع
              </label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="استفسار، اقتراح نموذج، حقوق نشر..."
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                الرسالة *
              </label>
              <textarea
                required
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="اكتب رسالتك أو تفاصيل النموذج المقترح هنا..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base outline-none focus:border-blue-500 focus:bg-white resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm sm:text-base font-bold text-white shadow-sm hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>إرسال الرسالة</span>
            </button>
          </form>
        )}

        <AdSlot />
      </div>
    </>
  );
}
