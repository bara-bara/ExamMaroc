import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search } from 'lucide-react';
import { StorageService } from '../services/storageService';
import { Subject } from '../data/initialData';
import Breadcrumbs from '../components/Breadcrumbs';
import AdSlot from '../components/AdSlot';
import SEO from '../components/SEO';

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectCounts, setSubjectCounts] = useState<Record<string, number>>({});
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const subs = StorageService.getSubjects();
    const exams = StorageService.getExams();

    const counts: Record<string, number> = {};
    exams.forEach((e) => {
      if (e.subject_id) {
        counts[e.subject_id] = (counts[e.subject_id] || 0) + 1;
      }
    });

    // Sort by count descending
    subs.sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));

    setSubjects(subs);
    setSubjectCounts(counts);
  }, []);

  const filteredSubjects = subjects.filter(
    (s) =>
      s.name_fr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.name_ar.includes(searchTerm) ||
      (s.semester || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeSubjects = filteredSubjects.filter((s) => (subjectCounts[s.id] || 0) > 0);
  const catalogSubjects = filteredSubjects.filter((s) => (subjectCounts[s.id] || 0) === 0);

  const subjectsItemListSchema = {
    '@type': 'CollectionPage',
    name: 'فهرس المواد الجامعية ونماذج الامتحانات بالمغرب',
    url: 'https://www.exammaroc.online/subjects',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: activeSubjects.length,
      itemListElement: activeSubjects.slice(0, 30).map((sub, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `${sub.name_ar} (${sub.name_fr})`,
        url: `https://www.exammaroc.online/examens?subject=${encodeURIComponent(sub.id)}`,
      })),
    },
  };

  return (
    <>
      <SEO
        title="فهرس المواد الجامعية ونماذج امتحاناتها مع التصحيح | ExamMaroc"
        description="دليل مواد ووحدات كليات المغرب الجامعية (القانون، الدراسات الإنجليزية، التاريخ، الجغرافيا، الدراسات العربية). تصفح وحمّل نماذج كل مادة مجاناً."
        canonical="https://www.exammaroc.online/subjects"
        keywords={[
          'مواد كليات المغرب',
          'وحدات شعبة القانون',
          'وحدات الدراسات الإنجليزية',
          'وحدات التاريخ والحضارة',
          'وحدات الجغرافيا',
          'امتحانات المواد الجامعية',
        ]}
        breadcrumbs={[
          { name: 'الرئيسية', url: '/' },
          { name: 'المواد الدراسية', url: '/subjects' },
        ]}
        jsonLd={subjectsItemListSchema}
      />

      <div className="container-academic py-8 space-y-10">
        <div>
          <Breadcrumbs
            items={[
              { label: 'الرئيسية', to: '/' },
              { label: 'المواد الدراسية' },
            ]}
          />

          <header className="mt-4 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-heading font-extrabold text-slate-900">
                المواد الدراسية (Matières)
              </h1>
              <p className="mt-2 text-slate-600 text-sm sm:text-base leading-relaxed">
                فهرس المواد والوحدات الجامعية المصنفة حسب توفر نماذج الامتحانات المفحوصة.
              </p>
            </div>

            {/* Quick search input */}
            <div className="relative max-w-xs w-full">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="تصفية المواد (قانون، English، S3)..."
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white py-2 pr-10 pl-3 text-base outline-none focus:border-blue-500 shadow-sm"
              />
            </div>
          </header>
        </div>

        {/* Active Subjects with Verified Exams */}
        {activeSubjects.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading font-bold text-slate-900">
                المواد المتوفرة بنماذج امتحانات مفحوصة ({activeSubjects.length} مادة)
              </h2>
              <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs sm:text-sm font-bold">
                جاهزة للتحميل والمعاينة
              </span>
            </div>

            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {activeSubjects.map((sub) => {
                const count = subjectCounts[sub.id] || 0;
                return (
                  <Link
                    key={sub.id}
                    to={`/examens?subject=${encodeURIComponent(sub.id)}`}
                    className="card-academic p-5 min-h-[72px] flex items-center justify-between border-blue-100 hover:border-blue-400 transition-all group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-hover:scale-105 group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <BookOpen className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-heading font-bold text-base text-slate-900 group-hover:text-blue-600 truncate transition-colors">
                          {sub.name_ar}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-500 truncate">
                          {sub.name_fr} {sub.semester ? `· ${sub.semester}` : ''}
                        </p>
                      </div>
                    </div>

                    <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0 mr-2 text-xs sm:text-sm font-bold tabular-nums">
                      {count} {count === 1 ? 'نموذج' : 'نماذج'}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Secondary Academic Subjects Reference Index */}
        {catalogSubjects.length > 0 && (
          <section className="space-y-4 pt-6 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-slate-700">
                فهرس الوحدات الجامعية الأخرى ({catalogSubjects.length} وحدة)
              </h2>
            </div>

            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {catalogSubjects.map((sub) => (
                <Link
                  key={sub.id}
                  to={`/examens?q=${encodeURIComponent(sub.name_ar)}`}
                  className="rounded-xl border border-slate-200 bg-white/70 p-4 min-h-[60px] flex items-center justify-between hover:border-slate-300 transition-all group"
                >
                  <div className="min-w-0">
                    <p className="font-heading font-semibold text-sm sm:text-base text-slate-800 group-hover:text-blue-600 truncate">
                      {sub.name_ar}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 truncate">
                      {sub.name_fr} {sub.semester ? `· ${sub.semester}` : ''}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0 mr-2 font-medium">
                    قريباً
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <AdSlot />
      </div>
    </>
  );
}
