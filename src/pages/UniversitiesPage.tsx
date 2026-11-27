import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { School, MapPin, ArrowLeft, Layers, FileText } from 'lucide-react';
import { StorageService } from '../services/storageService';
import { University } from '../data/initialData';
import Breadcrumbs from '../components/Breadcrumbs';
import AdSlot from '../components/AdSlot';
import SEO from '../components/SEO';

export default function UniversitiesPage() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('ALL');

  useEffect(() => {
    setUniversities(StorageService.getUniversities());
  }, []);

  const cities = Array.from(new Set(universities.map(u => u.city_ar.split(' ')[0]))).filter(Boolean);

  const filteredUniversities = universities.filter((u) => {
    const matchesSearch =
      !searchQuery.trim() ||
      u.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.name_fr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.city_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.description && u.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCity = selectedCity === 'ALL' || u.city_ar.includes(selectedCity);

    return matchesSearch && matchesCity;
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'الجامعات المغربية ونماذج الامتحانات',
    description: 'قائمة الجامعات المغربية المتاحة على منصة ExamMaroc مع نماذج الامتحانات السابقة بصيغة PDF.',
    itemListElement: universities.map((u, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'EducationalOrganization',
        name: u.name_ar,
        alternateName: u.name_fr,
        url: `https://www.exammaroc.online/universites/${u.slug}`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: u.city,
          addressCountry: 'MA',
        },
      },
    })),
  };

  return (
    <>
      <SEO
        title="دليل الجامعات المغربية الـ 12 ونماذج امتحانات كلياتها [PDF مجاناً] | ExamMaroc"
        description="دليل شامل لجميع الجامعات المغربية العمومية الـ 12 (ابن زهر، محمد الخامس، الحسن الثاني، القاضي عياض...). تصفح وحمّل نماذج امتحانات كلياتها من S1 إلى S6 مع عناصر الإجابة والتصحيح الرسمي بصيغة PDF مجاناً."
        canonical="https://www.exammaroc.online/universites"
        breadcrumbs={[
          { name: 'الرئيسية', url: '/' },
          { name: 'الجامعات', url: '/universites' },
        ]}
        jsonLd={jsonLd}
      />

      <div className="container-academic py-4 sm:py-8">
        <Breadcrumbs
          items={[
            { label: 'الرئيسية', to: '/' },
            { label: 'الجامعات' },
          ]}
        />

        <header className="mt-2 mb-5 sm:mt-4 sm:mb-8">
          <h1 className="font-heading font-extrabold text-slate-900">
            الجامعات المغربية الـ 12
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            تصفح وحمل نماذج امتحانات جميع كليات ومعاهد الجامعات المغربية العمومية مع التصحيح [PDF مجاناً].
          </p>

          <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن جامعة، كلية، أو مدينة (مثلاً: ابن زهر، الرباط، أكادير، القاضي عياض...)"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="min-h-[44px] px-4 py-2 text-sm text-slate-600 hover:text-slate-900 bg-slate-100 rounded-xl cursor-pointer shrink-0"
              >
                مسح
              </button>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 items-center">
            <span className="text-xs sm:text-sm text-slate-500 font-medium ml-1">المدن:</span>
            <button
              onClick={() => setSelectedCity('ALL')}
              className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                selectedCity === 'ALL'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              الكل ({universities.length})
            </button>
            {cities.map((city) => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  selectedCity === city
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </header>

        {filteredUniversities.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6">
            <School className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-700 font-bold text-base">لم نجد أي جامعة تطابق بحثك</p>
            <p className="text-sm text-slate-500 mt-1">جرب البحث بكلمات أخرى أو عرض جميع الجامعات</p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCity('ALL'); }}
              className="mt-4 min-h-[44px] px-5 py-2 text-sm bg-blue-50 text-blue-600 font-semibold rounded-xl hover:bg-blue-100 cursor-pointer"
            >
              عرض كل الجامعات
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {filteredUniversities.map((uni) => {
            const faculties = StorageService.getFaculties(uni.id);
            const examsCount = StorageService.getExams({ university_id: uni.id }).length;

            return (
              <div
                key={uni.id}
                className="card-academic p-5 sm:p-6 flex flex-col justify-between hover:border-blue-300 transition-all group"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 group-hover:scale-105 group-hover:bg-blue-600 group-hover:text-white transition-all">
                      <School className="h-6 w-6" />
                    </span>
                    <span className="chip bg-slate-100 text-slate-700 text-xs font-semibold">
                      {examsCount} امتحان
                    </span>
                  </div>

                  <div>
                    <h2 className="font-heading text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      <Link to={`/universites/${uni.slug}`}>{uni.name_ar}</Link>
                    </h2>
                    <p className="text-sm font-medium text-slate-500 mt-0.5">
                      {uni.name_fr}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-blue-500" />
                      {uni.city_ar} · {uni.city}
                    </p>
                  </div>

                  {uni.description && (
                    <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {uni.description}
                    </p>
                  )}

                  {faculties.length > 0 && (
                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-xs text-slate-400 block mb-1.5 font-medium">
                        الكليات والمؤسسات ({faculties.length}):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {faculties.slice(0, 3).map((f) => (
                          <span
                            key={f.id}
                            className="chip bg-slate-50 text-slate-600 text-[11px]"
                          >
                            {f.slug.toUpperCase()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Link
                    to={`/universites/${uni.slug}`}
                    className="inline-flex items-center min-h-[44px] gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    <span>عرض التفاصيل والكليات</span>
                    <ArrowLeft className="h-4 w-4 shrink-0" />
                  </Link>
                  <Link
                    to={`/examens/${uni.slug}`}
                    className="inline-flex items-center min-h-[44px] text-xs sm:text-sm text-slate-500 hover:text-slate-800 underline"
                  >
                    جميع الامتحانات
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
        )}

        <AdSlot />
      </div>
    </>
  );
}
