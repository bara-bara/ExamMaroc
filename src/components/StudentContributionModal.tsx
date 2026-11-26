import React, { useState } from 'react';
import { UploadCloud, CheckCircle2, MessageCircle, X, School, BookOpen, Sparkles, Send } from 'lucide-react';

interface StudentContributionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function StudentContributionModal({ isOpen, onClose }: StudentContributionModalProps) {
  const [university, setUniversity] = useState('');
  const [faculty, setFaculty] = useState('');
  const [subject, setSubject] = useState('');
  const [semester, setSemester] = useState('S1');
  const [year, setYear] = useState('2024');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `سلام عليكم، أريد المساهمة بنموذج امتحان جديد لمنصة ExamMaroc 🇲🇦:\n\n` +
      `🏛️ الجامعة: ${university || 'غير محدد'}\n` +
      `🏢 الكلية: ${faculty || 'غير محدد'}\n` +
      `📚 المادة: ${subject || 'غير محدد'}\n` +
      `📅 الفصل والسنة: ${semester} - ${year}\n` +
      `${notes ? `📌 ملاحظات: ${notes}\n` : ''}\n` +
      `سأرسل صور/ملف الامتحان الآن 📄.`
    );
    window.open(`https://wa.me/212626551379?text=${text}`, '_blank');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          title="إغلاق"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="space-y-2 text-right mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/60">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            <span>مساهمة طلابية تعاونية</span>
          </div>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
            شارك بنموذج امتحان كليتك لمساعدة زملائك
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            المنصة تكبر بمشاركات الطلبة! صوّر ورقة الامتحان بهاتفك وأرسلها إلينا لنوثقها وننشرها باسم كليتك مع عناصر الإجابة والتصحيح ليستفيد منها آلاف الطلبة.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleWhatsAppShare();
          }}
          className="space-y-3.5 text-right text-xs"
        >
          <div>
            <label className="block font-semibold text-slate-700 mb-1">الجامعة أو المدينة:</label>
            <input
              type="text"
              required
              placeholder="مثال: جامعة ابن زهر أكادير، جامعة محمد الخامس الرباط..."
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">الكلية أو المؤسسة:</label>
              <input
                type="text"
                required
                placeholder="مثال: FSJES, FLSH, FS, FST..."
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:bg-white focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">المادة أو الوحدة:</label>
              <input
                type="text"
                required
                placeholder="مثال: القانون الجنائي، Micro 1..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:bg-white focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">الفصل الدراسي:</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:bg-white focus:border-emerald-500 outline-none font-semibold"
              >
                {['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'Master', 'Doctorat'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">سنة الامتحان:</label>
              <input
                type="number"
                min="2018"
                max="2026"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:bg-white focus:border-emerald-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">ملاحظات أو اسم الأستاذ (اختياري):</label>
            <input
              type="text"
              placeholder="مثال: الدورة العادية، الأستاذ فلان، يتوفر على تصحيح..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] transition-all text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span>إرسال الملف عبر واتساب مباشرة (+212 626-551379)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
