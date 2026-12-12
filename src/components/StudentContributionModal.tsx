import React, { useState, useEffect } from 'react';
import { UploadCloud, CheckCircle2, MessageCircle, X, School, BookOpen, Sparkles, Send } from 'lucide-react';

interface StudentContributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSubject?: string;
  defaultSemester?: string;
}

export default function StudentContributionModal({
  isOpen,
  onClose,
  defaultSubject = '',
  defaultSemester = 'S1',
}: StudentContributionModalProps) {
  const [university, setUniversity] = useState('');
  const [faculty, setFaculty] = useState('');
  const [subject, setSubject] = useState(defaultSubject);
  const [semester, setSemester] = useState(defaultSemester);
  const [year, setYear] = useState('2024');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (defaultSubject) setSubject(defaultSubject);
      if (defaultSemester) setSemester(defaultSemester);
    }
  }, [isOpen, defaultSubject, defaultSemester]);

  if (!isOpen) return null;

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `سلام عليكم، أريد المساهمة بنموذج امتحان جديد لمنصة ExamMaroc:\n\n` +
      `الجامعة: ${university || 'غير محدد'}\n` +
      `الكلية: ${faculty || 'غير محدد'}\n` +
      `المادة: ${subject || 'غير محدد'}\n` +
      `الفصل والسنة: ${semester} - ${year}\n` +
      `${notes ? `ملاحظات: ${notes}\n` : ''}\n` +
      `سأرسل صور/ملف الامتحان الآن.`
    );
    const link = document.createElement('a');
    link.href = `https://wa.me/212626551379?text=${text}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-3 left-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          title="إغلاق"
          aria-label="إغلاق النافذة"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="space-y-2 text-right mb-5 pl-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/60">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            <span>مساهمة طلابية تعاونية</span>
          </div>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
            شارك بنموذج امتحان كليتك لمساعدة زملائك
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            المنصة تكبر بمشاركات الطلبة! صوّر ورقة الامتحان بهاتفك وأرسلها إلينا لنوثقها وننشرها باسم كليتك مع عناصر الإجابة والتصحيح ليستفيد منها آلاف الطلبة.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleWhatsAppShare();
          }}
          className="space-y-4 text-right text-sm"
        >
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">الجامعة أو المدينة:</label>
            <input
              type="text"
              required
              placeholder="مثال: جامعة ابن زهر أكادير، جامعة محمد الخامس الرباط..."
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">الكلية أو المؤسسة:</label>
              <input
                type="text"
                required
                placeholder="مثال: FSJES, FLSH, FS, FST..."
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:bg-white focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">المادة أو الوحدة:</label>
              <input
                type="text"
                required
                placeholder="مثال: القانون الجنائي، Micro 1..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:bg-white focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">الفصل الدراسي:</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:bg-white focus:border-emerald-500 outline-none font-semibold"
              >
                {['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'Master', 'Doctorat'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">سنة الامتحان:</label>
              <input
                type="number"
                min="2018"
                max="2026"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:bg-white focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">ملاحظات أو اسم الأستاذ (اختياري):</label>
            <input
              type="text"
              placeholder="مثال: الدورة العادية، الأستاذ فلان، يتوفر على تصحيح..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] transition-all text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>إرسال الملف عبر واتساب مباشرة (+212 626-551379)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
