import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layers, BookOpen, ArrowLeft, Calendar, FileText, AlertCircle } from 'lucide-react';
import { StorageService, EnrichedExam } from '../services/storageService';
import { University, Program } from '../data/initialData';
import Breadcrumbs from '../components/Breadcrumbs';
import ExamCard from '../components/ExamCard';
import AdSlot from '../components/AdSlot';
import SEO from '../components/SEO';

import NotFoundPage from './NotFoundPage';
import { formatProgramName, formatUniversityWithPreposition } from '../utils/textFormatters';

const SEMESTERS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];

export default function ProgramDetailPage() {
  const { uniSlug, progSlug } = useParams<{ uniSlug: string; progSlug: string }>();
  const [university, setUniversity] = useState<University | null>(null);
  const [program, setProgram] = useState<Program | null>(null);
  const [semesterCounts, setSemesterCounts] = useState<Record<string, number>>({});
  const [exams, setExams] = useState<EnrichedExam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uniSlug || !progSlug) return;
    setLoading(true);

    const uni = StorageService.getUniversityBySlug(uniSlug);
    if (uni) {
      setUniversity(uni);
      const prog = StorageService.getProgramBySlug(uni.slug, progSlug);
      if (prog) {
        setProgram(prog);
        const progExams = StorageService.getExams({
          university_id: uni.id,
          program_id: prog.id,
        });
        setExams(progExams);

        const counts: Record<string, number> = {};
        progExams.forEach((e) => {
          if (e.semester) {
            counts[e.semester] = (counts[e.semester] || 0) + 1;
          }
        });
        setSemesterCounts(counts);
      } else {
        setProgram(null);
      }
    } else {
      setUniversity(null);
    }

    setLoading(false);
  }, [uniSlug, progSlug]);

  if (loading) {
    return (
      <div className="container-academic py-16 text-center">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
        <p className="mt-4 text-sm text-slate-500">جارٍ تحميل بيانات الشعبة...</p>
      </div>
    );
  }

  // Return real 404 page for unknown university or program
  if (!university || !program) {
    return <NotFoundPage />;
  }

  const cleanProg = formatProgramName(program.name_ar);
  const uniPhrase = formatUniversityWithPreposition(university.name_ar, 'بـ');

  const programFaqs = [
    {
      question: `أين أجد نماذج امتحانات ${cleanProg} ${uniPhrase} مع التصحيح؟`,
      answer: `يوفر موقع ExamMaroc أرشيفاً يضم ${exams.length} نموذج امتحان لشعبة ${cleanProg} في ${university.name_ar} للفصول من S1 إلى S6 بصيغة PDF مجانية مع عناصر الإجابة والحلول المتوفرة.`,
    },
    {
      question: `هل تتوفر امتحانات الدورة العادية والاستدراكية لشعبة ${cleanProg}؟`,
      answer: `نعم، تغطي المنصة نماذج امتحانات الدورة العادية (Session Normale) والدورة الاستدراكية (Session Rattrapage) للسنوات المتوفرة مع توضيح حالة التصحيح في كل بطاقة.`,
    },
    {
      question: `كيف أحمّل نماذج امتحانات ${cleanProg} بصيغة PDF مجاناً؟`,
      answer: `يمكنك اختيار الفصل الدراسي المطلوب (S1 إلى S6) والضغط على أي امتحان لتحميله مباشرة بصيغة PDF أو استعراض أوراق الامتحان المصورة مجاناً وبدون تسجيل.`,
    },
  ];

  return (
    <>
      <SEO
        title={`امتحانات ${cleanProg} - ${university.name_ar} | ExamMaroc`}
        description={
          exams.length > 0
            ? `تصفح وحمّل ${exams.length} نموذج امتحان مفحوص لشعبة ${cleanProg} (${program.name_fr}) ${uniPhrase} للفصول S1-S6 مجاناً.`
            : `دليل شعبة ${cleanProg} (${program.name_fr}) ${uniPhrase} للفصول S1 إلى S6.`
        }
        canonical={`https://www.exammaroc.online/universites/${university.slug}/${program.slug}`}
        noindex={exams.length === 0}
        breadcrumbs={[
          { name: 'الرئيسية', url: '/' },
          { name: 'الجامعات', url: '/universites' },
          { name: university.name_ar, url: `/universites/${university.slug}` },
          { name: cleanProg, url: `/universites/${university.slug}/${program.slug}` },
        ]}
        faqs={programFaqs}
        jsonLd={{
          '@type': 'EducationalOccupationalProgram',
          name: cleanProg,
          alternateName: program.name_fr,
          description: program.description || `برنامج وامتحانات ${cleanProg} ${uniPhrase}`,
          url: `https://www.exammaroc.online/universites/${university.slug}/${program.slug}`,
          provider: {
            '@type': 'EducationalOrganization',
            name: university.name_ar,
            url: `https://www.exammaroc.online/universites/${university.slug}`,
          },
          educationalCredentialAwarded: program.cycle || 'Licence Fondamentale',
        }}
      />

      <div className="container-academic py-8">
        <Breadcrumbs
          items={[
            { label: 'الرئيسية', to: '/' },
            { label: 'الجامعات', to: '/universites' },
            { label: university.name_ar, to: `/universites/${university.slug}` },
            { label: cleanProg },
          ]}
        />

        {/* Header */}
        <header className="mt-4 mb-8 p-5 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
          <div className="space-y-2.5">
            <span className="chip bg-purple-50 text-purple-700 font-semibold text-xs sm:text-sm mb-1">
              شعبة ومسلك دراسي جامعي
            </span>
            <h1 className="font-heading font-extrabold text-slate-900 leading-tight">
              امتحانات {cleanProg} – {university.name_ar}
            </h1>
            <p className="text-sm sm:text-base text-slate-500 font-semibold">
              {program.name_fr} · {university.name_fr}
            </p>
            {program.description && (
              <p className="pt-2 text-sm sm:text-base text-slate-600 leading-[1.7] max-w-3xl">
                {program.description}
              </p>
            )}
          </div>
        </header>

        {/* Semesters Grid */}
        <section className="mb-12">
          <h2 className="font-heading text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            <span>الفصول الدراسية (Semestres)</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {SEMESTERS.map((sem) => {
              const count = semesterCounts[sem] || 0;
              return (
                <Link
                  key={sem}
                  to={`/examens/${university.slug}/${program.slug}/${sem}`}
                  className="card-academic p-5 min-h-[88px] flex flex-col items-center justify-center text-center hover:border-blue-300 hover:bg-blue-50/20 transition-all group"
                >
                  <span className="font-heading text-2xl font-bold text-blue-600 group-hover:scale-110 inline-block transition-transform">
                    {sem}
                  </span>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600 font-medium tabular-nums">
                    {count > 0 ? `${count} امتحان` : 'لا يوجد'}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        <AdSlot />

        {/* Exams in this Program */}
        <section className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <h2 className="font-heading text-xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <span>امتحانات شعبة {program.name_fr}</span>
            </h2>
            <span className="chip bg-slate-100 text-slate-700 text-xs sm:text-sm tabular-nums">
              {exams.length} نموذج متوفر
            </span>
          </div>

          {exams.length === 0 ? (
            <div className="card-academic p-8 text-center text-slate-600 text-base">
              لم تتم إضافة نماذج امتحانات لهذه الشعبة حتى الآن.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {exams.map((exam) => (
                <ExamCard key={exam.id} exam={exam} />
              ))}
            </div>
          )}
        </section>

        {/* FAQ Section */}
        <section className="mt-12 rounded-3xl border border-slate-200 bg-slate-50/70 p-5 sm:p-8 space-y-4">
          <div className="space-y-1">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-slate-900">
              الأسئلة الشائعة حول امتحانات {cleanProg}
            </h2>
            <p className="text-sm text-slate-600">
              إرشادات التحميل ونظام الامتحانات وعناصر الإجابة والتصحيح لطلبة {university.name_ar}.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {programFaqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs"
              >
                <h3 className="font-heading font-bold text-sm sm:text-base text-slate-900 mb-1.5">
                  {faq.question}
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-[1.7]">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
