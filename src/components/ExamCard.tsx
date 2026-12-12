import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Download, Eye, Calendar, School, Layers, CheckCircle2, Sparkles, Image as ImageIcon, Star } from 'lucide-react';
import { EnrichedExam } from '../services/storageService';
import { BookmarkService } from '../services/bookmarkService';
import { detectExamFileType, ensureExamPrefix, formatProgramName } from '../utils/textFormatters';

interface ExamCardProps {
  exam: EnrichedExam;
  enriched?: EnrichedExam;
}

const SESSION_LABELS: Record<string, string> = {
  normale: 'دورة عادية',
  rattrapage: 'دورة الاستدراك',
  autre: 'أخرى',
};

export default function ExamCard({ exam, enriched }: ExamCardProps) {
  const item = enriched || exam;
  const uni = item._university;
  const prog = item._program;
  const fac = item._faculty;

  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setIsSaved(BookmarkService.isSaved(item.id));
    const handleUpdate = () => setIsSaved(BookmarkService.isSaved(item.id));
    window.addEventListener('exammaroc_bookmarks_updated', handleUpdate);
    return () => window.removeEventListener('exammaroc_bookmarks_updated', handleUpdate);
  }, [item.id]);

  const handleToggleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = BookmarkService.toggle(item.id);
    setIsSaved(next);
  };

  const detailUrl = `/examens/${item.slug}`;
  const fileInfo = detectExamFileType(item);
  const sessionLabel = SESSION_LABELS[item.session] || 'دورة عادية';

  return (
    <article
      itemScope
      itemType="https://schema.org/LearningResource"
      className="card-academic p-4 sm:p-5 lg:p-6 flex flex-col justify-between gap-4 group hover:border-blue-400 transition-all duration-200 min-w-0"
    >
      <div className="space-y-3 min-w-0">
        {/* Header with Title and Bookmark / Format Indicator */}
        <div className="flex items-start justify-between gap-2.5">
          <Link
            to={detailUrl}
            itemProp="name"
            className="font-heading font-bold text-slate-900 group-hover:text-blue-600 line-clamp-2 leading-snug transition-colors text-base sm:text-lg min-w-0"
          >
            {ensureExamPrefix(item.title)}
          </Link>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleBookmark}
              title={isSaved ? 'إزالة من المحفوظات' : 'حفظ في المفضلة'}
              aria-label={isSaved ? 'إزالة من المحفوظات' : 'حفظ في المفضلة'}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-all cursor-pointer ${
                isSaved
                  ? 'bg-amber-50 border-amber-300 text-amber-500 shadow-2xs'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-amber-500 hover:border-amber-200'
              }`}
            >
              <Star className={`h-4 w-4 ${isSaved ? 'fill-amber-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Clean Metadata Strip */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs sm:text-sm font-semibold">
          {item.correction_type === 'officiel' ? (
            <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-0.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              تصحيح رسمي موثق
            </span>
          ) : item.correction_type === 'propose' ? (
            <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-0.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              حل مقترح وعناصر إجابة
            </span>
          ) : (
            <span className="text-slate-600 bg-slate-100 rounded-lg px-2 py-0.5 font-medium">
              موضوع الامتحان فقط
            </span>
          )}

          {item.semester && (
            <span className="text-blue-700 bg-blue-50 border border-blue-200/60 rounded-lg px-2 py-0.5 font-bold">
              {item.semester}
            </span>
          )}

          <span className="inline-flex items-center gap-1 text-slate-600">
            <span>{sessionLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Calendar className="h-3.5 w-3.5 opacity-60 shrink-0" />
              {item.year}
            </span>
          </span>

          <span className="inline-flex items-center gap-1 font-bold text-slate-700">
            {fileInfo.isImages ? (
              <ImageIcon className="h-3.5 w-3.5 text-sky-600 shrink-0" />
            ) : (
              <FileText className="h-3.5 w-3.5 text-red-600 shrink-0" />
            )}
            <span>{fileInfo.badgeLabel}</span>
          </span>
        </div>

        {/* University, Faculty & Program info */}
        <div className="space-y-1 text-xs sm:text-sm text-slate-600 pt-0.5 min-w-0">
          {uni && (
            <p className="flex items-center gap-1.5 truncate">
              <School className="h-4 w-4 text-blue-500 shrink-0" />
              <span className="truncate font-semibold text-slate-800">{uni.name_ar}</span>
              {fac && <span className="text-slate-500 truncate">({fac.name_fr || fac.name_ar})</span>}
            </p>
          )}
          {prog && (
            <p className="flex items-center gap-1.5 truncate text-slate-600">
              <Layers className="h-4 w-4 text-purple-500 shrink-0" />
              <span className="truncate">
                {prog.name_fr ? `${prog.name_fr} (${formatProgramName(prog.name_ar)})` : formatProgramName(prog.name_ar)}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-1.5 text-slate-600 font-medium text-xs sm:text-sm shrink-0">
          <span className={`h-2 w-2 rounded-full ${fileInfo.isAvailable ? 'bg-emerald-500' : 'bg-slate-400'}`} aria-hidden="true" />
          <span>{fileInfo.isAvailable ? 'رابط مباشر مفحوص' : 'قيد المراجعة'}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={detailUrl}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 min-h-[44px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors text-sm whitespace-nowrap"
          >
            <Eye className="h-4 w-4 shrink-0" />
            <span>عرض</span>
          </Link>

          {item.source_url ? (
            <a
              href={item.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 min-h-[44px] font-bold text-white hover:bg-emerald-700 active:scale-95 transition-all shadow-2xs text-sm whitespace-nowrap"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>
                {fileInfo.isImages
                  ? 'تحميل الصور'
                  : fileInfo.isDoc
                  ? 'تحميل Word'
                  : fileInfo.isFolder
                  ? 'فتح المجلد'
                  : 'تحميل PDF'}
              </span>
            </a>
          ) : (
            <Link
              to={detailUrl}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 min-h-[44px] font-semibold text-slate-700 hover:bg-slate-100 transition-colors text-sm whitespace-nowrap"
            >
              <span>تفاصيل النموذج</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
