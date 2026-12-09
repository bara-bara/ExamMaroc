import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Mail, ShieldCheck, MessageCircle } from 'lucide-react';

const QUICK_LINKS = [
  { to: '/', label: 'الرئيسية' },
  { to: '/calcul-moyenne-lmd', label: 'حاسبة المعدل الجامعي LMD' },
  { to: '/qcm-entrainement', label: 'تدريبات QCM التفاعلية' },
  { to: '/guide-etudiant-maroc', label: 'دليل منحتي والسكن 2026' },
  { to: '/resumes-cours', label: 'ملخصات الدروس الجامعية' },
  { to: '/concours-recrutement-maroc', label: 'مباريات التوظيف' },
  { to: '/favoris', label: 'الامتحانات المحفوظة' },
  { to: '/studocu-maroc', label: 'بديل Studocu المجاني' },
  { to: '/examens-corriges', label: 'الامتحانات المصححة' },
  { to: '/examens-master-maroc', label: 'مباريات الماستر بالمغرب' },
  { to: '/examens/droit-arabe', label: 'امتحانات القانون بالعربية' },
  { to: '/examens/economie-gestion', label: 'امتحانات الاقتصاد والتدبير' },
  { to: '/examens/sciences-technologies', label: 'امتحانات العلوم والتقنيات' },
  { to: '/examens/etudes-anglaises', label: 'English Studies Exams' },
  { to: '/examens/etudes-islamiques', label: 'الدراسات الإسلامية S1' },
  { to: '/guide-convocation-examens', label: 'دليل استدعاء الامتحانات' },
  { to: '/universites', label: 'الجامعات الـ 12' },
  { to: '/etablissements', label: 'الكليات والمؤسسات' },
  { to: '/about', label: 'حول الموقع' },
  { to: '/contact', label: 'اتصل بنا والإبلاغ' },
  { to: '/privacy-policy', label: 'سياسة الخصوصية' },
];

const UNIVERSITIES_SEO = [
  { to: '/universites/ibn-zohr', label: 'جامعة ابن زهر (أكادير والجنوب)' },
  { to: '/universites/mohammed-v', label: 'جامعة محمد الخامس (الرباط)' },
  { to: '/universites/hassan-2', label: 'جامعة الحسن الثاني (الدار البيضاء)' },
  { to: '/universites/cadi-ayyad', label: 'جامعة القاضي عياض (مراكش)' },
  { to: '/universites/sidi-mohamed-ben-abdellah', label: 'جامعة سيدي محمد بن عبد الله (فاس)' },
  { to: '/universites/moulay-ismail', label: 'جامعة مولاي إسماعيل (مكناس)' },
  { to: '/universites/mohammed-premier', label: 'جامعة محمد الأول (وجدة والناظور)' },
  { to: '/universites/abdelmalek-essaadi', label: 'جامعة عبد المالك السعدي (طنجة وتطوان)' },
  { to: '/universites/ibn-tofail', label: 'جامعة ابن طفيل (القنيطرة)' },
  { to: '/universites/chouaib-doukkali', label: 'جامعة شعيب الدكالي (الجديدة)' },
  { to: '/universites/sultan-moulay-slimane', label: 'جامعة السلطان مولاي سليمان (بني ملال)' },
  { to: '/universites/hassan-premier', label: 'جامعة الحسن الأول (سطات)' },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50/90 mt-12 text-slate-600 pb-20 md:pb-0">
      <div className="container-academic py-10 sm:py-12 lg:py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shrink-0">
                <GraduationCap className="h-5 w-5 text-blue-400" />
              </span>
              <span className="font-heading text-xl font-bold text-slate-900">
                ExamMaroc
              </span>
            </div>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-sm">
              أكبر بنك رقمي لنماذج امتحانات الجامعات المغربية والموارد الأكاديمية المصححة بصيغة PDF مجاناً. منصة مستقلة لخدمة الطلبة والباحثين.
            </p>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>محتوى تعليمي موثّق ومفحوص الروابط</span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-heading text-base font-bold text-slate-900 mb-3">
              أقسام المنصة
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex items-center min-h-[44px] sm:min-h-[36px] py-1 hover:text-blue-600 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Universities directory for SEO */}
          <div>
            <h3 className="font-heading text-base font-bold text-slate-900 mb-3">
              الجامعات المغربية الـ 12
            </h3>
            <ul className="space-y-0.5 text-sm">
              {UNIVERSITIES_SEO.map((u) => (
                <li key={u.to}>
                  <Link
                    to={u.to}
                    className="flex items-center min-h-[44px] sm:min-h-[34px] py-1 hover:text-blue-600 transition-colors truncate"
                  >
                    <span className="truncate">{u.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Verification info */}
          <div className="space-y-3">
            <h3 className="font-heading text-base font-bold text-slate-900 mb-3">
              تواصل ومساعدة
            </h3>
            <a
              href="https://wa.me/212626551379"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] text-sm sm:text-base text-slate-700 hover:text-emerald-700 font-medium transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>واتساب:</span>
              <span className="font-bold font-mono text-emerald-700 dir-ltr">+212 626-551379</span>
            </a>
            <a
              href="mailto:contact@exammaroc.online"
              className="flex items-center gap-2 min-h-[44px] text-sm sm:text-base text-slate-700 hover:text-blue-600 font-medium transition-colors"
            >
              <Mail className="h-4 w-4 text-blue-500 shrink-0" />
              <span className="truncate">contact@exammaroc.online</span>
            </a>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-10 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <p>© {new Date().getFullYear()} ExamMaroc. جميع الحقوق محفوظة للطلاب المغاربة.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/privacy-policy" className="inline-flex items-center min-h-[44px] hover:text-slate-700">سياسة الخصوصية</Link>
            <Link to="/terms" className="inline-flex items-center min-h-[44px] hover:text-slate-700">شروط الاستخدام</Link>
            <Link to="/dmca" className="inline-flex items-center min-h-[44px] hover:text-slate-700">DMCA</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
