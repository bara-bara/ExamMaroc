import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star, FileText, ArrowLeft, Trash2, BookOpen, School } from 'lucide-react';
import { StorageService, EnrichedExam } from '../services/storageService';
import { BookmarkService } from '../services/bookmarkService';
import Breadcrumbs, { BreadcrumbItem } from '../components/Breadcrumbs';
import ExamCard from '../components/ExamCard';
import SEO from '../components/SEO';

export default function SavedExamsPage() {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const allExams = useMemo(() => StorageService.getExams(), []);

  useEffect(() => {
    setSavedIds(BookmarkService.getSavedExamIds());
    const handleUpdate = () => setSavedIds(BookmarkService.getSavedExamIds());
    window.addEventListener('exammaroc_bookmarks_updated', handleUpdate);
    return () => window.removeEventListener('exammaroc_bookmarks_updated', handleUpdate);
  }, []);

  const savedExams: EnrichedExam[] = useMemo(() => {
    return savedIds
      .map((id) => allExams.find((e) => e.id === id))
      .filter((e): e is EnrichedExam => Boolean(e));
  }, [savedIds, allExams]);

  const handleClearAll = () => {
    if (window.confirm('هل تريد مسح جميع الامتحانات المحفوظة من جهازك؟')) {
      savedIds.forEach((id) => BookmarkService.toggle(id));
    }
  };

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'الرئيسية', to: '/' },
    { label: 'الامتحانات المحفوظة (المفضلة)' },
  ];

  return (
    <>
      <SEO
        title="امتحاناتي المحفوظة (المفضلة) | ExamMaroc"
        description="قائمتك الخاصة بنماذج الامتحانات المحفوظة للوصول السريع والمراجعة على هاتفك."
        canonical="https://www.exammaroc.online/favoris"
        noindex={true}
      />

      <div className="container-academic py-6 sm:py-10 space-y-6">
        <Breadcrumbs items={breadcrumbs} />

        {/* Header */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200/60">
              <Star className="h-3.5 w-3.5 fill-amber-400" />
              <span>المفضلة وحقيبة المراجعة</span>
            </div>
            <h1 className="font-heading font-extrabold text-slate-900">
              الامتحانات المحفوظة على جهازك ({savedExams.length})
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              نماذج الامتحانات التي قمت بحفظها بنجمة ⭐ للوصول السريع إليها أثناء التحضير دون الحاجة للبحث مجدداً.
            </p>
          </div>

          {savedExams.length > 0 && (
            <button
              onClick={handleClearAll}
              className="inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors self-start sm:self-auto cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>مسح كل المحفوظات</span>
            </button>
          )}
        </div>

        {/* Content */}
        {savedExams.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 sm:p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto shadow-2xs">
              <Star className="h-8 w-8 fill-amber-400/30" />
            </div>
            <h2 className="font-heading font-bold text-lg text-slate-900">
              لم تقم بحفظ أي نماذج امتحانات بعد
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto leading-[1.7]">
              عند تصفح أي امتحان، اضغط على زر النجمة ⭐ في بطاقة الامتحان لإضافته إلى حقيبتك الخاصة هنا وتسهيل المراجعة السريعة قبل الاختبارات.
            </p>
            <div className="pt-2">
              <Link
                to="/examens"
                className="inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-all shadow-xs"
              >
                <BookOpen className="h-4 w-4" />
                <span>تصفح بنك الامتحانات الآن</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {savedExams.map((exam) => (
              <ExamCard key={exam.id} exam={exam} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
