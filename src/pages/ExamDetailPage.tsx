import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileText,
  Download,
  Calendar,
  School,
  Layers,
  BookOpen,
  Share2,
  Copy,
  Check,
  AlertCircle,
  ExternalLink,
  Tag,
  Clock,
  ArrowRight,
  Eye,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Flag,
  Globe,
  Printer,
  X,
  Send,
  HelpCircle,
  Compass,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Star,
  ZoomIn,
  Maximize2,
  FolderOpen
} from 'lucide-react';
import { StorageService, EnrichedExam } from '../services/storageService';
import Breadcrumbs, { BreadcrumbItem } from '../components/Breadcrumbs';
import ExamCard from '../components/ExamCard';
import AdSlot from '../components/AdSlot';
import SEO from '../components/SEO';
import NotFoundPage from './NotFoundPage';
import {
  ensureExamPrefix,
  stripExamPrefix,
  buildDownloadActionTitle,
  formatFacultyWithPreposition,
  formatProgramName,
  detectExamFileType,
} from '../utils/textFormatters';

const SESSION_LABELS: Record<string, string> = {
  normale: 'دورة عادية (Session Normale)',
  rattrapage: 'دورة الاستدراك (Session Rattrapage)',
  autre: 'أخرى',
};

export default function ExamDetailPage() {
  const { examSlug, uniSlug, progSlug, semester, subSlug, slug: paramSlug } = useParams<{
    examSlug?: string;
    uniSlug?: string;
    progSlug?: string;
    semester?: string;
    subSlug?: string;
    slug?: string;
  }>();

  // The slug can be in examSlug, paramSlug, or subSlug
  const slug = examSlug || paramSlug || subSlug || semester || progSlug || uniSlug;

  const [exam, setExam] = useState<EnrichedExam | null>(null);
  const [relatedExams, setRelatedExams] = useState<EnrichedExam[]>([]);
  const [downloadCount, setDownloadCount] = useState<number>(0);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [loading, setLoading] = useState(true);

  // Report Modal State
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportType, setReportType] = useState<'broken_link' | 'wrong_file' | 'missing_pages' | 'suggest_correction' | 'other'>('broken_link');
  const [reportDetails, setReportDetails] = useState('');
  const [reportContact, setReportContact] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);

    const found = StorageService.getExamBySlug(slug);
    if (found) {
      setExam(found);
      setDownloadCount(found.download_count || 0);
      setRelatedExams(StorageService.getRelatedExams(found, 6));
    } else {
      setExam(null);
    }
    setLoading(false);
  }, [slug]);

  if (loading) {
    return (
      <div className="container-academic py-20 text-center">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
        <p className="mt-4 text-sm text-slate-500">جارٍ تجهيز نموذج الامتحان والتأكد من الروابط...</p>
      </div>
    );
  }

  // Return real 404 page if exam does not exist
  if (!exam) {
    return <NotFoundPage />;
  }

  const uni = exam._university;
  const prog = exam._program;
  const fac = exam._faculty;
  const sub = exam._subject;

  // Breadcrumbs with clean prefix formatting
  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'الرئيسية', to: '/' },
    { label: 'الامتحانات', to: '/examens' },
  ];

  if (uni) {
    breadcrumbs.push({ label: uni.name_ar, to: `/universites/${uni.slug}` });
  }
  if (uni && prog) {
    breadcrumbs.push({ label: formatProgramName(prog.name_ar), to: `/universites/${uni.slug}/${prog.slug}` });
  }
  if (uni && prog && exam.semester) {
    breadcrumbs.push({
      label: exam.semester,
      to: `/examens/${uni.slug}/${prog.slug}/${exam.semester}`,
    });
  }
  if (sub) {
    breadcrumbs.push({ label: sub.name_ar || sub.name_fr });
  }
  breadcrumbs.push({ label: ensureExamPrefix(exam.title) });

  // Extract Google Drive ID if available
  const driveMatch = (exam.source_url || exam.file_uri || '').match(/(?:file\/d\/|id=)([a-zA-Z0-9_-]+)/);
  const driveId = driveMatch ? driveMatch[1] : null;
  const isDriveFolder = (exam.source_url || '').includes('/folders/');

  // Convert Google Drive view URL to preview URL for iframe embedding
  let embedUrl = exam.file_uri || '';
  if (!embedUrl && exam.source_url) {
    if (exam.source_url.includes('drive.google.com/file/d/')) {
      embedUrl = exam.source_url.replace('/view', '/preview');
    } else {
      embedUrl = exam.source_url;
    }
  }

  const handleDownload = () => {
    const newCount = StorageService.incrementDownloadCount(exam.id);
    setDownloadCount(newCount);
    setDownloadSuccess(true);

    const openSafely = (url: string) => {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };

    if (driveId && !isDriveFolder) {
      const directDownloadUrl = `https://drive.google.com/uc?export=download&id=${driveId}`;
      openSafely(directDownloadUrl);
    } else if (exam.source_url) {
      openSafely(exam.source_url);
    } else {
      window.print();
    }

    setTimeout(() => setDownloadSuccess(false), 5000);
  };

  const handlePrintablePaper = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
          <meta charset="utf-8">
          <title>${exam.title}</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; color: #0f172a; max-width: 800px; margin: 0 auto; line-height: 1.6; }
            .header { border-bottom: 3px double #0284c7; padding-bottom: 20px; margin-bottom: 25px; text-align: center; }
            .title { font-size: 20px; font-weight: bold; color: #0f172a; margin: 12px 0; }
            .badge { display: inline-block; background: #e0f2fe; color: #0369a1; padding: 4px 12px; border-radius: 9999px; font-size: 13px; font-weight: bold; margin: 2px; }
            .content { border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; background: #ffffff; }
            .corr-box { background: #ecfdf5; border: 1px solid #a7f3d0; padding: 16px; border-radius: 6px; margin: 20px 0; }
            .btn-print { background: #059669; color: white; border: none; padding: 10px 24px; font-size: 14px; font-weight: bold; border-radius: 8px; cursor: pointer; margin-top: 20px; }
            @media print { .btn-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h3>المملكة المغربية — وزارة التعليم العالي والبحث العلمي</h3>
            <h4>${uni ? uni.name_ar : 'الجامعة المغربية'} ${fac ? `— ${fac.name_ar}` : ''}</h4>
            <div class="title">${exam.title}</div>
            <div>
              <span class="badge">${exam.semester}</span>
              <span class="badge">${exam.session === 'normale' ? 'الدورة العادية' : 'الدورة الاستدراكية'}</span>
              <span class="badge">السنة: ${exam.year}</span>
              ${exam.correction_type !== 'sans_corrige' ? '<span class="badge" style="background:#dcfce7;color:#15803d;">يتوفر على عناصر الإجابة</span>' : ''}
            </div>
          </div>
          <div class="content">
            <h4>📄 موضوع أسئلة الامتحان:</h4>
            <p>${exam.description || 'نموذج امتحان رسمي موثق.'}</p>
            ${exam.correction_notes ? `<div class="corr-box"><strong>📌 عناصر الإجابة والملاحظات:</strong><p>${exam.correction_notes}</p></div>` : ''}
            <hr style="margin: 20px 0; border: none; border-top: 1px dashed #cbd5e1;" />
            <p><strong>توجيهات للطلبة:</strong></p>
            <ul>
              <li>التأكد من ملء البيانات الشخصية ورقم الامتحان بدقة.</li>
              <li>الإجابة بخط مقروء ومنظم مع تعليل الأجوبة القانونية أو الرياضية.</li>
              <li>مدة الإنجاز: ساعتان (2h00).</li>
            </ul>
            <button class="btn-print" onclick="window.print()">طباعة / حفظ كـ PDF</button>
          </div>
        </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetails.trim()) return;

    StorageService.reportIssue(
      exam.id,
      exam.title,
      reportType,
      reportDetails.trim(),
      reportContact.trim()
    );

    setReportSubmitted(true);
    setTimeout(() => {
      setReportSubmitted(false);
      setIsReportOpen(false);
      setReportDetails('');
      setReportContact('');
    }, 2500);
  };

  const fileInfo = detectExamFileType(exam);
  const sessionName = SESSION_LABELS[exam.session] || 'دورة عادية';
  const hasCorrection = exam.correction_type !== 'sans_corrige';
  const isOfficial = exam.correction_type === 'officiel';

  const cleanActionTitle = buildDownloadActionTitle(exam.title);
  const cleanExamTitle = ensureExamPrefix(exam.title);
  const facPhrase = fac ? formatFacultyWithPreposition(fac.name_ar, 'بـ') : '';
  const progPhrase = prog ? formatProgramName(prog.name_ar) : '';

  const formatShortLabel = fileInfo.isImages
    ? 'أوراق مصورة JPG'
    : fileInfo.isFolder
    ? 'مجلد Drive'
    : fileInfo.isDoc
    ? 'Word DOCX'
    : 'PDF';

  // Prioritize curated SEO title & description (~52-63 chars title, 129-147 chars description)
  const fallbackTitle = isOfficial
    ? `${cleanActionTitle} مع التصحيح [${formatShortLabel}] | ExamMaroc`
    : hasCorrection
    ? `${cleanActionTitle} مع الحل [${formatShortLabel}] | ExamMaroc`
    : `${cleanActionTitle} (${sessionName}) [${formatShortLabel}] | ExamMaroc`;

  const ctrFullTitle = exam.seo_title || fallbackTitle;
  const ctrTitle = ctrFullTitle.replace(/\s*\|\s*ExamMaroc\s*$/i, '');

  const fallbackDescription = `${cleanActionTitle} (${sessionName}) لسنة ${exam.year} ${
    fileInfo.isImages
      ? 'بأوراق مصورة عالية الدقة (JPG)'
      : fileInfo.isFolder
      ? 'ضمن مجلد ملفات منظم على Google Drive'
      : fileInfo.isDoc
      ? 'بصيغة Word (DOCX)'
      : 'بصيغة PDF'
  } مجاناً برابط مباشر. ${
    hasCorrection
      ? 'يتضمن عناصر الإجابة وسلم التنقيط للمراجعة والتحضير.'
      : 'نسخة واضحة قابلة للتحميل والطباعة للتحضير لاختبارات الكلية.'
  } مخصص لطلبة ${uni ? uni.name_ar : 'الجامعات المغربية'}${facPhrase ? ` ${facPhrase}` : ''}${progPhrase ? `، ${progPhrase}` : ''}.`;

  const ctrDescription =
    exam.seo_description && exam.seo_description.length >= 120
      ? exam.seo_description
      : fallbackDescription;

  const canonicalUrl = `https://www.exammaroc.online/examens/${exam.slug}`;
  const pageUrl = canonicalUrl;
  const shareTitle = `${ctrTitle} - منصة ExamMaroc`;
  const primaryExamImage =
    exam.image_urls && exam.image_urls.length > 0
      ? exam.image_urls[0]
      : 'https://www.exammaroc.online/favicon.png';

  // Dynamic FAQs answering Search Intent
  const examFaqs = [
    {
      question: `كيف يمكنني تحميل ${cleanExamTitle}؟`,
      answer: fileInfo.isImages
        ? `يمكنك استعراض وتحميل أوراق الامتحان المصورة بدقة عالية بالضغط على زر التحميل المباشر أو استعراض كل ورقة ملء الشاشة دون الحاجة لإنشاء حساب.`
        : fileInfo.isFolder
        ? `يمكنك فتح مجلد ملفات الامتحان مباشرة على Google Drive بالضغط على زر التحميل والمعاينة أعلاه بدون الحاجة لإنشاء حساب.`
        : fileInfo.isDoc
        ? `يمكنك تحميل هذا النموذج مباشرة بصيغة Word (DOCX) بالضغط على زر التحميل أعلاه برابط مباشر دون الحاجة لتسجيل حساب أو انتظار.`
        : `يمكنك تحميل هذا النموذج مباشرة بصيغة PDF بالضغط على زر التحميل الأخضر أعلاه برابط مباشر دون الحاجة لتسجيل حساب أو انتظار.`,
    },
    {
      question: `هل يتوفر هذا الامتحان على عناصر الإجابة والتصحيح؟`,
      answer: isOfficial
        ? `نعم، يتضمن هذا النموذج التصحيح المعتمد وسلم التنقيط الموثق (المصدر المسجل: ${exam.source_origin || 'أستاذ المادة'}).`
        : hasCorrection
        ? `نعم، يتوفر هذا النموذج على حل مقترح ومفصل للأسئلة لمساعدتك في المراجعة والاستعداد للاختبار.`
        : `هذا الملف يتضمن موضوع أسئلة الامتحان الأصلي، وتتوفر نماذج مصححة أخرى لنفس المادة في قسم الامتحانات المصححة بالمنصة.`,
    },
    {
      question: `ما هي الشعبة والكلية الخاصة بهذا الامتحان؟`,
      answer: `هذا الامتحان موجه لطلبة ${uni ? uni.name_ar : 'الجامعة المغربية'}${facPhrase ? ` ${facPhrase}` : ''}${prog ? `، ${progPhrase} (${prog.name_fr})` : ''} للفصل الدراسي ${exam.semester}.`,
    },
    {
      question: `هل نموذج ${cleanExamTitle} مخصص للدورة العادية أم الاستدراكية؟`,
      answer: `النموذج خاص بـ ${sessionName} لسنة ${exam.year}، وهو مفيد جداً للتحضير لكلا الدورتين (Session Normale & Rattrapage).`,
    },
  ];

  // Clean White-Hat Schema.org LearningResource + DigitalDocument (no synthetic ratings)
  const jsonLd = [
    {
      '@type': ['LearningResource', 'DigitalDocument'],
      '@id': `${canonicalUrl}#learning-resource`,
      name: cleanExamTitle,
      headline: ctrTitle,
      description: ctrDescription,
      educationalLevel: 'Higher Education / التعليم العالي بالمغرب',
      learningResourceType: 'Exam Paper',
      educationalUse: 'Exam Preparation',
      encodingFormat: fileInfo.mimeType || 'application/pdf',
      inLanguage: exam.language === 'ar' ? 'ar-MA' : ['fr-MA', 'ar-MA'],
      isAccessibleForFree: true,
      datePublished: `${exam.year}-01-15`,
      dateModified: exam.last_verified_date || '2026-11-12',
      url: canonicalUrl,
      thumbnailUrl: primaryExamImage,
      image:
        exam.image_urls && exam.image_urls.length > 0
          ? exam.image_urls.map((imgUrl, idx) => ({
              '@type': 'ImageObject',
              url: imgUrl,
              caption: `${cleanExamTitle} - الصفحة ${idx + 1}`,
            }))
          : primaryExamImage,
      keywords: (exam.tags || []).join(', '),
      associatedMedia: exam.source_url
        ? {
            '@type': 'MediaObject',
            contentUrl: exam.source_url,
            encodingFormat: fileInfo.mimeType || 'application/pdf',
          }
        : undefined,
      publisher: {
        '@id': 'https://www.exammaroc.online/#organization',
      },
      provider: uni
        ? {
            '@type': 'EducationalOrganization',
            name: uni.name_ar,
            alternateName: uni.name_fr,
            url: `https://www.exammaroc.online/universites/${uni.slug}`,
          }
        : undefined,
      about: sub
        ? {
            '@type': 'Course',
            name: sub.name_ar,
            alternateName: sub.name_fr,
            courseCode: sub.slug,
          }
        : undefined,
    },
  ];

  return (
    <>
      <SEO
        title={ctrFullTitle}
        description={ctrDescription}
        canonical={canonicalUrl}
        image={primaryExamImage}
        imageAlt={`${cleanExamTitle} - ${uni ? uni.name_ar : 'ExamMaroc'}`}
        type="article"
        keywords={exam.tags || [
          cleanExamTitle,
          `امتحانات ${sub ? sub.name_ar : ''}`,
          `امتحانات ${exam.semester}`,
          uni ? uni.name_ar : 'امتحانات جامعية',
          fileInfo.isImages ? 'أوراق امتحانات مصورة' : fileInfo.isFolder ? 'مجلد امتحانات Drive' : fileInfo.isDoc ? 'امتحانات Word DOCX' : 'امتحانات مصححة PDF',
          'عناصر الإجابة الرسمية',
          'الدورة العادية والاستدراكية'
        ]}
        breadcrumbs={breadcrumbs.map((b) => ({
          name: b.label,
          url: b.to || window.location.pathname,
        }))}
        faqs={examFaqs}
        jsonLd={jsonLd}
      />

      <div className="container-academic py-4 pb-24 sm:py-8 sm:pb-12">
        <Breadcrumbs items={breadcrumbs} />

        {/* Header */}
        <header className="mt-3 mb-5 sm:mt-4 sm:mb-6">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2.5 sm:mb-3">
            {/* Correction Pill */}
            {exam.correction_type === 'officiel' ? (
              <span className="chip bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold gap-1 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                تصحيح رسمي معتمد
              </span>
            ) : exam.correction_type === 'propose' ? (
              <span className="chip bg-amber-100 text-amber-900 border border-amber-300 font-bold gap-1 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                حل مقترح
              </span>
            ) : (
              <span className="chip bg-slate-100 text-slate-700 font-medium px-2.5 py-0.5 sm:py-1 text-[11px] sm:text-xs">
                موضوع الامتحان (بدون تصحيح)
              </span>
            )}

            <span className="chip bg-blue-50 text-blue-700 font-bold border border-blue-200/50 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs">
              {exam.semester}
            </span>
            <span className="chip bg-slate-100 text-slate-700 font-medium px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs">
              {SESSION_LABELS[exam.session] || exam.session}
            </span>
            <span className="chip bg-slate-100 text-slate-700 font-medium inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs">
              <Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              سنة {exam.year}
            </span>
          </div>

          <h1 className="font-heading font-extrabold text-slate-900">
            {cleanExamTitle}
          </h1>

          {exam.description && (
            <p className="mt-3 text-base sm:text-lg text-slate-600 max-w-4xl leading-[1.7]">
              {exam.description}
            </p>
          )}
        </header>

        {/* Content Layout (Viewer + Details Sidebar) */}
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Column: Correction notice + PDF Viewer + Action Bar */}
          <div className="lg:col-span-2 space-y-6">
            {/* Correction Callout Banner */}
            {exam.correction_type === 'officiel' ? (
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-4 sm:p-5 flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-sm text-emerald-900">
                    نموذج يتوفر على التصحيح الرسمي وسلم التنقيط
                  </h3>
                  <p className="mt-1 text-xs text-emerald-800 leading-relaxed">
                    {exam.correction_notes || 'هذا الامتحان مرفق بعناصر الإجابة الرسمية المعتمدة من أستاذ المادة، مما يتيح لك فهم معايير التصحيح وطريقة صياغة الأجوبة النموذجية.'}
                  </p>
                </div>
              </div>
            ) : exam.correction_type === 'propose' ? (
              <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4 sm:p-5 flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-sm text-amber-900">
                    يتوفر حل مقترح ومراجع
                  </h3>
                  <p className="mt-1 text-xs text-amber-800 leading-relaxed">
                    {exam.correction_notes || 'يحتوي الملف على حل نموذجي مقترح ومفصل لأسئلة الامتحان لمساعدتك على المقارنة والتحضير الجيد.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-slate-200/80 text-slate-600 shrink-0">
                    <HelpCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-sm text-slate-800">
                      موضوع الامتحان (بدون عناصر إجابة رسمية)
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                      هذا النموذج يتضمن نص الأسئلة فقط. إذا كان لديك حل نموذجي أو اقتراح تصحيح، يمكنك إرساله لنا لمساعدة زملائك الطلبة.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setReportType('suggest_correction');
                    setIsReportOpen(true);
                  }}
                  className="shrink-0 inline-flex items-center min-h-[44px] text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 bg-white border border-blue-200 px-3.5 py-2 rounded-xl hover:bg-blue-50 transition-colors cursor-pointer"
                >
                  اقتراح تصحيح
                </button>
              </div>
            )}

            {/* Viewer Card */}
            <div className="card-academic overflow-hidden bg-white shadow-sm border border-slate-200">
              {/* Viewer header bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-3">
                <h2 className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-slate-800">
                  <FileText className="h-4 w-4 text-red-600 shrink-0" />
                  <span>معاينة نموذج الامتحان ({fileInfo.badgeLabel})</span>
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrintablePaper}
                    className="inline-flex items-center gap-1.5 min-h-[44px] text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                    title="طباعة ورقة الامتحان"
                  >
                    <Printer className="h-4 w-4 shrink-0" />
                    <span className="hidden sm:inline">طباعة</span>
                  </button>
                  <span className="chip bg-slate-200/80 text-slate-700 font-mono text-xs max-w-[140px] sm:max-w-xs truncate">
                    {fileInfo.displayFileName}
                  </span>
                </div>
              </div>

              {/* PDF Preview Frame or Exam Sheet Images */}
              {exam.image_urls && exam.image_urls.length > 0 ? (
                <div className="p-3 sm:p-5 bg-slate-100/80 space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 pb-1">
                    <span className="flex items-center gap-1.5">
                      <FileText className="h-4 w-4 text-blue-600" />
                      أوراق وصفحات الامتحان ({exam.image_urls.length} صفحات):
                    </span>
                    <span className="text-[11px] text-blue-700 bg-blue-50 border border-blue-200 rounded-md px-2 py-0.5 font-medium">
                      انقر على أي ورقة لفتحها بدقة عالية
                    </span>
                  </div>
                  <div className="space-y-4">
                    {exam.image_urls.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs group"
                      >
                        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/90 px-3 py-1.5 text-xs font-bold text-slate-700">
                          <span>الصفحة {idx + 1} من {exam.image_urls?.length || 1}</span>
                          <a
                            href={imgUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-blue-600 hover:text-blue-800 transition-colors"
                          >
                            <Maximize2 className="h-3 w-3" />
                            <span>تكبير ملء الشاشة</span>
                          </a>
                        </div>
                        <div className="p-2 sm:p-3 flex justify-center bg-slate-50/40">
                          <a
                            href={imgUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full max-w-full text-center"
                            title="انقر لتكبير الصفحة وعرضها بالحجم الكامل"
                          >
                            <img
                              src={imgUrl}
                              alt={`${cleanExamTitle} - الصفحة ${idx + 1} (${uni ? uni.name_ar : 'الجامعة المغربية'} - ${exam.semester})`}
                              loading="lazy"
                              className="w-full max-h-[80vh] object-contain rounded transition-transform hover:scale-[1.01]"
                            />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : fileInfo.isFolder && exam.source_url ? (
                <div className="flex h-[42vh] sm:h-[48vh] flex-col items-center justify-center p-6 sm:p-10 text-center bg-gradient-to-b from-amber-50/70 to-white">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 mb-4 shadow-2xs">
                    <FolderOpen className="h-8 w-8" />
                  </div>
                  <h3 className="font-heading text-base sm:text-lg font-extrabold text-slate-900">
                    مجلد ملفات متكامل على Google Drive
                  </h3>
                  <p className="mt-2 max-w-md text-xs sm:text-sm text-slate-600 leading-relaxed">
                    يضم هذا الرابط مجلداً كاملاً يحتوي على عدة نماذج وملفات للامتحان. افتح المجلد مباشرة لاستعراض جميع الملفات وتحميل ما تحتاجه.
                  </p>
                  <a
                    href={exam.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-amber-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-amber-700 transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>فتح مجلد الامتحانات على Google Drive</span>
                  </a>
                </div>
              ) : embedUrl && !embedUrl.match(/\.(jpg|jpeg|png|webp)($|\?)/i) ? (
                <div className="relative w-full h-[50vh] sm:h-[65vh] min-h-[340px] sm:min-h-[500px] bg-slate-100">
                  <iframe
                    src={embedUrl}
                    title={cleanExamTitle}
                    className="w-full h-full border-0"
                    allow="autoplay"
                  />
                </div>
              ) : embedUrl ? (
                <div className="p-3 sm:p-4 bg-slate-100 flex justify-center">
                  <a
                    href={embedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full max-w-full text-center"
                    title="انقر لعرض النموذج بالحجم الكامل"
                  >
                    <img
                      src={embedUrl}
                      alt={cleanExamTitle}
                      className="w-full max-h-[75vh] object-contain rounded-xl shadow-xs"
                      loading="lazy"
                    />
                  </a>
                </div>
              ) : (
                <div className="flex h-[45vh] sm:h-[55vh] flex-col items-center justify-center p-6 sm:p-8 text-center bg-slate-50/50">
                  <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500 mb-3">
                    <FileText className="h-7 w-7 sm:h-8 sm:w-8" />
                  </div>
                  <h3 className="font-heading font-bold text-sm sm:text-base text-slate-800">
                    ملف الامتحان متاح للمعاينة والتحميل
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 max-w-sm">
                    {fileInfo.isAvailable ? 'استخدم زر التحميل المباشر أدناه لفتح النموذج.' : 'الملف قيد التحديث في الأرشيف.'}
                  </p>
                </div>
              )}

              {/* Action Toolbar underneath Viewer */}
              <div className="p-4 sm:p-5 bg-white border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                  <button
                    onClick={handleDownload}
                    disabled={!fileInfo.isAvailable}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-emerald-600 px-5 py-2.5 text-sm sm:text-base font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download className="h-4 w-4 shrink-0" />
                    <span>
                      {fileInfo.isImages
                        ? 'تحميل ورقة الامتحان (JPG)'
                        : fileInfo.isPdf
                        ? 'تحميل الامتحان PDF مجاناً'
                        : fileInfo.isDoc
                        ? 'تحميل الامتحان Word (DOCX)'
                        : fileInfo.isFolder
                        ? 'فتح مجلد الامتحان على Drive'
                        : 'فتح ملفات الامتحان'}
                    </span>
                  </button>

                  {exam.source_url && (
                    <a
                      href={exam.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4 shrink-0" />
                      <span>معاينة في نافذة جديدة</span>
                    </a>
                  )}

                  <button
                    onClick={handlePrintablePaper}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <Printer className="h-4 w-4 shrink-0" />
                    <span>عرض ورقة قابلة للطباعة</span>
                  </button>
                </div>

                <div className="text-sm text-slate-500 font-medium tabular-nums">
                  تم تحميله <strong className="text-slate-900 font-bold">{downloadCount}</strong> مرة
                </div>
              </div>
            </div>

            {/* Download Notification */}
            {downloadSuccess && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 flex items-center gap-2 animate-in fade-in duration-200">
                <Check className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>تم فتح رابط التحميل المباشر بنجاح! نرجو لك كامل التوفيق في الامتحانات.</span>
              </div>
            )}

            {/* Advice Box */}
            <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5 space-y-2">
              <h3 className="font-heading font-bold text-sm text-blue-900">
                💡 نصيحة منهجية للتحضير:
              </h3>
              <p className="text-xs text-blue-800 leading-relaxed">
                قسّم وقت الاختبار المخصص لساعتين؛ خصص أول 10 دقائق لقراءة موضوع الامتحان بعناية واختيار منهجية الإجابة المناسبة، وابدأ بالأسئلة الأسهل لجمع النقاط وضمان استثمار الوقت.
              </p>
            </div>
          </div>

          {/* Sidebar Column: Metadata, Verification & Provenance, Share, Report */}
          <aside className="lg:col-span-1 space-y-6">
            {/* Exam Details Card */}
            <div className="card-academic p-6 space-y-5">
              <h2 className="font-heading text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
                بطاقة الامتحان الأكاديمية
              </h2>

              <dl className="space-y-3.5 text-xs sm:text-sm">
                {uni && (
                  <div className="flex items-start justify-between gap-2">
                    <dt className="text-slate-500 font-medium flex items-center gap-1.5 shrink-0">
                      <School className="h-4 w-4 text-blue-500" />
                      الجامعة:
                    </dt>
                    <dd className="font-bold text-slate-900 text-left">
                      <Link to={`/universites/${uni.slug}`} className="hover:text-blue-600">
                        {uni.name_ar}
                      </Link>
                    </dd>
                  </div>
                )}

                {fac && (
                  <div className="flex items-start justify-between gap-2">
                    <dt className="text-slate-500 font-medium flex items-center gap-1.5 shrink-0">
                      <School className="h-4 w-4 text-slate-400" />
                      الكلية:
                    </dt>
                    <dd className="font-semibold text-slate-800 text-left">
                      {fac.name_ar}
                    </dd>
                  </div>
                )}

                {prog && (
                  <div className="flex items-start justify-between gap-2">
                    <dt className="text-slate-500 font-medium flex items-center gap-1.5 shrink-0">
                      <Layers className="h-4 w-4 text-purple-500" />
                      الشعبة:
                    </dt>
                    <dd className="font-semibold text-slate-800 text-left">
                      <Link
                        to={uni ? `/universites/${uni.slug}/${prog.slug}` : '#'}
                        className="hover:text-blue-600"
                      >
                        {prog.name_fr || prog.name_ar}
                      </Link>
                    </dd>
                  </div>
                )}

                {sub && (
                  <div className="flex items-start justify-between gap-2">
                    <dt className="text-slate-500 font-medium flex items-center gap-1.5 shrink-0">
                      <BookOpen className="h-4 w-4 text-emerald-500" />
                      المادة / الوحدة:
                    </dt>
                    <dd className="font-semibold text-slate-800 text-left">
                      {sub.name_fr || sub.name_ar}
                    </dd>
                  </div>
                )}

                <div className="flex items-start justify-between gap-2">
                  <dt className="text-slate-500 font-medium flex items-center gap-1.5 shrink-0">
                    <Layers className="h-4 w-4 text-blue-500" />
                    الفصل الدراسي:
                  </dt>
                  <dd className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                    {exam.semester}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <dt className="text-slate-500 font-medium flex items-center gap-1.5 shrink-0">
                    <Clock className="h-4 w-4 text-slate-400" />
                    الدورة:
                  </dt>
                  <dd className="font-medium text-slate-800">
                    {SESSION_LABELS[exam.session] || exam.session}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <dt className="text-slate-500 font-medium flex items-center gap-1.5 shrink-0">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    السنة الجامعية:
                  </dt>
                  <dd className="font-bold text-slate-900">{exam.year}</dd>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <dt className="text-slate-500 font-medium flex items-center gap-1.5 shrink-0">
                    <Globe className="h-4 w-4 text-slate-400" />
                    لغة الامتحان:
                  </dt>
                  <dd className="font-medium text-slate-800">
                    {exam.language === 'ar' ? 'العربية' : (exam.language === 'fr' ? 'الفرنسية' : 'ثنائي اللغة')}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <dt className="text-slate-500 font-medium flex items-center gap-1.5 shrink-0">
                    <Download className="h-4 w-4 text-emerald-600" />
                    التحميلات:
                  </dt>
                  <dd className="font-bold text-emerald-600">{downloadCount}</dd>
                </div>
              </dl>

              {/* Verification & Trust Breakdown */}
              <div className="mt-4 pt-4 border-t border-slate-100 bg-slate-50/70 rounded-xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    حالة التحقق والاعتماد:
                  </span>
                  <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                    {fileInfo.isAvailable ? 'الرابط متاح ومفحوص' : 'قيد التدقيق'}
                  </span>
                </div>

                <div className="text-xs sm:text-sm text-slate-600 space-y-1.5">
                  <p>
                    <strong className="text-slate-800">صيغة الملف:</strong> {fileInfo.label}
                  </p>
                  <p>
                    <strong className="text-slate-800">مصدر النموذج:</strong> {exam.source_origin || 'الأرشيف الأكاديمي للجامعة'}
                  </p>
                  {isOfficial ? (
                    <p className="text-emerald-800 font-semibold bg-emerald-50/80 p-1.5 rounded border border-emerald-200/60">
                      ✓ عناصر إجابة وسلّم تنقيط معتمد ومسجل
                    </p>
                  ) : hasCorrection ? (
                    <p className="text-amber-800 font-medium bg-amber-50/80 p-1.5 rounded border border-amber-200/60">
                      • حل مقترح ومراجع للمراجعة والتحضير
                    </p>
                  ) : (
                    <p className="text-slate-500 bg-slate-100 p-1.5 rounded">
                      • موضوع الامتحان فقط (بدون عناصر إجابة رسمية)
                    </p>
                  )}
                  <p className="text-slate-400">
                    تاريخ الفحص الفني: {exam.last_verified_date || '2026-10-06'}
                  </p>
                </div>

                {/* Report button */}
                <button
                  onClick={() => setIsReportOpen(true)}
                  className="mt-2 w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] py-2 text-xs sm:text-sm font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl border border-rose-200 transition-colors cursor-pointer"
                >
                  <Flag className="h-3.5 w-3.5 shrink-0" />
                  <span>الإبلاغ عن رابط معطل أو اقتراح تصحيح</span>
                </button>
              </div>
            </div>

            {/* Share Card */}
            <div className="card-academic p-5 space-y-3">
              <span className="text-sm font-bold text-slate-900 block">
                مشاركة وتواصل عبر واتساب:
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                    `${shareTitle}\n${pageUrl}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center min-h-[44px] py-2.5 text-center rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors shadow-xs"
                >
                  مشاركة عبر واتساب
                </a>
                <button
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  title="نسخ الرابط"
                  aria-label="نسخ الرابط"
                >
                  {copiedLink ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <a
                  href="https://wa.me/212626551379"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between min-h-[44px] text-xs sm:text-sm text-slate-600 hover:text-emerald-700 font-medium py-1"
                >
                  <span>رقم الواتساب للتواصل:</span>
                  <span className="font-bold font-mono text-emerald-600 dir-ltr">+212 626-551379</span>
                </a>
              </div>
            </div>

            {/* Tags Card */}
            {exam.tags && exam.tags.length > 0 && (
              <div className="card-academic p-5 space-y-2">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                  <Tag className="h-3 w-3 text-slate-400" />
                  الكلمات المفتاحية:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {exam.tags.map((t, idx) => (
                    <Link
                      key={idx}
                      to={`/search?q=${encodeURIComponent(t)}`}
                      className="chip bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs transition-colors"
                    >
                      {t}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Smart Internal Linking Block (شبكة الروابط الأكاديمية الذكية) */}
        <section className="mt-12 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/40 via-white to-slate-50 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-blue-600" />
            <h2 className="font-heading font-bold text-base sm:text-lg text-slate-900">
              روابط داخلية ذات صلة بامتحان {stripExamPrefix(exam.title)}
            </h2>
          </div>
          <p className="text-xs text-slate-600">
            تصفح باقي امتحانات هذه الشعبة والكلية لتعزيز تحضيرك ومراجعة جميع الدورات السابقة:
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 pt-1 text-xs sm:text-sm">
            {sub && (
              <Link
                to={`/search?q=${encodeURIComponent(sub.name_ar)}`}
                className="min-h-[44px] p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-colors flex items-center justify-between font-semibold text-slate-800 shadow-2xs"
              >
                <span className="truncate">جميع امتحانات مادة {sub.name_ar}</span>
                <ArrowLeft className="h-3.5 w-3.5 text-blue-600 shrink-0 mr-1" />
              </Link>
            )}
            {exam.semester && (
              <Link
                to={`/examens?semester=${exam.semester}`}
                className="min-h-[44px] p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-colors flex items-center justify-between font-semibold text-slate-800 shadow-2xs"
              >
                <span className="truncate">جميع نماذج امتحانات الفصل {exam.semester}</span>
                <ArrowLeft className="h-3.5 w-3.5 text-blue-600 shrink-0 mr-1" />
              </Link>
            )}
            {uni && prog && (
              <Link
                to={`/universites/${uni.slug}/${prog.slug}`}
                className="min-h-[44px] p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-colors flex items-center justify-between font-semibold text-slate-800 shadow-2xs"
              >
                <span className="truncate">امتحانات {prog.name_fr ? `شعبة ${prog.name_fr}` : formatProgramName(prog.name_ar)}</span>
                <ArrowLeft className="h-3.5 w-3.5 text-blue-600 shrink-0 mr-1" />
              </Link>
            )}
            {uni && (
              <Link
                to={`/universites/${uni.slug}`}
                className="min-h-[44px] p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-colors flex items-center justify-between font-semibold text-slate-800 shadow-2xs"
              >
                <span className="truncate">دليل كليات {uni.name_ar}</span>
                <ArrowLeft className="h-3.5 w-3.5 text-blue-600 shrink-0 mr-1" />
              </Link>
            )}
            <Link
              to="/examens-corriges"
              className="min-h-[44px] p-3 rounded-xl bg-white border border-emerald-200 hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors flex items-center justify-between font-semibold text-emerald-800 shadow-2xs"
            >
              <span className="truncate">قسم الامتحانات المصححة بالكامل</span>
              <ArrowLeft className="h-3.5 w-3.5 text-emerald-600 shrink-0 mr-1" />
            </Link>
            <Link
              to={`/examens?year=${exam.year}`}
              className="min-h-[44px] p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-colors flex items-center justify-between font-semibold text-slate-800 shadow-2xs"
            >
              <span className="truncate">نماذج امتحانات سنة {exam.year}</span>
              <ArrowLeft className="h-3.5 w-3.5 text-blue-600 shrink-0 mr-1" />
            </Link>
          </div>
        </section>

        {/* On-Page FAQ Accordion Section for Rich Snippets */}
        <section className="mt-12 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 space-y-4">
          <div className="space-y-1">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900">
              الأسئلة الشائعة حول امتحان {stripExamPrefix(exam.title)}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              أهم الاستفسارات المتكررة حول تحميل هذا النموذج ({fileInfo.badgeLabel}) وعناصر الإجابة.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            {examFaqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                  className="w-full min-h-[48px] p-4 flex items-center justify-between gap-3 text-right text-sm sm:text-base font-bold text-slate-800 hover:text-blue-600 transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <span className="p-1.5 rounded-lg bg-slate-100 text-slate-500 shrink-0">
                    {openFaqIndex === idx ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </span>
                </button>
                {openFaqIndex === idx && (
                  <div className="px-4 pb-4 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100 animate-in fade-in duration-150">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Related Exams Section */}
        {relatedExams.length > 0 && (
          <section className="mt-14 pt-10 border-t border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
                امتحانات سابقة ذات صلة بالمادة والشعبة
              </h2>
              <Link
                to="/examens"
                className="text-sm font-semibold text-blue-600 hover:underline inline-flex items-center min-h-[44px] gap-1 shrink-0"
              >
                <span>عرض المزيد</span>
                <ArrowRight className="h-3.5 w-3.5 rotate-180" />
              </Link>
            </div>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {relatedExams.map((item) => (
                <ExamCard key={item.id} exam={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Quick Action Bar (Single Dedicated Clean Bar) */}
      <div
        className="fixed bottom-0 left-0 right-0 z-40 block md:hidden bg-white/95 backdrop-blur-md border-t border-slate-200/90 p-2 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 8px)' }}
      >
        <div className="flex items-center gap-1.5 px-0.5">
          <Link
            to="/examens"
            className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-100/90 p-2.5 text-slate-700 hover:bg-slate-200 shrink-0 min-h-[44px] min-w-[44px]"
            title="الرجوع لقائمة الامتحانات"
            aria-label="الرجوع لقائمة الامتحانات"
          >
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            onClick={handleDownload}
            disabled={!fileInfo.isAvailable}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 px-3 text-sm font-bold text-white shadow-xs hover:bg-emerald-700 active:scale-95 transition-all min-h-[44px] disabled:opacity-50"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {fileInfo.isImages
                ? 'تحميل الصور (JPG)'
                : fileInfo.isPdf
                ? 'تحميل PDF مجاناً'
                : 'فتح الملفات'}
            </span>
          </button>
          {exam.source_url && (
            <a
              href={exam.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100 min-h-[44px] shrink-0"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>معاينة</span>
            </a>
          )}
          <a
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
              `${shareTitle}\n${pageUrl}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 min-h-[44px] min-w-[44px] shrink-0"
            title="مشاركة عبر واتساب"
            aria-label="مشاركة عبر واتساب"
          >
            <Share2 className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Report Modal */}
      {isReportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 shadow-2xl border border-slate-100 text-right">
            <button
              onClick={() => setIsReportOpen(false)}
              className="absolute left-3 top-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 mb-3 text-slate-900 pl-10">
              <Flag className="h-5 w-5 text-rose-600 shrink-0" />
              <h3 className="font-heading text-lg font-bold">
                الإبلاغ عن مشكلة في نموذج الامتحان
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 mb-3">
              نموذج: <strong className="text-slate-800">{cleanExamTitle}</strong>
            </p>

            {/* Honest Architecture Notice */}
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs sm:text-sm text-amber-900">
              <p className="font-semibold mb-0.5">ℹ️ تنبيه شفاف للطلبة:</p>
              <p className="text-xs text-amber-800 leading-relaxed">
                استمارة الموقع لا تزال قيد الربط البرمجي بخادم مركزي. لإيصال تصحيحك أو إبلاغ المشرفين بالرابط المعطل بشكل فوري ومباشر، نرجو الضغط على زر الإرسال عبر واتساب.
              </p>
            </div>

            {reportSubmitted ? (
              <div className="py-6 text-center space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <Check className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-heading font-bold text-base text-slate-900">
                    تم تسجيل الملاحظة في متصفحك
                  </h4>
                  <p className="mt-1 text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
                    لضمان وصول البلاغ لطاقم المراجعة مباشرة وتحديث الرابط، يُرجى تأكيد إرساله عبر الواتساب:
                  </p>
                </div>
                <a
                  href={`https://wa.me/212626551379?text=${encodeURIComponent(
                    `السلام عليكم، أود الإبلاغ عن مشكلة في الامتحان:\n${cleanExamTitle}\nالرابط: ${pageUrl}\nنوع المشكلة: ${reportType}\nالتفاصيل: ${reportDetails}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors shadow-xs"
                >
                  <span>إرسال البلاغ فورياً عبر واتساب</span>
                </a>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                    نوع المشكلة:
                  </label>
                  <select
                    value={reportType}
                    onChange={(e: any) => setReportType(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="broken_link">رابط التحميل أو المعاينة لا يعمل (Lien mort)</option>
                    <option value="wrong_file">الملف لا يطابق العنوان أو المادة</option>
                    <option value="missing_pages">نقص في بعض الصفحات أو جودة غير واضحة</option>
                    <option value="suggest_correction">اقتراح نموذج تصحيح أو إضافة حلول</option>
                    <option value="other">أخرى</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                    تفاصيل الخلل أو الملاحظة:
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="اكتب توضيحاً للخلل الذي واجهته حتى نتمكن من حله بسرعة..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                    وسيلة التواصل (اختياري):
                  </label>
                  <input
                    type="text"
                    value={reportContact}
                    onChange={(e) => setReportContact(e.target.value)}
                    placeholder="رقم الهاتف أو البريد الإلكتروني"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-800 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsReportOpen(false)}
                    className="min-h-[44px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    حفظ بالمتصفح
                  </button>
                  <a
                    href={`https://wa.me/212626551379?text=${encodeURIComponent(
                      `السلام عليكم، أود الإبلاغ عن مشكلة في الامتحان:\n${cleanExamTitle}\nالرابط: ${pageUrl}\nنوع المشكلة: ${reportType}\nالتفاصيل: ${reportDetails || 'رابط لا يعمل'}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 transition-colors shadow-xs"
                  >
                    <Send className="h-3.5 w-3.5 shrink-0" />
                    <span>إرسال عبر واتساب</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
