import fs from 'fs';
import path from 'path';
import {
  INITIAL_UNIVERSITIES,
  INITIAL_FACULTIES,
  INITIAL_PROGRAMS,
  INITIAL_SUBJECTS,
  INITIAL_EXAMS,
  University,
  Faculty,
  Program,
  Subject,
  Exam
} from '../src/data/initialData';
import {
  ensureExamPrefix,
  buildDownloadActionTitle,
  formatFacultyWithPreposition,
  formatUniversityWithPreposition,
  formatProgramName,
  detectExamFileType,
} from '../src/utils/textFormatters';
import { DISCIPLINE_LIST, matchDisciplineExam } from '../src/data/disciplines';
import {
  CORE_SUBJECT_GUIDES,
  getSubjectsByDisciplineAndSemester,
  matchSubjectExams,
  getSubjectSummary,
  getSubjectQcms,
} from '../src/data/subjectGuides';

const BASE_URL = 'https://www.exammaroc.online';
const distDir = path.resolve('dist');

if (!fs.existsSync(distDir)) {
  console.error('Dist directory does not exist! Run vite build first.');
  process.exit(1);
}

const templatePath = path.join(distDir, 'index.html');
const baseTemplate = fs.readFileSync(templatePath, 'utf-8');

const uniMap = new Map<string, University>(INITIAL_UNIVERSITIES.map(u => [u.id, u]));
const facMap = new Map<string, Faculty>(INITIAL_FACULTIES.map(f => [f.id, f]));
const progMap = new Map<string, Program>(INITIAL_PROGRAMS.map(p => [p.id, p]));
const subMap = new Map<string, Subject>(INITIAL_SUBJECTS.map(s => [s.id, s]));

// Helper to escape HTML characters
function escapeHtml(str: string = ''): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

interface SitemapImage {
  loc: string;
  title: string;
  caption?: string;
}

interface RouteConfig {
  relativePath: string; // e.g. "examens/slug"
  url: string;
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  imageAlt?: string;
  ogType?: 'website' | 'article';
  noindex?: boolean;
  h1: string;
  breadcrumbs: { name: string; url: string }[];
  schemas: any[];
  bodyHtml: string;
}

function generateHtml(cfg: RouteConfig): string {
  let html = baseTemplate;

  // 1. Replace Title
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(cfg.title)}</title>`);

  // 2. Replace Meta Description
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(cfg.description)}" />`
  );

  // 2.5 Replace Meta Keywords if provided
  if (cfg.keywords) {
    html = html.replace(
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/,
      `<meta name="keywords" content="${escapeHtml(cfg.keywords)}" />`
    );
  }

  // 2.6 Replace Meta Robots for index vs noindex
  if (cfg.noindex) {
    html = html.replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
      `<meta name="robots" content="noindex, follow" />`
    );
  }

  // 3. Replace Canonical
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${cfg.url}" />`
  );

  // 4. Replace Open Graph & Twitter Cards
  const ogType = cfg.ogType || 'website';
  const pageImage = cfg.image || `${BASE_URL}/favicon.png`;
  const pageImageAlt = cfg.imageAlt || cfg.title;

  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:type" content="${ogType}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeHtml(cfg.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeHtml(cfg.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${cfg.url}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${escapeHtml(pageImage)}" />\n    <meta property="og:image:alt" content="${escapeHtml(pageImageAlt)}" />`
  );

  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeHtml(cfg.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeHtml(cfg.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${escapeHtml(pageImage)}" />\n    <meta name="twitter:image:alt" content="${escapeHtml(pageImageAlt)}" />`
  );

  // 5. Build Unified @graph JSON-LD (BreadcrumbList + Page Schemas)
  const breadcrumbSchema = {
    '@type': 'BreadcrumbList',
    'itemListElement': cfg.breadcrumbs.map((b, index) => ({
      '@type': 'ListItem',
      'position': index + 1,
      'name': b.name,
      'item': b.url
    }))
  };

  const graphNodes = [...cfg.schemas, breadcrumbSchema].map(s => {
    if (!s || typeof s !== 'object') return s;
    const { '@context': _ctx, ...rest } = s;
    return rest;
  });

  const graphPayload = {
    '@context': 'https://schema.org',
    '@graph': graphNodes
  };

  html = html.replace(
    '</head>',
    `<script id="page-jsonld" type="application/ld+json">${JSON.stringify(graphPayload)}</script>\n</head>`
  );

  // 6. Inject semantic HTML inside <div id="root"> only for sub-pages, keeping homepage clean to prevent FOUC flash
  const rootContent = `
    <div style="min-height: 100vh; width: 100%; max-width: 100%; overflow-x: clip; box-sizing: border-box; background-color: #F8FAFC; color: #0F172A; font-family: 'Cairo', system-ui, -apple-system, sans-serif; font-size: clamp(1rem, 0.96rem + 0.25vw, 1.125rem); line-height: 1.7;">
      <header style="background: #FFFFFF; border-bottom: 1px solid #E2E8F0; padding: 0.75rem 1rem; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem;">
        <a href="/" style="display: inline-flex; align-items: center; gap: 0.5rem; min-height: 44px; text-decoration: none; color: #0F172A; font-weight: 800; font-size: 1.15rem; white-space: nowrap;">
          <span style="background: #2563EB; color: white; padding: 0.25rem 0.55rem; border-radius: 0.5rem; font-size: 0.85rem; font-weight: 900;">EM</span>
          <span>ExamMaroc</span>
        </a>
        <nav style="display: flex; flex-wrap: wrap; gap: 0.65rem; font-size: 0.92rem;">
          <a href="/" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 0.35rem; color: #475569; text-decoration: none; font-weight: 600; white-space: nowrap;">الرئيسية</a>
          <a href="/examens/droit-arabe" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 0.35rem; color: #1d4ed8; text-decoration: none; font-weight: 700; white-space: nowrap;">القانون S1-S6</a>
          <a href="/examens/economie-gestion" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 0.35rem; color: #1d4ed8; text-decoration: none; font-weight: 700; white-space: nowrap;">الاقتصاد S1-S6</a>
          <a href="/universites" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 0.35rem; color: #475569; text-decoration: none; font-weight: 600; white-space: nowrap;">الجامعات</a>
          <a href="/examens" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 0.35rem; color: #475569; text-decoration: none; font-weight: 600; white-space: nowrap;">الامتحانات</a>
          <a href="/examens-corriges" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 0.35rem; color: #047857; text-decoration: none; font-weight: 700; white-space: nowrap;">المصححة</a>
          <a href="/calcul-moyenne-lmd" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 0.35rem; color: #475569; text-decoration: none; font-weight: 600; white-space: nowrap;">حاسبة المعدل</a>
          <a href="/qcm-entrainement" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 0.35rem; color: #475569; text-decoration: none; font-weight: 600; white-space: nowrap;">بنك QCM</a>
          <a href="/guide-etudiant-maroc" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 0.35rem; color: #475569; text-decoration: none; font-weight: 600; white-space: nowrap;">دليل منحتي</a>
        </nav>
      </header>
      <main style="width: 100%; max-width: 1200px; margin: 0 auto; padding: clamp(1rem, 3vw, 2rem);">
        <nav aria-label="Breadcrumb" style="font-size: 0.875rem; margin-bottom: 1.5rem; color: #64748b; display: flex; flex-wrap: wrap; gap: 0.25rem;">
          ${cfg.breadcrumbs.map((b, i) => `
            ${i > 0 ? ' <span style="margin: 0 0.25rem;">&gt;</span> ' : ''}
            <a href="${b.url.replace(BASE_URL, '') || '/'}" style="color: #2563eb; text-decoration: none; padding: 0.25rem 0;">${escapeHtml(b.name)}</a>
          `).join('')}
        </nav>
        <header style="margin-bottom: 2rem;">
          <h1 style="font-size: clamp(1.75rem, 1.3rem + 1.85vw, 3rem); font-weight: 800; color: #0f172a; line-height: 1.28; margin-bottom: 0.75rem;">${escapeHtml(cfg.h1)}</h1>
          <p style="font-size: clamp(1rem, 0.96rem + 0.25vw, 1.125rem); color: #475569; line-height: 1.7;">${escapeHtml(cfg.description)}</p>
        </header>
        ${cfg.bodyHtml}
      </main>
      <footer style="margin-top: 3rem; padding: 2.5rem 1rem; border-top: 1px solid #e2e8f0; font-size: 0.9rem; color: #475569; background: #FFFFFF;">
        <div style="max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.5rem; text-align: right;">
          <div>
            <h2 style="font-size: 1rem; font-weight: 800; color: #0f172a; margin-bottom: 0.75rem;">بوابات الشعب والتخصصات (S1 - S6)</h2>
            <ul style="list-style: none; padding: 0; margin: 0; line-height: 2;">
              <li><a href="/examens/droit-arabe" style="color: #2563eb; text-decoration: none;">نماذج امتحانات شعبة القانون مع التصحيح</a></li>
              <li><a href="/examens/economie-gestion" style="color: #2563eb; text-decoration: none;">نماذج امتحانات شعبة الاقتصاد والتدبير مع التصحيح</a></li>
              <li><a href="/examens/sciences-technologies" style="color: #2563eb; text-decoration: none;">امتحانات كليات العلوم والتقنيات SMIA SMP</a></li>
              <li><a href="/examens/etudes-anglaises" style="color: #2563eb; text-decoration: none;">امتحانات شعبة الدراسات الإنجليزية FLSH</a></li>
              <li><a href="/examens/etudes-islamiques" style="color: #2563eb; text-decoration: none;">نماذج امتحانات شعبة الدراسات الإسلامية</a></li>
            </ul>
          </div>
          <div>
            <h2 style="font-size: 1rem; font-weight: 800; color: #0f172a; margin-bottom: 0.75rem;">الجامعات المغربية الـ 12</h2>
            <ul style="list-style: none; padding: 0; margin: 0; line-height: 1.9;">
              <li><a href="/universites/ibn-zohr" style="color: #2563eb; text-decoration: none;">جامعة ابن زهر أكادير</a> · <a href="/universites/cadi-ayyad" style="color: #2563eb; text-decoration: none;">القاضي عياض مراكش</a></li>
              <li><a href="/universites/mohammed-v" style="color: #2563eb; text-decoration: none;">جامعة محمد الخامس الرباط</a> · <a href="/universites/hassan-2" style="color: #2563eb; text-decoration: none;">الحسن الثاني الدار البيضاء</a></li>
              <li><a href="/universites/sidi-mohamed-ben-abdellah" style="color: #2563eb; text-decoration: none;">سيدي محمد بن عبد الله فاس</a> · <a href="/universites/moulay-ismail" style="color: #2563eb; text-decoration: none;">مولاي إسماعيل مكناس</a></li>
              <li><a href="/universites/mohammed-premier" style="color: #2563eb; text-decoration: none;">محمد الأول وجدة</a> · <a href="/universites/abdelmalek-essaadi" style="color: #2563eb; text-decoration: none;">عبد المالك السعدي تطوان</a></li>
              <li><a href="/universites/ibn-tofail" style="color: #2563eb; text-decoration: none;">ابن طفيل القنيطرة</a> · <a href="/universites/chouaib-doukkali" style="color: #2563eb; text-decoration: none;">شعيب الدكالي الجديدة</a></li>
              <li><a href="/universites/sultan-moulay-slimane" style="color: #2563eb; text-decoration: none;">السلطان مولاي سليمان بني ملال</a> · <a href="/universites/hassan-premier" style="color: #2563eb; text-decoration: none;">الحسن الأول سطات</a></li>
            </ul>
          </div>
          <div>
            <h2 style="font-size: 1rem; font-weight: 800; color: #0f172a; margin-bottom: 0.75rem;">أدوات الطالب وأدلة الامتحانات</h2>
            <ul style="list-style: none; padding: 0; margin: 0; line-height: 1.9;">
              <li><a href="/examens-corriges" style="color: #2563eb; text-decoration: none;">الامتحانات الجامعية المصححة</a> · <a href="/examens" style="color: #2563eb; text-decoration: none;">جميع الامتحانات</a></li>
              <li><a href="/calcul-moyenne-lmd" style="color: #2563eb; text-decoration: none;">حاسبة المعدل الجامعي LMD</a> · <a href="/qcm-entrainement" style="color: #2563eb; text-decoration: none;">منصة اختبارات QCM</a></li>
              <li><a href="/guide-etudiant-maroc" style="color: #2563eb; text-decoration: none;">دليل منحتي والطالب</a> · <a href="/guide-convocation-examens" style="color: #2563eb; text-decoration: none;">دليل استدعاء Apogee</a></li>
              <li><a href="/examens-master-maroc" style="color: #2563eb; text-decoration: none;">امتحانات الماستر</a> · <a href="/concours-recrutement-maroc" style="color: #2563eb; text-decoration: none;">مباريات التوظيف</a></li>
              <li><a href="/resumes-cours" style="color: #2563eb; text-decoration: none;">ملخصات الدروس PDF</a> · <a href="/subjects" style="color: #2563eb; text-decoration: none;">المواد الدراسية</a></li>
              <li><a href="/universites" style="color: #2563eb; text-decoration: none;">دليل الجامعات</a> · <a href="/etablissements" style="color: #2563eb; text-decoration: none;">الكليات</a> · <a href="/contact" style="color: #2563eb; text-decoration: none;">اطلب مادة</a></li>
            </ul>
          </div>
        </div>
        <p style="margin-top: 2rem; text-align: center; color: #64748b; font-size: 0.85rem;">
          منصة ExamMaroc - أرشيف منظم لنماذج امتحانات الجامعات المغربية بصيغة PDF مجاناً.
        </p>
      </footer>
    </div>
  `;

  // On the homepage, keep root clean so React mounts with zero flash/FOUC; on sub-pages strip homepage-only noscript block and populate #root
  if (cfg.relativePath !== '') {
    html = html.replace(/<!--HOMEPAGE_NOSCRIPT_START-->[\s\S]*?<!--HOMEPAGE_NOSCRIPT_END-->\s*/g, '');
    html = html.replace('<div id="root"></div>', `<div id="root">${rootContent}</div>`);
  }
  return html;
}

function writePage(relPath: string, html: string) {
  const targetDir = path.join(distDir, relPath);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
}

const sitemapUrls: {
  loc: string;
  lastmod: string;
  changefreq: string;
  priority: string;
  images?: SitemapImage[];
}[] = [];
const recordedLocs = new Set<string>();
const today = new Date().toISOString().split('T')[0];

function recordUrl(
  loc: string,
  priority: string = '0.8',
  changefreq: string = 'weekly',
  lastmod: string = today,
  images?: SitemapImage[]
) {
  const normalizedLoc = loc.startsWith('http://exammaroc.online')
    ? loc.replace('http://exammaroc.online', BASE_URL)
    : loc.startsWith('https://exammaroc.online')
    ? loc.replace('https://exammaroc.online', BASE_URL)
    : loc;

  if (recordedLocs.has(normalizedLoc)) return;
  recordedLocs.add(normalizedLoc);

  sitemapUrls.push({
    loc: normalizedLoc,
    lastmod: today,
    changefreq,
    priority,
    images
  });
}

// -------------------------------------------------------------
// 1. HUB PAGES
// -------------------------------------------------------------
const hubs: {
  path: string;
  title: string;
  description: string;
  keywords?: string;
  h1: string;
  priority: string;
  changefreq: string;
  schemas?: any[];
  body: string;
}[] = [
  {
    path: '',
    title: 'نماذج امتحانات الجامعات المغربية المصححة PDF (S1 - S6) | ExamMaroc',
    description: 'نماذج امتحانات الجامعات المغربية بصيغة PDF مجاناً من S1 إلى S6 مع ملخصات المواد، تدريبات QCM وحاسبة المعدل LMD حسب الكليات والفصول.',
    h1: 'نماذج امتحانات الجامعات المغربية بصيغة PDF (S1 - S6)',
    priority: '1.0',
    changefreq: 'daily',
    body: `
      <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem; margin: 2rem 0;">
        <div style="padding: 1.5rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #ffffff;">
          <h2 style="font-size: 1.25rem; font-weight: bold; color: #1e293b; margin-bottom: 0.5rem;">🏛️ الجامعات المغربية الـ 12</h2>
          <p style="color: #64748b; font-size: 0.95rem; margin-bottom: 1rem;">ابحث عن امتحانات كليات جامعة ابن زهر، محمد الخامس، الحسن الثاني، القاضي عياض وباقي الجامعات.</p>
          <a href="/universites" style="color: #2563eb; font-weight: bold; text-decoration: none;">تصفح الجامعات &larr;</a>
        </div>
        <div style="padding: 1.5rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #ffffff;">
          <h2 style="font-size: 1.25rem; font-weight: bold; color: #1e293b; margin-bottom: 0.5rem;">📄 ${INITIAL_EXAMS.length} نموذج امتحان مفحوص</h2>
          <p style="color: #64748b; font-size: 0.95rem; margin-bottom: 1rem;">تحميل مباشر بصيغة PDF وأوراق مصورة بروابط مفحوصة ومجانية.</p>
          <a href="/examens" style="color: #2563eb; font-weight: bold; text-decoration: none;">تصفح الأرشيف المتوفر &larr;</a>
        </div>
        <div style="padding: 1.5rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #ffffff;">
          <h2 style="font-size: 1.25rem; font-weight: bold; color: #1e293b; margin-bottom: 0.5rem;">✅ الامتحانات المرفقة بالحل</h2>
          <p style="color: #64748b; font-size: 0.95rem; margin-bottom: 1rem;">نماذج مرفقة بعناصر الإجابة والحلول المقترحة مع تمييز صريح لحالة التصحيح.</p>
          <a href="/examens-corriges" style="color: #2563eb; font-weight: bold; text-decoration: none;">تصفح النماذج المصححة &larr;</a>
        </div>
      </section>

      <section style="margin: 2.5rem 0; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 1rem; padding: 1.5rem;">
        <h2 style="font-size: 1.35rem; font-weight: 800; color: #0f172a; margin-bottom: 0.5rem;">بوابات المواد الأساسية لطلبة القانون والاقتصاد والآداب (S1 - S3)</h2>
        <p style="color: #64748b; font-size: 0.95rem; margin-bottom: 1.5rem;">تصفح المواد الأساسية في شعب القانون والاقتصاد والدراسات الإنجليزية حسب الفصول الدراسية:</p>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem;">
          <div style="background: white; padding: 1.25rem; border-radius: 0.75rem; border: 1px solid #e2e8f0;">
            <h3 style="font-weight: 800; font-size: 1.05rem; color: #047857; margin-bottom: 0.75rem;">⚖️ القانون باللغة العربية (FSJES)</h3>
            <ul style="list-style: none; padding: 0; margin: 0; font-size: 0.875rem; line-height: 2;">
              <li><a href="/examens/droit-arabe/madkhal-dirasat-al-qanun-s1" style="color: #2563eb; text-decoration: none;">المدخل لدراسة العلوم القانونية S1</a></li>
              <li><a href="/examens/droit-arabe/madkhal-sharia-islamiya-s1" style="color: #2563eb; text-decoration: none;">المدخل لدراسة الشريعة الإسلامية S1</a></li>
              <li><a href="/examens/droit-arabe/iltizamat-wa-ouqoud-s2" style="color: #2563eb; text-decoration: none;">النظرية العامة للالتزامات والعقود S2</a></li>
              <li><a href="/examens/droit-arabe/qanun-jinaai-aam-s2" style="color: #2563eb; text-decoration: none;">القانون الجنائي العام S2</a></li>
              <li><a href="/examens/droit-arabe/qanun-doustouri-s2" style="color: #2563eb; text-decoration: none;">القانون الدستوري والأنظمة السياسية S2</a></li>
              <li><a href="/examens/droit-arabe/tandim-idari-s2" style="color: #2563eb; text-decoration: none;">التنظيم الإداري S2</a></li>
              <li><a href="/examens/droit-arabe/masouliya-madaniya-s3" style="color: #2563eb; text-decoration: none;">المسؤولية المدنية S3</a></li>
              <li><a href="/examens/droit-arabe/nashat-idari-s3" style="color: #2563eb; text-decoration: none;">النشاط الإداري S3</a></li>
              <li><a href="/examens/droit-arabe/qanun-al-ousra-s3" style="color: #2563eb; text-decoration: none;">قانون الأسرة S3</a></li>
            </ul>
          </div>

          <div style="background: white; padding: 1.25rem; border-radius: 0.75rem; border: 1px solid #e2e8f0;">
            <h3 style="font-weight: 800; font-size: 1.05rem; color: #1d4ed8; margin-bottom: 0.75rem;">📊 الاقتصاد والتدبير (Sciences Éco)</h3>
            <ul style="list-style: none; padding: 0; margin: 0; font-size: 0.875rem; line-height: 2;">
              <li><a href="/examens/economie-gestion/microeconomie-1-s1" style="color: #2563eb; text-decoration: none;">Microéconomie 1 S1</a></li>
              <li><a href="/examens/economie-gestion/comptabilite-generale-1-s1" style="color: #2563eb; text-decoration: none;">Comptabilité Générale 1 S1</a></li>
              <li><a href="/examens/economie-gestion/management-1-s1" style="color: #2563eb; text-decoration: none;">Management 1 S1</a></li>
              <li><a href="/examens/economie-gestion/statistique-descriptive-s1" style="color: #2563eb; text-decoration: none;">Statistique Descriptive S1</a></li>
              <li><a href="/examens/economie-gestion/macroeconomie-s2" style="color: #2563eb; text-decoration: none;">Macroéconomie S2</a></li>
              <li><a href="/examens/economie-gestion/comptabilite-generale-2-s2" style="color: #2563eb; text-decoration: none;">Comptabilité Générale 2 S2</a></li>
              <li><a href="/examens/economie-gestion/mathematiques-financieres-s2" style="color: #2563eb; text-decoration: none;">Mathématiques Financières S2</a></li>
              <li><a href="/examens/economie-gestion/economie-monetaire-et-financiere-s3" style="color: #2563eb; text-decoration: none;">Économie Monétaire et Financière S3</a></li>
              <li><a href="/examens/economie-gestion/comptabilite-analytique-s3" style="color: #2563eb; text-decoration: none;">Comptabilité Analytique S3</a></li>
            </ul>
          </div>

          <div style="background: white; padding: 1.25rem; border-radius: 0.75rem; border: 1px solid #e2e8f0;">
            <h3 style="font-weight: 800; font-size: 1.05rem; color: #7e22ce; margin-bottom: 0.75rem;">🔬 العلوم والآداب (Sciences & FLSH)</h3>
            <ul style="list-style: none; padding: 0; margin: 0; font-size: 0.875rem; line-height: 2;">
              <li><a href="/examens/etudes-anglaises" style="color: #2563eb; text-decoration: none;">الدراسات الإنجليزية S1 - S3</a></li>
              <li><a href="/examens?semester=S1&q=Reading+Comprehension" style="color: #2563eb; text-decoration: none;">Reading Comprehension S1 (English)</a></li>
              <li><a href="/examens?semester=S1&q=Grammar" style="color: #2563eb; text-decoration: none;">Grammar 1 S1 (English Studies)</a></li>
              <li><a href="/examens/sciences-technologies" style="color: #2563eb; text-decoration: none;">العلوم والتقنيات SMIA / SMPC</a></li>
              <li><a href="/examens/etudes-islamiques" style="color: #2563eb; text-decoration: none;">الدراسات الإسلامية FLSH</a></li>
            </ul>
          </div>
        </div>
      </section>

      <section style="margin: 2rem 0; background: white; border: 1px solid #e2e8f0; border-radius: 1rem; padding: 1.5rem;">
        <h2 style="font-size: 1.25rem; font-weight: 800; color: #0f172a; margin-bottom: 1rem;">🛠️ أدوات وخدمات الطالب الجامعي بالمغرب</h2>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem;">
          <a href="/calcul-moyenne-lmd" style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; text-decoration: none; color: #0f172a;">
            <strong>حاسبة المعدل الجامعي LMD</strong>
            <p style="font-size: 0.875rem; color: #475569; margin: 0.35rem 0 0;">حساب المعاوضة ونقط الاستدراك اللازمة للنجاح.</p>
          </a>
          <a href="/qcm-entrainement" style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; text-decoration: none; color: #0f172a;">
            <strong>منصة تدريبات QCM تفاعلية</strong>
            <p style="font-size: 0.875rem; color: #475569; margin: 0.35rem 0 0;">أسئلة متعددة الاختيارات بالتصحيح الفوري.</p>
          </a>
          <a href="/guide-etudiant-maroc" style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; text-decoration: none; color: #0f172a;">
            <strong>دليل المنحة الجامعية Minhaty 2026</strong>
            <p style="font-size: 0.875rem; color: #475569; margin: 0.35rem 0 0;">مواعيد الشطور، الحي الجامعي، والتغطية الصحية AMO.</p>
          </a>
        </div>
        <h3 style="font-size: 1.05rem; font-weight: 800; color: #0f172a; margin: 1.5rem 0 0.75rem;">بوابات الشعب والتخصصات (S1 - S6)</h3>
        <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
          <a href="/examens/droit-arabe" style="padding: 0.5rem 0.9rem; background: #eff6ff; color: #1d4ed8; border-radius: 0.5rem; text-decoration: none; font-weight: 700;">شعبة القانون بالعربية</a>
          <a href="/examens/economie-gestion" style="padding: 0.5rem 0.9rem; background: #eff6ff; color: #1d4ed8; border-radius: 0.5rem; text-decoration: none; font-weight: 700;">الاقتصاد والتدبير</a>
          <a href="/examens/sciences-technologies" style="padding: 0.5rem 0.9rem; background: #eff6ff; color: #1d4ed8; border-radius: 0.5rem; text-decoration: none; font-weight: 700;">العلوم والتقنيات SMIA/SMP</a>
          <a href="/examens/etudes-anglaises" style="padding: 0.5rem 0.9rem; background: #eff6ff; color: #1d4ed8; border-radius: 0.5rem; text-decoration: none; font-weight: 700;">الدراسات الإنجليزية</a>
          <a href="/examens/etudes-islamiques" style="padding: 0.5rem 0.9rem; background: #eff6ff; color: #1d4ed8; border-radius: 0.5rem; text-decoration: none; font-weight: 700;">الدراسات الإسلامية</a>
        </div>
      </section>
    `
  },
  {
    path: 'universites',
    title: 'دليل الجامعات المغربية الـ 12 ونماذج امتحانات كلياتها [PDF مجاناً] | ExamMaroc',
    description: 'تصفح قائمة الجامعات المغربية الـ 12 والكليات التابعة لها: جامعة ابن زهر، محمد الخامس، الحسن الثاني، القاضي عياض، سيدي محمد بن عبد الله وغيرهم بصيغة PDF.',
    h1: 'دليل الجامعات المغربية الـ 12 ومؤسسات التعليم العالي',
    priority: '0.95',
    changefreq: 'weekly',
    body: `
      <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-top: 2rem;">
        ${INITIAL_UNIVERSITIES.map(u => `
          <div style="padding: 1.25rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; background: white;">
            <h2 style="font-size: 1.15rem; font-weight: bold; color: #1e293b; margin-bottom: 0.25rem;">${escapeHtml(u.name_ar)}</h2>
            <p style="font-size: 0.875rem; color: #64748b; margin-bottom: 0.75rem;">${escapeHtml(u.name_fr)} — ${escapeHtml(u.city_ar)}</p>
            <a href="/universites/${u.slug}" style="color: #2563eb; font-weight: 600; font-size: 0.9rem; text-decoration: none;">تصفح كليات وامتحانات الجامعة &larr;</a>
          </div>
        `).join('')}
      </section>
    `
  },
  {
    path: 'examens',
    title: 'مستودع امتحانات الجامعات المغربية مع الحلول | ExamMaroc',
    description: `أرشيف يضم ${INITIAL_EXAMS.length} نموذج امتحان مفحوص لكليات الحقوق والآداب بالمغرب (PDF وأوراق مصورة) مع عناصر الإجابة مجاناً.`,
    h1: 'مستودع نماذج امتحانات الجامعات المغربية',
    priority: '0.95',
    changefreq: 'daily',
    body: `
      <p style="margin: 1.5rem 0; font-size: 1rem; color: #475569;">تصفح ${INITIAL_EXAMS.length} نموذج امتحان موثق مصنفة حسب الجامعة والكلية والشعبة والدورة والسنة بروابط مباشرة ومجانية.</p>
      <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-top: 1.5rem;">
        ${INITIAL_EXAMS.map(ex => {
          const uni = uniMap.get(ex.university_id);
          const ft = detectExamFileType(ex);
          return `
            <article style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: white;">
              <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: #64748b; margin-bottom: 0.35rem;">
                <span>${escapeHtml(ex.semester)} · ${ex.year}</span>
                <span>${escapeHtml(ft.badgeLabel)}</span>
              </div>
              <h2 style="font-size: 1rem; font-weight: 700; color: #0f172a; margin-bottom: 0.35rem;">
                <a href="/examens/${ex.slug}" style="color: #0f172a; text-decoration: none;">${escapeHtml(ex.title)}</a>
              </h2>
              <p style="font-size: 0.85rem; color: #475569; margin-bottom: 0.5rem;">${escapeHtml(uni?.name_ar || '')}</p>
              <a href="/examens/${ex.slug}" style="font-size: 0.85rem; color: #2563eb; font-weight: 700; text-decoration: none;">معاينة وتحميل النموذج &larr;</a>
            </article>
          `;
        }).join('')}
      </section>
    `
  },
  {
    path: 'examens-corriges',
    title: 'امتحانات الجامعات المغربية المصححة مع عناصر الإجابة | ExamMaroc',
    description: `أرشيف يضم ${INITIAL_EXAMS.filter(e => e.correction_type !== 'sans_corrige').length} نموذج امتحان جامعي مرفق بعناصر الإجابة والحلول المقترحة لطلبة القانون والآداب والعلوم بالمغرب مجاناً.`,
    h1: 'نماذج الامتحانات الجامعية مع التصحيح وعناصر الإجابة',
    priority: '0.95',
    changefreq: 'daily',
    body: `
      <p style="margin: 1.5rem 0; font-size: 1rem; color: #475569;">نماذج امتحانات مرفقة بالحلول المقترحة وعناصر الإجابة أو التصحيح الموثق للمساعدة على التحضير للدورة العادية والاستدراكية.</p>
      <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-top: 1.5rem;">
        ${INITIAL_EXAMS.filter(ex => ex.correction_type !== 'sans_corrige').map(ex => {
          const uni = uniMap.get(ex.university_id);
          const ft = detectExamFileType(ex);
          return `
            <article style="padding: 1rem; border: 1px solid #d1fae5; border-radius: 0.75rem; background: white;">
              <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: #047857; margin-bottom: 0.35rem;">
                <span>${ex.correction_type === 'officiel' ? 'تصحيح رسمي موثق' : 'حل مقترح وعناصر إجابة'} · ${escapeHtml(ex.semester)}</span>
                <span>${escapeHtml(ft.badgeLabel)}</span>
              </div>
              <h2 style="font-size: 1rem; font-weight: 700; color: #0f172a; margin-bottom: 0.35rem;">
                <a href="/examens/${ex.slug}" style="color: #0f172a; text-decoration: none;">${escapeHtml(ex.title)}</a>
              </h2>
              <p style="font-size: 0.85rem; color: #475569; margin-bottom: 0.5rem;">${escapeHtml(uni?.name_ar || '')}</p>
              <a href="/examens/${ex.slug}" style="font-size: 0.85rem; color: #059669; font-weight: 700; text-decoration: none;">تحميل الامتحان مع الحل &larr;</a>
            </article>
          `;
        }).join('')}
      </section>
    `
  },
  {
    path: 'etablissements',
    title: 'دليل الكليات والمدارس العليا والمعاهد بالمغرب | ExamMaroc',
    description: 'دليل مؤسسات التعليم العالي بالمغرب: كليات العلوم القانونية والاقتصادية (FSJES)، كليات الآداب (FLSH)، كليات العلوم (FS)، المدارس العليا (ENCG, ENSA, EST).',
    h1: 'دليل كليات ومعاهد ومدارس التعليم العالي بالمغرب',
    priority: '0.85',
    changefreq: 'weekly',
    body: `
      <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-top: 2rem;">
        ${INITIAL_FACULTIES.slice(0, 30).map(f => {
          const uni = uniMap.get(f.university_id);
          return `
            <div style="padding: 1.25rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; background: white;">
              <h2 style="font-size: 1.1rem; font-weight: bold; color: #1e293b;">${escapeHtml(f.name_ar)}</h2>
              <p style="font-size: 0.85rem; color: #64748b; margin-top: 0.25rem;">${uni ? `<a href="/universites/${uni.slug}" style="color: #2563eb; text-decoration: none;">${escapeHtml(uni.name_ar)}</a>` : ''} — ${escapeHtml(f.city || '')}</p>
              <p style="font-size: 0.85rem; color: #475569; margin-top: 0.5rem;">${escapeHtml(f.description || '')}</p>
            </div>
          `;
        }).join('')}
      </section>
    `
  },
  {
    path: 'latest-exams',
    title: 'أحدث نماذج الامتحانات الجامعية المفحوصة | ExamMaroc',
    description: 'تابع أحدث نماذج الامتحانات الجامعية المفحوصة والموثقة بالمنصة مع عناصر الإجابة بصيغة PDF وأوراق مصورة.',
    h1: 'أحدث نماذج الامتحانات الجامعية',
    priority: '0.85',
    changefreq: 'daily',
    body: `
      <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-top: 1.5rem;">
        ${INITIAL_EXAMS.slice(0, 18).map(ex => `
          <div style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; background: white;">
            <h2 style="font-size: 1rem; font-weight: bold;"><a href="/examens/${ex.slug}" style="color: #0f172a; text-decoration: none;">${escapeHtml(ex.title)}</a></h2>
            <p style="font-size: 0.85rem; color: #64748b;">${escapeHtml(ex.semester)} · ${ex.year}</p>
          </div>
        `).join('')}
      </section>
    `
  },
  {
    path: 'subjects',
    title: 'دليل مواد ووحدات التعليم الجامعي بالمغرب | ExamMaroc',
    description: 'فهرس شامل لمواد ووحدات كليات القانون، الآداب، الدراسات الإنجليزية، التاريخ، والجغرافيا مع نماذج امتحانات كل مادة.',
    h1: 'دليل مواد ووحدات التعليم العالي بالمغرب',
    priority: '0.9',
    changefreq: 'weekly',
    body: `
      <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.75rem; margin-top: 2rem;">
        ${INITIAL_SUBJECTS.map(s => {
          const count = INITIAL_EXAMS.filter(e => e.subject_id === s.id).length;
          return `
            <div style="padding: 1rem; border: 1px solid ${count > 0 ? '#93c5fd' : '#e2e8f0'}; border-radius: 0.5rem; background: white;">
              <h2 style="font-size: 1rem; font-weight: bold; color: #1e293b;">
                <a href="/examens?subject=${encodeURIComponent(s.id)}" style="color: #1e293b; text-decoration: none;">${escapeHtml(s.name_ar)}</a>
              </h2>
              <p style="font-size: 0.85rem; color: #64748b;">${escapeHtml(s.name_fr)} — ${escapeHtml(s.semester || '')} (${count} نموذج)</p>
            </div>
          `;
        }).join('')}
      </section>
    `
  },
  {
    path: 'examens-master-maroc',
    title: 'نماذج امتحانات ولوج الماستر بالجامعات المغربية مع التصحيح PDF | ExamMaroc',
    description: 'تحميل نماذج امتحانات مباريات ولوج الماستر بالجامعات المغربية (FSJES، FLSH، FS) بصيغة PDF مجاناً مع التصحيحات النموذجية ومنهجية اجتياز الاختبارات الكتابية والشفوية.',
    h1: 'نماذج امتحانات ولوج الماستر بالجامعات المغربية مع عناصر الإجابة',
    priority: '0.9',
    changefreq: 'weekly',
    body: `
      <section style="margin: 2rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
        <h2 style="font-size: 1.3rem; font-weight: bold; color: #1e293b; margin-bottom: 0.5rem;">🎓 أرشيف مباريات ولوج الماستر بالمغرب</h2>
        <p style="color: #475569; font-size: 0.95rem; line-height: 1.7;">نماذج مواضيع مباريات سلك الماستر والماستر المتخصص في كليات الحقوق والاقتصاد والعلوم والآداب لجامعة محمد الخامس، الحسن الثاني، القاضي عياض، ابن زهر وباقي الجامعات المغربية.</p>
        <div style="margin-top: 1.5rem;">
          <a href="/examens?q=ماستر" style="display: inline-block; padding: 0.75rem 1.5rem; background: #2563eb; color: white; font-weight: bold; text-decoration: none; border-radius: 0.5rem;">تصفح جميع امتحانات الماستر &larr;</a>
        </div>
      </section>
    `
  },
  {
    path: 'guide-convocation-examens',
    title: 'دليل استدعاء الامتحانات وجداول المراقبة بالجامعات المغربية 2026 | ExamMaroc',
    description: 'دليل شامل لكيفية سحب استدعاء امتحانات الجامعات المغربية (Apogée / ENT)، جداول المراقبة للدورة العادية والاستدراكية والوثائق المطلوبة لدخول قاعات الاختبار.',
    h1: 'دليل استدعاء الامتحانات وجداول المراقبة بالجامعات المغربية 2026',
    priority: '0.9',
    changefreq: 'weekly',
    body: `
      <section style="margin: 2rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
        <h2 style="font-size: 1.3rem; font-weight: bold; color: #1e293b; margin-bottom: 0.5rem;">📋 خطوات سحب وطباعة الاستدعاء الفردي للامتحانات</h2>
        <ul style="list-style: disc; margin-right: 1.5rem; color: #475569; font-size: 0.95rem; line-height: 1.8;">
          <li>الدخول للبوابة الرقمية للطالب (ENT أو Apogée) الخاصة بكليتك وجامعتك.</li>
          <li>إدخال الرقم الوطني للطالب (CNE/مسار) ورقم التعريف الخاص بك.</li>
          <li>تحميل استدعاء الامتحان والتأكد من أرقام القاعات والمدرجات والمقاعد.</li>
          <li>طباعة الاستدعاء وإحضاره مرفقاً ببطاقة الطالب والبطاقة الوطنية للتعريف (CNIE).</li>
        </ul>
      </section>
    `
  },
  {
    path: 'studocu-maroc',
    title: 'أرشيف امتحانات الجامعات المغربية مجاناً بدون اشتراك | بديل مجاني لمنصات الوثائق | ExamMaroc',
    description: `تصفح وحمّل ${INITIAL_EXAMS.length} نموذج امتحان جامعي مغربي من كليات القانون والاقتصاد والآداب والعلوم بصيغة PDF مجاناً دون اشتراك أو إجبارية رفع وثائق.`,
    h1: 'أرشيف امتحانات الجامعات المغربية مجاناً بدون اشتراك',
    priority: '0.8',
    changefreq: 'weekly',
    body: `
      <section style="margin: 2rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
        <h2 style="font-size: 1.3rem; font-weight: bold; color: #1e293b; margin-bottom: 0.5rem;">وصول مجاني للنماذج المتوفرة بدون اشتراك</h2>
        <p style="color: #475569; font-size: 0.95rem; line-height: 1.7;">على عكس المنصات التي تفرض اشتراكات شهرية أو رفع عدة وثائق لفتح الصفحات، يتيح ExamMaroc تصفح وتحميل النماذج المتوفرة بصيغة PDF مجاناً دون تسجيل، مع التمييز الصريح بين التصحيح الموثق والحل المقترح.</p>
        <div style="margin-top: 1.5rem;">
          <a href="/examens" style="display: inline-block; padding: 0.75rem 1.5rem; background: #059669; color: white; font-weight: bold; text-decoration: none; border-radius: 0.5rem;">تصفح أرشيف الامتحانات المجاني &larr;</a>
        </div>
      </section>
    `
  },
  {
    path: 'resumes-cours',
    title: 'ملخصات دروس الجامعات المغربية PDF - كليات الحقوق والاقتصاد والآداب | ExamMaroc',
    description: 'أفضل ملخصات دروس الجامعات المغربية (FSJES, FLSH) بصيغة PDF مجاناً. ملخصات قانون الالتزامات والعقود، القانون الجنائي، المدخل للعلوم القانونية، Microéconomie، Comptabilité وغيرها.',
    h1: 'ملخصات دروس الجامعات المغربية (Résumés de Cours PDF)',
    priority: '0.95',
    changefreq: 'weekly',
    body: `
      <section style="margin: 2rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
        <h2 style="font-size: 1.3rem; font-weight: bold; color: #1e293b; margin-bottom: 0.5rem;">📚 ملخصات أكاديمية مركزة وموثقة للمراجعة السريعة</h2>
        <p style="color: #475569; font-size: 0.95rem; line-height: 1.7;">تجميعة شاملة لأهم ملخصات الوحدات والمواد الجامعية الأكثر طلباً لطلبة الإجازة الأساسية (S1 إلى S6) في كليات الحقوق والاقتصاد والآداب المغربية.</p>
        <div style="margin-top: 1.5rem; display: flex; gap: 1rem; flex-wrap: wrap;">
          <a href="/examens?q=ملخص" style="display: inline-block; padding: 0.75rem 1.5rem; background: #2563eb; color: white; font-weight: bold; text-decoration: none; border-radius: 0.5rem;">تصفح الملخصات &larr;</a>
          <a href="/examens-corriges" style="display: inline-block; padding: 0.75rem 1.5rem; background: #059669; color: white; font-weight: bold; text-decoration: none; border-radius: 0.5rem;">الامتحانات المصححة &larr;</a>
        </div>
      </section>
    `
  },
  {
    path: 'concours-recrutement-maroc',
    title: 'نماذج امتحانات مباريات التوظيف بالمغرب مع التصحيح PDF | ExamMaroc',
    description: 'أرشيف نماذج اختبارات مباريات التوظيف بالمغرب: مباراة الأهلية لمزاولة مهنة المحاماة، المنتدبين القضائيين، المحررين، مباريات التعليم CRMEF والوظيفة العمومية مع الحلول QCM وPDF.',
    h1: 'نماذج امتحانات مباريات التوظيف العمومي والمهني بالمغرب مع التصحيح',
    priority: '0.95',
    changefreq: 'weekly',
    body: `
      <section style="margin: 2rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
        <h2 style="font-size: 1.3rem; font-weight: bold; color: #1e293b; margin-bottom: 0.5rem;">⚖️ مباريات وزارة العدل والمهن القانونية والتعليم</h2>
        <p style="color: #475569; font-size: 0.95rem; line-height: 1.7;">نماذج مواضيع وأسئلة الاختبارات الكتابية بنظام QCM وأسئلة مقالية لمباراة المحاماة ومباريات وزارة العدل (منتدبين قضائيين ومحررين) وأطر الأكاديميات (التعليم) مع عناصر الإجابة والحلول المقترحة بصيغة PDF.</p>
        <div style="margin-top: 1.5rem;">
          <a href="/examens?q=مباراة" style="display: inline-block; padding: 0.75rem 1.5rem; background: #2563eb; color: white; font-weight: bold; text-decoration: none; border-radius: 0.5rem;">تحميل نماذج المباريات &larr;</a>
        </div>
      </section>
    `
  },
  {
    path: 'calcul-moyenne-lmd',
    title: 'حاسبة المعدل الجامعي المغرب LMD 2026 | حساب المعاوضة والوحدات',
    description: 'أداة مجانية لحساب المعدل العام للدورة (S1-S6) في الجامعات المغربية بنظام LMD، التحقق من شرط المعاوضة (Compensation)، وحساب النقطة المطلوبة في الدورة الاستدراكية.',
    keywords: 'حساب المعدل الجامعي المغرب, حاسبة المعدل LMD, حساب المعاوضة الجامعة المغربية, calcul moyenne semestre fsjes, نقطة الاستدراك الجامعة',
    h1: 'حاسبة المعدل الجامعي المغرب (نظام LMD) وحساب المعاوضة 2026',
    priority: '0.95',
    changefreq: 'weekly',
    schemas: [
      {
        '@type': 'WebApplication',
        'name': 'حاسبة المعدل الجامعي المغرب LMD - ExamMaroc',
        'url': `${BASE_URL}/calcul-moyenne-lmd`,
        'applicationCategory': 'EducationalApplication',
        'operatingSystem': 'Web',
        'inLanguage': 'ar-MA',
        'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'MAD' }
      },
      {
        '@type': 'FAQPage',
        'mainEntity': [
          {
            '@type': 'Question',
            'name': 'كيف يتم احتساب المعاوضة (Compensation) في الجامعة المغربية؟',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'يتحقق استيفاء الفصل بالمعاوضة (Valider par compensation) عندما يبلغ معدل الفصل العام 10/20 فما فوق، بشرط ألا تقل أي وحدة عن النقطة الإقصائية المعتمدة (غالباً 5/20 أو 7/20 حسب الكلية).'
            }
          },
          {
            '@type': 'Question',
            'name': 'متى يسقط الطالب في الدورة الاستدراكية إجبارياً؟',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'عند الحصول على نقطة أقل من النقطة الإقصائية (أقل من 5/20 أو 7/20) في وحدة واحدة، تجتاز الاستدراك فيها وجوباً حتى لو كان معدل الفصل يفوق 10/20.'
            }
          }
        ]
      }
    ],
    body: `
      <section style="margin: 1.5rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
        <h2 style="font-size: 1.3rem; font-weight: bold; color: #0f172a; margin-bottom: 0.75rem;">احسب معدلك الفصلي وتحقق من المعاوضة فوراً</h2>
        <p style="color: #475569; line-height: 1.8;">اختر مسلكك (القانون العربي، الاقتصاد والتدبير، العلوم SMIA/SMP، أو الدراسات الإنجليزية) وأدخل نقط الوحدات لحساب المعدل العام من 20، حالة كل وحدة (Validé / Rattrapage / Compensable)، والنقطة المطلوبة في الدورة الاستدراكية.</p>
        <div style="margin-top: 1.25rem; display: flex; flex-wrap: wrap; gap: 0.75rem;">
          <a href="/examens" style="padding: 0.65rem 1.25rem; background: #2563eb; color: white; border-radius: 0.5rem; text-decoration: none; font-weight: bold;">نماذج امتحانات الاستدراك PDF</a>
          <a href="/guide-etudiant-maroc" style="padding: 0.65rem 1.25rem; background: #f1f5f9; color: #0f172a; border-radius: 0.5rem; text-decoration: none; font-weight: bold;">شروط تجديد المنحة الجامعية</a>
        </div>
      </section>
    `
  },
  {
    path: 'qcm-entrainement',
    title: 'اختبارات QCM تفاعلية لطلبة الجامعات ومباريات التوظيف بالمغرب 2026 | ExamMaroc',
    description: 'تدرب مجاناً على أسئلة الاختبار متعدد الاختيارات (QCM) مع التصحيح الفوري، التعليل القانوني والعلمي، واحتساب النقطة من 20 لمواد الحقوق، الاقتصاد، الإنجليزية، ومباريات المحاماة والتعليم.',
    keywords: 'QCM القانون المغرب, QCM الاقتصاد والتدبير, اختبار QCM المحاماة, QCM المنتدبين القضائيين, اسئلة متعددة الاختيارات الجامعة المغربية',
    h1: 'منصة اختبارات QCM التفاعلية مع التصحيح والتعليل الفوري',
    priority: '0.95',
    changefreq: 'weekly',
    schemas: [
      {
        '@type': 'WebApplication',
        'name': 'محاكي اختبارات QCM للطلبة والمباريات بالمغرب - ExamMaroc',
        'url': `${BASE_URL}/qcm-entrainement`,
        'applicationCategory': 'EducationalApplication',
        'operatingSystem': 'Web',
        'inLanguage': 'ar-MA',
        'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'MAD' }
      }
    ],
    body: `
      <section style="margin: 1.5rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
        <h2 style="font-size: 1.3rem; font-weight: bold; color: #0f172a; margin-bottom: 0.75rem;">تدرب على نظام QCM الرسمي بالجامعات والمباريات</h2>
        <p style="color: #475569; line-height: 1.8;">اختر مسلكك (القانون بالعربية، الاقتصاد والتدبير، الدراسات الإنجليزية، أو مباريات المحاماة والمنتدبين القضائيين والتعليم CRMEF) مع إمكانية تفعيل نظام الخصم على الأجوبة الخاطئة (Barème Négatif) وعرض النتيجة على 20 مع التعليل.</p>
        <div style="margin-top: 1.25rem; display: flex; flex-wrap: wrap; gap: 0.75rem;">
          <a href="/concours-recrutement-maroc" style="padding: 0.65rem 1.25rem; background: #2563eb; color: white; border-radius: 0.5rem; text-decoration: none; font-weight: bold;">أرشيف مباريات التوظيف PDF</a>
          <a href="/examens/droit-arabe" style="padding: 0.65rem 1.25rem; background: #f1f5f9; color: #0f172a; border-radius: 0.5rem; text-decoration: none; font-weight: bold;">امتحانات القانون بالعربية</a>
        </div>
      </section>
    `
  },
  {
    path: 'guide-etudiant-maroc',
    title: 'دليل الطالب الجامعي بالمغرب 2026: منحتي Minhaty، الحي الجامعي، AMO والأبوجي',
    description: 'الدليل الشامل للطالب المغربي: مواعيد صرف شطور منحتي (Minhaty) 2026، محاكي تجديد المنحة حسب عدد الوحدات المستوفاة، التسجيل في الحي الجامعي ONOUSC، التأمين الصحي AMO، وشرح مصطلحات LMD والأبوجي.',
    keywords: 'منحتي 2026 المغرب, مواعيد صرف المنحة الجامعية, شروط تجديد المنحة LMD, التسجيل في الحي الجامعي ONOUSC, التغطية الصحية للطلبة AMO, دليل Apogee ENT',
    h1: 'الدليل الشامل للطالب الجامعي بالمغرب 2026: المنحة (Minhaty)، الحي الجامعي وAMO',
    priority: '0.95',
    changefreq: 'weekly',
    schemas: [
      {
        '@type': 'FAQPage',
        'mainEntity': [
          {
            '@type': 'Question',
            'name': 'كم تبلغ قيمة المنحة الجامعية الكاملة والنصفية بالمغرب (Minhaty)؟',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'تصل المنحة الكاملة للطلبة المقيمين خارج مدينة الكلية إلى 1900.20 درهم في الشطرين الأول والثاني و2533.60 درهم في الشطر الثالث (حوالي 6334 درهم سنوياً)، بينما تحدد المنحة النصفية بنسبة 50% عند تراجع معدل استيفاء الوحدات.'
            }
          },
          {
            '@type': 'Question',
            'name': 'كم وحدة يجب استيفاؤها لتجديد المنحة الجامعية كاملة؟',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'للاحتفاظ بالمنحة الكاملة (100%)، يُشترط عادةً استيفاء ما لا يقل عن 7 وحدات في السنة الجامعية (أو 10 وحدات للانتقال من الإجازة)، وفي حال استيفاء عدد أقل تنخفض المنحة إلى النصف أو تُوقف مؤقتاً.'
            }
          }
        ]
      }
    ],
    body: `
      <section style="margin: 1.5rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
        <h2 style="font-size: 1.3rem; font-weight: bold; color: #0f172a; margin-bottom: 0.75rem;">شطور المنحة الجامعية 2026 (Minhaty) والخدمات الطلابية</h2>
        <p style="color: #475569; line-height: 1.8;">تعرف على قيمة الشطر الأول والثاني والثالث من منحة التعليم العالي، محاكي نسبة تجديد المنحة حسب عدد الوحدات، روابط التسجيل في الحي الجامعي (ONOUSC) والتأمين الإجباري عن المرض (AMO Étudiant)، ومعجم المصطلحات الجامعية (Apogée, ENT, Compensation, Rattrapage).</p>
        <div style="margin-top: 1.25rem; display: flex; flex-wrap: wrap; gap: 0.75rem;">
          <a href="/calcul-moyenne-lmd" style="padding: 0.65rem 1.25rem; background: #2563eb; color: white; border-radius: 0.5rem; text-decoration: none; font-weight: bold;">حاسبة المعدل والوحدات المستوفاة</a>
          <a href="/guide-convocation-examens" style="padding: 0.65rem 1.25rem; background: #f1f5f9; color: #0f172a; border-radius: 0.5rem; text-decoration: none; font-weight: bold;">دليل الأبوجي واستدعاء الامتحان</a>
        </div>
      </section>
    `
  },
  {
    path: 'contact',
    title: 'اتصل بنا والإبلاغ عن روابط | ExamMaroc',
    description: 'تواصل مع إدارة منصة ExamMaroc للإبلاغ عن رابط لا يعمل، تصحيح خطأ في نموذج امتحان، أو اقتراح مساهمات أكاديمية لطلبة الجامعات المغربية.',
    h1: 'اتصل بنا والإبلاغ عن الملاحظات الأكاديمية',
    priority: '0.6',
    changefreq: 'monthly',
    body: `<p style="margin: 1.5rem 0;">تواصل معنا عبر واتساب +212 626-551379 أو عبر البريد الإلكتروني contact@exammaroc.online.</p>`
  },
  {
    path: 'about',
    title: 'عن منصة ExamMaroc - الأرشيف الأكاديمي المغربي | ExamMaroc',
    description: 'تعرف على رسالة ورؤية منصة ExamMaroc الهادفة لتسهيل وصول طلبة الجامعات المغربية لنماذج الامتحانات وعناصر الإجابة والحلول مجاناً.',
    h1: 'عن منصة ExamMaroc',
    priority: '0.6',
    changefreq: 'monthly',
    body: `<p style="margin: 1.5rem 0;">منصة أكاديمية طلابية مستقلة تقدم نماذج امتحانات الجامعات المغربية الـ 12 ومؤسسات التعليم العالي بصيغة PDF مجاناً.</p>`
  },
  {
    path: 'privacy-policy',
    title: 'سياسة الخصوصية | ExamMaroc',
    description: 'سياسة الخصوصية وحماية بيانات المستخدمين على منصة ExamMaroc.',
    h1: 'سياسة الخصوصية',
    priority: '0.3',
    changefreq: 'monthly',
    body: `<p style="margin: 1.5rem 0;">نحن في ExamMaroc نحترم خصوصية زوارنا ولا نقوم بتتبع أي بيانات شخصية حساسة.</p>`
  },
  {
    path: 'terms',
    title: 'شروط الاستخدام | ExamMaroc',
    description: 'شروط وقوانين استخدام منصة ExamMaroc الأكاديمية.',
    h1: 'شروط الاستخدام',
    priority: '0.3',
    changefreq: 'monthly',
    body: `<p style="margin: 1.5rem 0;">كافة المواد الأكاديمية منشورة لأغراض بيداغوجية ومراجعة علمية غير تجارية.</p>`
  },
  {
    path: 'dmca',
    title: 'حقوق النشر وحماية الملكية الفكرية DMCA | ExamMaroc',
    description: 'سياسة الملكية الفكرية وحقوق النشر DMCA في منصة ExamMaroc.',
    h1: 'حقوق الملكية الفكرية والنشر (DMCA)',
    priority: '0.3',
    changefreq: 'monthly',
    body: `<p style="margin: 1.5rem 0;">نحن نحترم حقوق الملكية الفكرية. في حال وجود أي استفسار أو اعتراض، يرجى مراسلتنا لحذف المادة فوراً.</p>`
  }
];

for (const hub of hubs) {
  const url = hub.path ? `${BASE_URL}/${hub.path}` : `${BASE_URL}/`;
  const breadcrumbs = [
    { name: 'الرئيسية', url: `${BASE_URL}/` }
  ];
  if (hub.path) {
    breadcrumbs.push({ name: hub.h1, url });
  }

  const html = generateHtml({
    relativePath: hub.path,
    url,
    title: hub.title,
    description: hub.description,
    keywords: hub.keywords,
    h1: hub.h1,
    breadcrumbs,
    schemas: hub.schemas || [],
    bodyHtml: hub.body
  });

  writePage(hub.path, html);
  recordUrl(url, hub.priority, hub.changefreq);
}

// -------------------------------------------------------------
// 1.5 DISCIPLINE PILLAR HUB PAGES (5 Major Tracks - Single Source of Truth)
// -------------------------------------------------------------
for (const disc of DISCIPLINE_LIST) {
  const url = `${BASE_URL}/examens/${disc.slug}`;
  const matchingExams = INITIAL_EXAMS.filter((exam) => {
    const prog = exam.program_id ? progMap.get(exam.program_id) : undefined;
    return matchDisciplineExam(disc.slug, exam, prog);
  });

  const schemas: any[] = [
    {
      '@type': 'CollectionPage',
      'name': disc.title,
      'description': disc.description,
      'url': url,
      'numberOfItems': matchingExams.length
    }
  ];

  if (disc.faqs.length > 0) {
    schemas.push({
      '@type': 'FAQPage',
      'mainEntity': disc.faqs.map(f => ({
        '@type': 'Question',
        'name': f.question,
        'acceptedAnswer': { '@type': 'Answer', 'text': f.answer }
      }))
    });
  }

  const visibleSems = (['S1', 'S2', 'S3', 'S4', 'S5', 'S6'] as const).filter(
    sem => sem === 'S1' || sem === 'S2' || sem === 'S3' || matchingExams.some(e => e.semester === sem)
  );

  // Universities with exams or programs matching this discipline
  const uniExamCounts = new Map<string, number>();
  for (const ex of matchingExams) {
    uniExamCounts.set(ex.university_id, (uniExamCounts.get(ex.university_id) || 0) + 1);
  }
  const uniProgSlugs = new Map<string, string>();
  for (const p of INITIAL_PROGRAMS) {
    if (disc.programSlugHints.some(hint => p.slug.toLowerCase().includes(hint))) {
      uniProgSlugs.set(p.university_id, p.slug);
    }
  }
  const linkedUnis = INITIAL_UNIVERSITIES
    .filter(u => uniExamCounts.has(u.id) || uniProgSlugs.has(u.id))
    .map(u => ({
      uni: u,
      count: uniExamCounts.get(u.id) || 0,
      progSlug: uniProgSlugs.get(u.id) || null
    }))
    .sort((a, b) => b.count - a.count);

  const bodyHtml = `
    <div style="space-y: 1.5rem;">
      ${visibleSems.map(sem => {
        const semExams = matchingExams.filter(e => e.semester === sem);
        const modules = disc.modulesBySemester[sem] || [];
        const coreGuides =
          (disc.slug === 'droit-arabe' || disc.slug === 'economie-gestion') &&
          (sem === 'S1' || sem === 'S2' || sem === 'S3')
            ? getSubjectsByDisciplineAndSemester(disc.slug, sem)
            : [];
        return `
          <section id="semester-${sem.toLowerCase()}" style="margin: 1.5rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
            <h2 style="font-size: 1.25rem; font-weight: bold; color: #0f172a; margin-bottom: 0.35rem;">امتحانات ${escapeHtml(disc.name_ar)} — الفصل ${sem}</h2>
            <p style="font-size: 0.875rem; color: #64748b; margin-bottom: 1rem;">الوحدات الأساسية: ${escapeHtml(modules.join(' · '))}</p>
            ${coreGuides.length > 0 ? `
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 0.75rem; margin-bottom: 1.25rem;">
                ${coreGuides.map(mod => {
                  const modExams = matchSubjectExams(mod, matchingExams);
                  return `
                    <div style="padding: 0.85rem; border: 1px solid #cbd5e1; border-radius: 0.5rem; background: #f8fafc;">
                      <a href="/examens/${mod.disciplineSlug}/${mod.slug}" style="font-weight: 700; color: #0f172a; text-decoration: none; display: block; margin-bottom: 0.25rem;">${escapeHtml(mod.name_ar)}</a>
                      <span style="font-size: 0.8rem; color: ${modExams.length > 0 ? '#047857' : '#b45309'}; font-weight: 700;">
                        ${modExams.length > 0 ? `${modExams.length} نموذج متوفر` : 'النماذج قيد الإضافة'}
                      </span>
                      ${modExams.length === 0 ? ` · <a href="/contact?subject=${encodeURIComponent(`${mod.name_ar} ${sem}`)}" style="font-size: 0.8rem; color: #2563eb;">اطلب المادة</a>` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            ` : ''}
            ${semExams.length > 0 ? `
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem;">
                ${semExams.map(e => `
                  <a href="/examens/${e.slug}" style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; text-decoration: none; color: #0f172a; display: block;">
                    <strong style="display: block; margin-bottom: 0.25rem;">${escapeHtml(ensureExamPrefix(e.title))}</strong>
                    <span style="font-size: 0.85rem; color: #2563eb;">${escapeHtml(e.semester)} · ${e.year} · ${e.correction_type === 'officiel' ? 'تصحيح رسمي موثق' : e.has_correction ? 'حل مقترح وعناصر إجابة' : 'موضوع الامتحان فقط'}</span>
                  </a>
                `).join('')}
              </div>
            ` : `
              <p style="font-size: 0.925rem; color: #475569; margin: 0;">النماذج قيد الإضافة والمراجعة حالياً. يمكنك <a href="/contact?subject=${encodeURIComponent(`${disc.name_ar} ${sem}`)}" style="color: #2563eb; font-weight: bold;">طلب المادة</a> أو التدرب عبر <a href="/qcm-entrainement" style="color: #2563eb; font-weight: bold;">بنك QCM</a>.</p>
            `}
          </section>
        `;
      }).join('')}

      ${linkedUnis.length > 0 ? `
        <section style="margin: 1.5rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
          <h2 style="font-size: 1.25rem; font-weight: bold; color: #0f172a; margin-bottom: 1rem;">الجامعات المغربية التي تدرّس ${escapeHtml(disc.name_ar)}</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.75rem;">
            ${linkedUnis.map(({ uni, count, progSlug }) => `
              <a href="${progSlug ? `/universites/${uni.slug}/${progSlug}` : `/universites/${uni.slug}`}" style="padding: 0.9rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; text-decoration: none; color: #0f172a; display: block;">
                <strong style="display: block;">${escapeHtml(uni.name_ar)}</strong>
                <span style="font-size: 0.85rem; color: #64748b;">${escapeHtml(uni.city_ar)} · ${count > 0 ? `${count} نموذج متوفر` : 'صفحة المسلك والوحدات'}</span>
              </a>
            `).join('')}
          </div>
        </section>
      ` : ''}

      ${disc.faqs.length > 0 ? `
        <section style="margin: 1.5rem 0; padding: 1.5rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
          <h2 style="font-size: 1.25rem; font-weight: bold; color: #0f172a; margin-bottom: 1rem;">الأسئلة المتكررة حول ${escapeHtml(disc.name_ar)}</h2>
          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${disc.faqs.map(f => `
              <div style="background: white; padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.5rem;">
                <h3 style="font-size: 1rem; font-weight: 700; color: #1e293b; margin-bottom: 0.35rem;">${escapeHtml(f.question)}</h3>
                <p style="font-size: 0.9rem; color: #475569; margin: 0;">${escapeHtml(f.answer)}</p>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}
    </div>
  `;

  const html = generateHtml({
    relativePath: `examens/${disc.slug}`,
    url,
    title: disc.title,
    description: disc.description,
    keywords: disc.keywords.join(', '),
    h1: disc.h1,
    breadcrumbs: [
      { name: 'الرئيسية', url: `${BASE_URL}/` },
      { name: 'الامتحانات', url: `${BASE_URL}/examens` },
      { name: disc.name_ar, url }
    ],
    schemas,
    bodyHtml
  });

  writePage(`examens/${disc.slug}`, html);
  recordUrl(url, '0.95', 'weekly');
}

// -------------------------------------------------------------
// 1.6 CORE SUBJECT PAGES (29 Droit Arabe & Économie-Gestion S1-S3 Pages)
// -------------------------------------------------------------
for (const guide of CORE_SUBJECT_GUIDES) {
  const relPath = `examens/${guide.disciplineSlug}/${guide.slug}`;
  const url = `${BASE_URL}/${relPath}`;
  const matchedExams = matchSubjectExams(guide, INITIAL_EXAMS);
  const summary = getSubjectSummary(guide);
  const qcms = getSubjectQcms(guide);
  const sisters = getSubjectsByDisciplineAndSemester(guide.disciplineSlug, guide.semester).filter(
    s => s.slug !== guide.slug
  );
  const discName = guide.disciplineSlug === 'droit-arabe' ? 'شعبة القانون باللغة العربية' : 'شعبة الاقتصاد والتدبير';

  const title = `امتحانات ${guide.name_ar} ${guide.semester} مع التصحيح PDF | ExamMaroc`;
  const description = matchedExams.length > 0
    ? `تحميل ${matchedExams.length} نموذج امتحان لمادة ${guide.name_ar} (${guide.name_fr}) للفصل ${guide.semester} بصيغة PDF مع عناصر الإجابة وتدريبات QCM.`
    : `صفحة مادة ${guide.name_ar} (${guide.name_fr}) للفصل ${guide.semester}: محاور المقرر، الملخصات وتدريبات QCM، مع التنبيه بأن نماذج الامتحانات قيد الإضافة.`;
  const h1 = `امتحانات ${guide.name_ar} ${guide.semester} مع التصحيح PDF`;

  const faqs = [
    {
      q: `هل تتوفر امتحانات ${guide.name_ar} ${guide.semester} بصيغة PDF حالياً؟`,
      a: matchedExams.length > 0
        ? `نعم، يتوفر حالياً ${matchedExams.length} نموذج امتحان لمادة ${guide.name_ar} (${guide.semester}) للتحميل المباشر مع توضيح حالة التصحيح.`
        : `نماذج امتحانات PDF لمادة ${guide.name_ar} (${guide.semester}) لا تزال قيد الإضافة والمراجعة حالياً. يمكنك الاطلاع على محاور المقرر أو طلب المادة عبر صفحة التواصل.`
    },
    {
      q: `ما هي محاور مقرر ${guide.name_ar} (${guide.semester})؟`,
      a: `تشمل المحاور الأساسية: ${guide.syllabusOutline.join('، ')}.`
    }
  ];

  const schemas: any[] = [
    {
      '@type': 'CollectionPage',
      'name': title,
      'description': description,
      'url': url,
      'numberOfItems': matchedExams.length
    },
    {
      '@type': 'FAQPage',
      'mainEntity': faqs.map(f => ({
        '@type': 'Question',
        'name': f.q,
        'acceptedAnswer': { '@type': 'Answer', 'text': f.a }
      }))
    }
  ];

  const bodyHtml = `
    <section style="margin: 1.5rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
      <h2 style="font-size: 1.25rem; font-weight: bold; color: #0f172a; margin-bottom: 0.75rem;">نماذج امتحانات ${escapeHtml(guide.name_ar)} ${escapeHtml(guide.semester)} PDF</h2>
      ${matchedExams.length > 0 ? `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem;">
          ${matchedExams.map(e => `
            <a href="/examens/${e.slug}" style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; text-decoration: none; color: #0f172a; display: block;">
              <strong style="display: block; margin-bottom: 0.25rem;">${escapeHtml(ensureExamPrefix(e.title))}</strong>
              <span style="font-size: 0.85rem; color: #2563eb;">${escapeHtml(e.semester)} · ${e.year} · ${e.correction_type === 'officiel' ? 'تصحيح رسمي موثق' : e.has_correction ? 'حل مقترح وعناصر إجابة' : 'موضوع الامتحان فقط'}</span>
            </a>
          `).join('')}
        </div>
      ` : `
        <p style="color: #92400e; background: #fffbeb; border: 1px dashed #fcd34d; padding: 1rem; border-radius: 0.5rem;">
          النماذج قيد الإضافة والمراجعة حالياً. <a href="/contact?subject=${encodeURIComponent(`${guide.name_ar} ${guide.semester}`)}" style="color: #2563eb; font-weight: bold;">اطلب هذه المادة</a> أو أرسل نموذج امتحان لمساعدة زملائك.
        </p>
      `}
    </section>

    <section style="margin: 1.5rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
      <h2 style="font-size: 1.25rem; font-weight: bold; color: #0f172a; margin-bottom: 0.75rem;">ملخص ${escapeHtml(guide.name_ar)} ${escapeHtml(guide.semester)}</h2>
      ${summary ? `
        <p style="font-weight: 700; color: #047857; margin-bottom: 0.5rem;">${escapeHtml(summary.title)} (${summary.pages} صفحات)</p>
        <p style="color: #475569; margin-bottom: 0.75rem;">${escapeHtml(summary.description)}</p>
        <a href="/resumes-cours" style="color: #2563eb; font-weight: bold;">قراءة الملخص في قسم الملخصات &larr;</a>
      ` : `
        <ul style="margin: 0; padding-right: 1.25rem; color: #334155; line-height: 1.9;">
          ${guide.syllabusOutline.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
      `}
    </section>

    <section style="margin: 1.5rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
      <h2 style="font-size: 1.25rem; font-weight: bold; color: #0f172a; margin-bottom: 0.75rem;">QCM ${escapeHtml(guide.name_ar)} مع التصحيح</h2>
      <p style="color: #475569; margin-bottom: 0.75rem;">
        ${qcms.length > 0 ? `تتوفر ${qcms.length} أسئلة QCM تفاعلية مع التعليل في صفحة المادة وبنك التدريب.` : 'يمكنك التدرب على أسئلة QCM المصححة في بنك التدريب التفاعلي.'}
      </p>
      <a href="/qcm-entrainement" style="color: #2563eb; font-weight: bold;">دخول بنك تدريبات QCM &larr;</a>
    </section>

    <section style="margin: 1.5rem 0; padding: 1.25rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
      <h2 style="font-size: 1.1rem; font-weight: bold; color: #0f172a; margin-bottom: 0.75rem;">مواد أخرى في ${escapeHtml(discName)} — الفصل ${escapeHtml(guide.semester)}</h2>
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
        ${sisters.map(s => `<a href="/examens/${s.disciplineSlug}/${s.slug}" style="padding: 0.45rem 0.85rem; background: white; border: 1px solid #cbd5e1; border-radius: 0.4rem; color: #1e293b; text-decoration: none; font-weight: 600;">${escapeHtml(s.name_ar)}</a>`).join('')}
        <a href="/examens/${guide.disciplineSlug}" style="padding: 0.45rem 0.85rem; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 0.4rem; color: #1d4ed8; text-decoration: none; font-weight: 700;">العودة إلى ${escapeHtml(discName)}</a>
      </div>
    </section>
  `;

  const html = generateHtml({
    relativePath: relPath,
    url,
    title,
    description,
    keywords: [
      `امتحانات ${guide.name_ar} ${guide.semester}`,
      `ملخص ${guide.name_ar} ${guide.semester}`,
      `QCM ${guide.name_ar}`,
      discName,
    ].join(', '),
    h1,
    breadcrumbs: [
      { name: 'الرئيسية', url: `${BASE_URL}/` },
      { name: 'الامتحانات', url: `${BASE_URL}/examens` },
      { name: discName, url: `${BASE_URL}/examens/${guide.disciplineSlug}` },
      { name: `${guide.name_ar} ${guide.semester}`, url }
    ],
    schemas,
    bodyHtml
  });

  writePage(relPath, html);
  recordUrl(url, '0.85', 'weekly');
}

// Render noindex HTML shells for utility/admin routes (excluded from sitemap)
const noindexRoutes = [
  {
    path: 'favoris',
    title: 'الامتحانات المحفوظة (المفضلة) | ExamMaroc',
    description: 'قائمة نماذج الامتحانات الجامعية المحفوظة لديك للمراجعة السريعة.',
    h1: 'الامتحانات المحفوظة في مفضلتك'
  },
  {
    path: 'search',
    title: 'البحث في أرشيف الامتحانات الجامعية | ExamMaroc',
    description: 'ابحث عن نماذج امتحانات الجامعات المغربية حسب المادة والكلية والفصل.',
    h1: 'البحث في نماذج الامتحانات'
  },
  {
    path: 'gestion-examens',
    title: 'إدارة الامتحانات | ExamMaroc',
    description: 'لوحة تدقيق وفحص روابط الامتحانات.',
    h1: 'إدارة وفحص الامتحانات'
  },
  {
    path: 'admin/audit',
    title: 'تدقيق الروابط | ExamMaroc',
    description: 'أداة التدقيق الإداري للروابط.',
    h1: 'تدقيق الروابط'
  }
];

for (const nr of noindexRoutes) {
  const noindexHtml = generateHtml({
    relativePath: nr.path,
    url: `${BASE_URL}/${nr.path}`,
    title: nr.title,
    description: nr.description,
    noindex: true,
    h1: nr.h1,
    breadcrumbs: [
      { name: 'الرئيسية', url: `${BASE_URL}/` },
      { name: nr.h1, url: `${BASE_URL}/${nr.path}` }
    ],
    schemas: [],
    bodyHtml: '<p style="margin: 1.5rem 0; color: #64748b;">جاري التحميل...</p>'
  });
  writePage(nr.path, noindexHtml);
}

// -------------------------------------------------------------
// 2. UNIVERSITIES (All 12)
// -------------------------------------------------------------
for (const uni of INITIAL_UNIVERSITIES) {
  const url = `${BASE_URL}/universites/${uni.slug}`;
  const faculties = INITIAL_FACULTIES.filter(f => f.university_id === uni.id);
  const uniExams = INITIAL_EXAMS.filter(e => e.university_id === uni.id);

  const title = `امتحانات ${uni.name_ar} 2026 مع الحلول وعناصر الإجابة PDF | ExamMaroc`;
  const description = `نماذج امتحانات كليات ${uni.name_ar} (${uni.name_fr} - ${uni.city_ar}) المتوفرة بصيغة PDF مع عناصر الإجابة والحلول وتواريخ الامتحانات 2026.`;
  const h1 = `امتحانات ${uni.name_ar} 2026 (${uni.name_fr})`;

  const faqs = [
    {
      q: `كيف يمكنني سحب استدعاء امتحانات ${uni.name_ar} 2026؟`,
      a: `يتم سحب استدعاء الامتحانات عبر المنصة الرقمية للشؤون الطلابية للكلية المعنية التابعة لـ ${uni.name_ar} بإدخال الرقم الوطني للطالب (مسار/CNE) ورقم التسجيل الأبوجي (Apogée) وطباعته في ورقة A4 واضحة.`
    },
    {
      q: `ما هي الوثائق المطلوبة لاجتياز امتحانات ${uni.name_ar}؟`,
      a: `يشترط إحضار: 1) الاستدعاء المطبوع للامتحان، 2) بطاقة الطالب أو شهادة التسجيل للموسم الحالي، 3) البطاقة الوطنية للتعريف الإلكترونية (CNIE).`
    },
    {
      q: `أين أجد نماذج امتحانات كليات ${uni.name_ar} مع التصحيح؟`,
      a: `يوفر موقع ExamMaroc أرشيفاً يضم النماذج المتوفرة لكليات ${uni.name_ar} (${faculties.map(f => f.name_ar).slice(0, 3).join('، ')}) بصيغة PDF مجاناً مع عناصر الإجابة والحلول.`
    }
  ];

  const bodyHtml = `
    <div style="background: #fffbeb; border: 1px solid #fef3c7; border-right: 4px solid #f59e0b; padding: 1.25rem; border-radius: 0.5rem; margin-bottom: 2rem;">
      <h2 style="font-weight: 700; color: #92400e; font-size: 1.1rem; margin-bottom: 0.5rem;">📅 مواعيد وتواريخ الامتحانات الرسمية 2026 (${escapeHtml(uni.name_ar)})</h2>
      <ul style="list-style: disc; margin-right: 1.5rem; color: #78350f; font-size: 0.95rem; line-height: 1.8;">
        <li>توقف الدراسة للدورة الربيعية: <strong>السبت 16 ماي 2026</strong></li>
        <li>انطلاق امتحانات الدورة الربيعية العادية: <strong>الإثنين 01 يونيو 2026</strong></li>
        <li>امتحانات الدورة الخريفية: <strong>يناير 2026</strong></li>
      </ul>
    </div>

    <section style="margin-top: 2rem;">
      <h2 style="font-size: 1.4rem; font-weight: bold; color: #0f172a; margin-bottom: 1rem;">الكليات والمؤسسات التابعة لـ ${escapeHtml(uni.name_ar)} (${faculties.length} مؤسسة)</h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem;">
        ${faculties.map(f => `
          <div style="padding: 1.25rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #ffffff;">
            <h3 style="font-weight: 700; font-size: 1.1rem; color: #1e293b; margin-bottom: 0.5rem;">${escapeHtml(f.name_ar)}</h3>
            <p style="font-size: 0.875rem; color: #64748b; margin-bottom: 0.5rem;">${escapeHtml(f.name_fr)} — ${escapeHtml(f.city || uni.city_ar)}</p>
            <p style="font-size: 0.85rem; color: #475569;">${escapeHtml(f.description || '')}</p>
          </div>
        `).join('')}
      </div>
    </section>

    <section style="margin-top: 2.5rem;">
      <h2 style="font-size: 1.4rem; font-weight: bold; color: #0f172a; margin-bottom: 1rem;">نماذج الامتحانات المتوفرة لـ ${escapeHtml(uni.name_ar)} (${uniExams.length} امتحان)</h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem;">
        ${uniExams.slice(0, 18).map(e => {
          const ft = detectExamFileType(e);
          return `
          <div style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; background: white;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <span style="font-size: 0.75rem; font-weight: bold; padding: 0.2rem 0.5rem; background: #eff6ff; color: #2563eb; border-radius: 0.25rem;">${escapeHtml(e.semester)}</span>
              <span style="font-size: 0.75rem; color: #64748b;">${e.year} (${e.session === 'normale' ? 'دورة عادية' : 'استدراك'}) · ${escapeHtml(ft.badgeLabel)}</span>
            </div>
            <h3 style="font-size: 1rem; font-weight: 700; color: #1e293b; margin-bottom: 0.5rem;">
              <a href="/examens/${e.slug}" style="color: #1e293b; text-decoration: none;">${escapeHtml(e.title)}</a>
            </h3>
            <a href="/examens/${e.slug}" style="display: inline-block; font-size: 0.85rem; color: #2563eb; font-weight: 600; text-decoration: none;">معاينة وتحميل النموذج &larr;</a>
          </div>
          `;
        }).join('')}
      </div>
    </section>

    <section style="margin-top: 2rem;">
      <h2 style="font-size: 1.35rem; font-weight: bold; color: #0f172a; margin-bottom: 0.75rem;">بوابات الشعب والتخصصات المتوفرة بـ ${escapeHtml(uni.name_ar)}</h2>
      <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
        ${DISCIPLINE_LIST.filter(d => {
          const uniProgs = INITIAL_PROGRAMS.filter(p => p.university_id === uni.id);
          const hasProg = uniProgs.some(p => d.programSlugHints.some(h => p.slug.toLowerCase().includes(h)));
          const hasEx = uniExams.some(ex => {
            const p = ex.program_id ? progMap.get(ex.program_id) : undefined;
            return matchDisciplineExam(d.slug, ex, p);
          });
          return hasProg || hasEx;
        }).map(d => `
          <a href="/examens/${d.slug}" style="padding: 0.55rem 1rem; background: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8; border-radius: 0.5rem; text-decoration: none; font-weight: 700; font-size: 0.9rem;">${escapeHtml(d.anchorText)} &larr;</a>
        `).join('')}
      </div>
    </section>

    <section style="margin-top: 2.5rem; background: #f8fafc; padding: 1.5rem; border-radius: 0.75rem;">
      <h2 style="font-size: 1.4rem; font-weight: bold; color: #0f172a; margin-bottom: 1rem;">الأسئلة الشائعة حول امتحانات ${escapeHtml(uni.name_ar)}</h2>
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        ${faqs.map(f => `
          <div style="background: white; padding: 1rem 1.25rem; border-radius: 0.5rem; border: 1px solid #e2e8f0;">
            <h3 style="font-size: 1rem; font-weight: 700; color: #1e293b; margin-bottom: 0.5rem;">${escapeHtml(f.q)}</h3>
            <p style="font-size: 0.925rem; color: #475569; line-height: 1.6;">${escapeHtml(f.a)}</p>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  const schemas: any[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      'name': uni.name_ar,
      'alternateName': uni.name_fr,
      'url': url,
      'description': description
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      'mainEntity': faqs.map(f => ({
        '@type': 'Question',
        'name': f.q,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': f.a
        }
      }))
    }
  ];

  const breadcrumbs = [
    { name: 'الرئيسية', url: `${BASE_URL}/` },
    { name: 'الجامعات المغربية', url: `${BASE_URL}/universites` },
    { name: uni.name_ar, url }
  ];

  const html = generateHtml({
    relativePath: `universites/${uni.slug}`,
    url,
    title,
    description,
    h1,
    breadcrumbs,
    schemas,
    bodyHtml
  });

  writePage(`universites/${uni.slug}`, html);
  recordUrl(url, uniExams.length > 0 ? '0.95' : '0.7', uniExams.length > 0 ? 'daily' : 'weekly');

  // Dedicated special landing routes for Ibn Zohr (retained for backward URL compatibility but not duplicated in sitemap)
  if (uni.slug === 'ibn-zohr') {
    writePage('examens-ibn-zohr', html);
    writePage('guide-examens-ibn-zohr', html);
  }
}

// -------------------------------------------------------------
// 2.5 ALL 43 PROGRAMS & FILIERES (High Intent Moroccan Search Pages)
// -------------------------------------------------------------
console.log(`Starting pre-rendering for all ${INITIAL_PROGRAMS.length} university programs...`);

for (const prog of INITIAL_PROGRAMS) {
  const uni = uniMap.get(prog.university_id);
  if (!uni) continue;
  const fac = facMap.get(prog.faculty_id || '');
  const progExams = INITIAL_EXAMS.filter(e => e.program_id === prog.id);
  const cleanProg = formatProgramName(prog.name_ar);
  const uniPhrase = formatUniversityWithPreposition(uni.name_ar, 'بـ');

  const relPath = `universites/${uni.slug}/${prog.slug}`;
  const url = `${BASE_URL}/${relPath}`;

  const title = `امتحانات ${cleanProg} (${prog.name_fr}) - ${uni.name_ar} مع الحلول PDF | ExamMaroc`;
  const description = `نماذج امتحانات ${cleanProg} (${prog.name_fr}) ${uniPhrase} للفصول من S1 إلى S6 بصيغة PDF مجاناً مع عناصر الإجابة والحلول المتوفرة للدورة العادية والاستدراكية.`;
  const h1 = `امتحانات ${cleanProg} (${prog.name_fr}) – ${uni.name_ar}`;

  const faqs = [
    {
      q: `أين أجد نماذج امتحانات ${cleanProg} ${uniPhrase} مع التصحيح؟`,
      a: `يوفر موقع ExamMaroc أرشيفاً يضم ${progExams.length} نموذج امتحان لشعبة ${cleanProg} في ${uni.name_ar} للفصول من S1 إلى S6 بصيغة PDF مجاناً مع عناصر الإجابة والحلول المتوفرة.`
    },
    {
      q: `هل تتوفر امتحانات الدورة العادية والاستدراكية؟`,
      a: `نعم، تغطي المنصة نماذج امتحانات الدورة العادية (Session Normale) والدورة الاستدراكية (Session Rattrapage) للسنوات المتوفرة مع توضيح حالة التصحيح في كل بطاقة.`
    },
    {
      q: `كيف أحمّل نماذج امتحانات ${cleanProg}؟`,
      a: `يمكنك اختيار الفصل الدراسي المطلوب (S1-S6) والضغط على أي امتحان لتحميله مباشرة بصيغة PDF أو استعراض أوراق الامتحان المصورة مجاناً وبدون تسجيل.`
    }
  ];

  const bodyHtml = `
    <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 1rem; padding: 1.5rem; margin-bottom: 2rem;">
      <span style="display: inline-block; padding: 0.25rem 0.75rem; background: #f3e8ff; color: #7e22ce; border-radius: 0.5rem; font-weight: 700; font-size: 0.85rem; margin-bottom: 0.75rem;">شعبة ومسلك جامعي</span>
      <h2 style="font-size: 1.5rem; font-weight: 800; color: #0f172a; margin-bottom: 0.5rem;">${escapeHtml(cleanProg)} (${escapeHtml(prog.name_fr)})</h2>
      <p style="font-size: 1rem; color: #64748b; margin-bottom: 1rem;">${escapeHtml(uni.name_ar)}${fac ? ` · ${escapeHtml(fac.name_ar)}` : ''}</p>
      ${prog.description ? `<p style="font-size: 0.95rem; color: #475569; line-height: 1.7;">${escapeHtml(prog.description)}</p>` : ''}
    </div>

    <!-- Quick Semester Links -->
    <div style="margin-bottom: 2rem;">
      <h3 style="font-size: 1.1rem; font-weight: 700; color: #1e293b; margin-bottom: 0.75rem;">تصفح امتحانات الشعبة حسب الفصل الدراسي:</h3>
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
        ${['S1', 'S2', 'S3', 'S4', 'S5', 'S6'].map(sem => {
          const semExams = progExams.filter(e => e.semester === sem);
          return `
            <a href="/examens?semester=${sem}" style="display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; background: white; border: 1px solid #cbd5e1; border-radius: 0.5rem; font-weight: 700; color: #2563eb; text-decoration: none; font-size: 0.9rem;">
              <span>الفصل ${sem}</span>
              <span style="font-size: 0.75rem; padding: 0.1rem 0.4rem; background: #eff6ff; border-radius: 0.25rem;">${semExams.length} نماذج</span>
            </a>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Program Exams Grid -->
    <section style="margin-bottom: 2.5rem;">
      <h3 style="font-size: 1.25rem; font-weight: 800; color: #0f172a; margin-bottom: 1rem;">أحدث نماذج امتحانات الشعبة المتوفرة (${progExams.length} نموذج):</h3>
      ${progExams.length === 0 ? `
        <div style="padding: 2rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem; text-align: center; color: #64748b;">
          <p>نماذج امتحانات هذه الشعبة قيد التوثيق والإضافة المستمرة.</p>
        </div>
      ` : `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem;">
          ${progExams.slice(0, 18).map(e => {
            const ft = detectExamFileType(e);
            return `
            <div style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: white;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <span style="font-size: 0.75rem; font-weight: 700; padding: 0.2rem 0.5rem; background: #eff6ff; color: #2563eb; border-radius: 0.25rem;">${escapeHtml(e.semester)}</span>
                <span style="font-size: 0.75rem; color: #64748b;">${e.year} (${e.session === 'normale' ? 'دورة عادية' : 'استدراك'}) · ${escapeHtml(ft.badgeLabel)}</span>
              </div>
              <h4 style="font-size: 0.95rem; font-weight: 700; color: #1e293b; margin-bottom: 0.5rem;">
                <a href="/examens/${e.slug}" style="color: #1e293b; text-decoration: none;">${escapeHtml(e.title)}</a>
              </h4>
              <a href="/examens/${e.slug}" style="font-size: 0.85rem; color: #2563eb; font-weight: 600; text-decoration: none;">معاينة وتحميل النموذج &larr;</a>
            </div>
            `;
          }).join('')}
        </div>
      `}
    </section>

    <!-- Program FAQs -->
    <section style="background: #f8fafc; padding: 1.5rem; border-radius: 0.75rem; border: 1px solid #e2e8f0;">
      <h3 style="font-size: 1.2rem; font-weight: 700; color: #0f172a; margin-bottom: 1rem;">الأسئلة الشائعة حول امتحانات ${escapeHtml(cleanProg)}</h3>
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        ${faqs.map(f => `
          <div style="background: white; padding: 1rem; border-radius: 0.5rem; border: 1px solid #e2e8f0;">
            <h4 style="font-size: 0.95rem; font-weight: 700; color: #1e293b; margin-bottom: 0.25rem;">${escapeHtml(f.q)}</h4>
            <p style="font-size: 0.9rem; color: #475569; line-height: 1.6;">${escapeHtml(f.a)}</p>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  const schemas: any[] = [
    {
      '@type': 'EducationalOccupationalProgram',
      'name': cleanProg,
      'alternateName': prog.name_fr,
      'description': description,
      'url': url,
      'provider': {
        '@type': 'EducationalOrganization',
        'name': uni.name_ar,
        'url': `${BASE_URL}/universites/${uni.slug}`
      },
      'educationalCredentialAwarded': prog.cycle || 'Licence Fondamentale'
    },
    {
      '@type': 'FAQPage',
      'mainEntity': faqs.map(f => ({
        '@type': 'Question',
        'name': f.q,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': f.a
        }
      }))
    }
  ];

  const breadcrumbs = [
    { name: 'الرئيسية', url: `${BASE_URL}/` },
    { name: 'الجامعات المغربية', url: `${BASE_URL}/universites` },
    { name: uni.name_ar, url: `${BASE_URL}/universites/${uni.slug}` },
    { name: cleanProg, url }
  ];

  const hasExams = progExams.length > 0;
  const html = generateHtml({
    relativePath: relPath,
    url,
    title: hasExams
      ? `امتحانات ${cleanProg} - ${uni.name_ar} | ExamMaroc`
      : title,
    description: hasExams
      ? `تصفح وحمّل ${progExams.length} نموذج امتحان مفحوص لشعبة ${cleanProg} (${prog.name_fr}) ${uniPhrase} للفصول S1-S6 مجاناً.`
      : description,
    noindex: !hasExams,
    h1,
    breadcrumbs,
    schemas,
    bodyHtml
  });

  writePage(relPath, html);
  // Only add active programs (>= 1 exam) to sitemap.xml to prevent Soft-404 crawl budget dilution
  if (hasExams) {
    recordUrl(url, '0.9', 'weekly');
  }
}

// -------------------------------------------------------------
// 3. ALL VERIFIED EXAMS (Pre-rendered for Instant Google Indexing!)
// -------------------------------------------------------------
console.log(`Starting pre-rendering for all ${INITIAL_EXAMS.length} exams...`);

for (const exam of INITIAL_EXAMS) {
  const uni = uniMap.get(exam.university_id);
  const fac = facMap.get(exam.faculty_id || '');
  const prog = progMap.get(exam.program_id || '');
  const sub = subMap.get(exam.subject_id || '');

  const fileInfo = detectExamFileType(exam);
  const cleanActionTitle = buildDownloadActionTitle(exam.title);
  const cleanExamTitle = ensureExamPrefix(exam.title);
  const facPhrase = fac ? formatFacultyWithPreposition(fac.name_ar, 'بـ') : '';
  const progPhrase = prog ? formatProgramName(prog.name_ar) : '';

  const sessionName = exam.session === 'normale' ? 'دورة عادية' : 'دورة استدراكية';
  const url = `${BASE_URL}/examens/${exam.slug}`;

  const fallbackTitle = exam.correction_type === 'officiel'
    ? `${cleanActionTitle} مع التصحيح [${fileInfo.badgeLabel}] | ExamMaroc`
    : `${cleanActionTitle} (${sessionName}) ${exam.year} [${fileInfo.badgeLabel}] | ExamMaroc`;

  const title = exam.seo_title || fallbackTitle;
  const headline = title.replace(/\s*\|\s*ExamMaroc\s*$/i, '');

  const fallbackDescription = `${cleanActionTitle} (${sessionName}) لسنة ${exam.year} (${fileInfo.badgeLabel}) مجاناً. ${
    exam.correction_type === 'officiel'
      ? 'يتضمن تصحيحاً رسمياً موثقاً للمراجعة والتحضير للامتحانات الجامعية.'
      : exam.has_correction
      ? 'يتضمن حلاً مقترحاً وعناصر إجابة للمراجعة والتحضير للامتحانات الجامعية.'
      : 'موضوع الامتحان فقط قابل للتحميل والطباعة للمراجعة والتحضير لاجتياز اختبارات الكلية.'
  } مخصص لطلبة ${uni ? uni.name_ar : 'الجامعات المغربية'}${facPhrase ? ` ${facPhrase}` : ''}${progPhrase ? `، ${progPhrase}` : ''}.`;

  const description = (exam.seo_description && exam.seo_description.length >= 120)
    ? exam.seo_description
    : fallbackDescription;

  const h1 = `${cleanActionTitle} - ${sessionName} ${exam.year}`;
  const primaryExamImage = (exam.image_urls && exam.image_urls.length > 0)
    ? exam.image_urls[0]
    : `${BASE_URL}/favicon.png`;

  // Find 4-6 genuinely related exams for strong internal PageRank linking
  const relatedExams = INITIAL_EXAMS
    .filter(other => other.id !== exam.id)
    .map(other => {
      let score = 0;
      if (other.subject_id && other.subject_id === exam.subject_id) score += 10;
      if (other.program_id && other.program_id === exam.program_id) score += 5;
      if (other.university_id === exam.university_id) score += 3;
      if (other.semester === exam.semester) score += 2;
      return { other, score };
    })
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(x => x.other);

  const breadcrumbs = [
    { name: 'الرئيسية', url: `${BASE_URL}/` },
    { name: 'الامتحانات', url: `${BASE_URL}/examens` }
  ];
  if (uni) {
    breadcrumbs.push({ name: uni.name_ar, url: `${BASE_URL}/universites/${uni.slug}` });
  }
  breadcrumbs.push({ name: cleanExamTitle, url });

  const faqs = [
    {
      q: `كيف يمكنني تحميل ${cleanExamTitle}؟`,
      a: fileInfo.isImages
        ? `يمكنك استعراض وتحميل أوراق الامتحان المصورة بدقة عالية بالضغط على زر التحميل المباشر أو استعراض كل ورقة ملء الشاشة.`
        : fileInfo.isFolder
        ? `يمكنك فتح مجلد ملفات الامتحان مباشرة على Google Drive مجاناً دون الحاجة لإنشاء حساب.`
        : fileInfo.isDoc
        ? `يمكنك تحميل هذا النموذج مباشرة بصيغة Word (DOCX) مجاناً عبر الرابط المباشر دون الحاجة لإنشاء حساب أو انتظار.`
        : `يمكنك تحميل هذا النموذج مباشرة بصيغة PDF مجاناً عبر الرابط المباشر في المنصة دون الحاجة لإنشاء حساب أو انتظار.`
    },
    {
      q: `هل يتوفر هذا الامتحان على عناصر الإجابة والتصحيح؟`,
      a: exam.correction_type === 'officiel'
        ? `نعم، يتضمن هذا النموذج تصحيحاً رسمياً موثقاً لمساعدتك في فهم صياغة الأجوبة.`
        : exam.has_correction
        ? `نعم، يتضمن هذا النموذج حلاً مقترحاً وعناصر إجابة للمراجعة والتحضير.`
        : `هذا الملف يتضمن موضوع الامتحان فقط (بدون تصحيح)، وتتوفر نماذج مرفقة بالحل في قسم الامتحانات المصححة.`
    },
    {
      q: `ما هي الشعبة والكلية الخاصة بهذا الامتحان؟`,
      a: `هذا الامتحان موجه لطلبة ${uni ? uni.name_ar : 'الجامعة'}${facPhrase ? ` ${facPhrase}` : ''}${progPhrase ? `، ${progPhrase}` : ''} للفصل الدراسي ${exam.semester}.`
    },
    {
      q: `هل نموذج ${cleanExamTitle} مخصص للدورة العادية أم الاستدراكية؟`,
      a: `النموذج خاص بـ ${sessionName} لسنة ${exam.year}، وهو مفيد للتحضير لكلا الدورتين (Session Normale & Rattrapage).`
    }
  ];

  const schemas: any[] = [
    {
      '@type': ['LearningResource', 'DigitalDocument'],
      '@id': `${url}#learning-resource`,
      'name': cleanExamTitle,
      'headline': headline,
      'description': description,
      'educationalLevel': 'Higher Education / التعليم العالي بالمغرب',
      'learningResourceType': 'Exam Paper',
      'educationalUse': 'Exam Preparation',
      'encodingFormat': fileInfo.mimeType || 'application/pdf',
      'inLanguage': exam.language === 'ar' ? 'ar-MA' : ['fr-MA', 'ar-MA'],
      'isAccessibleForFree': true,
      'datePublished': `${exam.year}-01-15`,
      'dateModified': exam.last_verified_date || '2026-11-12',
      'url': url,
      'thumbnailUrl': primaryExamImage,
      'image': (exam.image_urls && exam.image_urls.length > 0)
        ? exam.image_urls.map((imgUrl, idx) => ({
            '@type': 'ImageObject',
            'url': imgUrl,
            'caption': `${cleanExamTitle} - الصفحة ${idx + 1}`
          }))
        : primaryExamImage,
      'keywords': (exam.tags || []).join(', '),
      'associatedMedia': exam.source_url ? {
        '@type': 'MediaObject',
        'contentUrl': exam.source_url,
        'encodingFormat': fileInfo.mimeType || 'application/pdf'
      } : undefined,
      'publisher': {
        '@id': `${BASE_URL}/#organization`
      },
      'provider': uni ? {
        '@type': 'EducationalOrganization',
        'name': uni.name_ar,
        'alternateName': uni.name_fr,
        'url': `${BASE_URL}/universites/${uni.slug}`
      } : undefined,
      'about': sub ? {
        '@type': 'Course',
        'name': sub.name_ar,
        'alternateName': sub.name_fr,
        'courseCode': sub.slug
      } : undefined
    },
    {
      '@type': 'FAQPage',
      'mainEntity': faqs.map(f => ({
        '@type': 'Question',
        'name': f.q,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': f.a
        }
      }))
    }
  ];

  const examImagesHtml = (exam.image_urls && exam.image_urls.length > 0) ? `
    <section style="margin: 2rem 0;">
      <h2 style="font-size: 1.25rem; font-weight: bold; color: #0f172a; margin-bottom: 1rem;">أوراق نموذج ${escapeHtml(cleanExamTitle)} (${exam.image_urls.length} ${exam.image_urls.length === 1 ? 'صفحة' : 'صفحات'})</h2>
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        ${exam.image_urls.map((imgUrl, idx) => `
          <figure style="margin: 0; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #f8fafc; overflow: hidden;">
            <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(cleanExamTitle)} - الصفحة ${idx + 1} (${escapeHtml(uni?.name_ar || 'الجامعة المغربية')} - ${escapeHtml(exam.semester)})" loading="lazy" style="width: 100%; height: auto; display: block;" />
            <figcaption style="padding: 0.65rem 1rem; font-size: 0.85rem; color: #475569; background: #ffffff; border-top: 1px solid #e2e8f0;">
              الصفحة ${idx + 1} من ${exam.image_urls?.length || 1} — ${escapeHtml(cleanExamTitle)} (${escapeHtml(exam.semester)} · ${exam.year})
            </figcaption>
          </figure>
        `).join('')}
      </div>
    </section>
  ` : '';

  const relatedExamsHtml = relatedExams.length > 0 ? `
    <section style="margin-top: 2.5rem; padding-top: 1.5rem; border-top: 1px solid #e2e8f0;">
      <h2 style="font-size: 1.25rem; font-weight: bold; color: #0f172a; margin-bottom: 1rem;">نماذج امتحانات ذات صلة بالمادة والشعبة</h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem;">
        ${relatedExams.map(rel => {
          const rUni = uniMap.get(rel.university_id);
          const rFt = detectExamFileType(rel);
          return `
            <div style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; background: #f8fafc;">
              <span style="font-size: 0.75rem; color: #2563eb; font-weight: 700;">${escapeHtml(rel.semester)} · ${escapeHtml(rFt.badgeLabel)}</span>
              <h3 style="font-size: 0.95rem; font-weight: 700; margin: 0.35rem 0;">
                <a href="/examens/${rel.slug}" style="color: #0f172a; text-decoration: none;">${escapeHtml(rel.title)}</a>
              </h3>
              <p style="font-size: 0.8rem; color: #64748b; margin: 0;">${escapeHtml(rUni?.name_ar || '')} (${rel.year})</p>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  ` : '';

  const bodyHtml = `
    <article style="background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem; padding: 1.5rem; margin-bottom: 2rem;">
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.25rem;">
        <span style="background: #eff6ff; color: #2563eb; font-weight: bold; font-size: 0.85rem; padding: 0.35rem 0.75rem; border-radius: 0.375rem;">${escapeHtml(exam.semester)}</span>
        <span style="background: #f1f5f9; color: #475569; font-size: 0.85rem; padding: 0.35rem 0.75rem; border-radius: 0.375rem;">${escapeHtml(sessionName)}</span>
        <span style="background: #f1f5f9; color: #475569; font-size: 0.85rem; padding: 0.35rem 0.75rem; border-radius: 0.375rem;">سنة ${exam.year}</span>
        <span style="background: #f1f5f9; color: #0f172a; font-weight: bold; font-size: 0.85rem; padding: 0.35rem 0.75rem; border-radius: 0.375rem;">${escapeHtml(fileInfo.badgeLabel)}</span>
        ${exam.has_correction
          ? `<span style="background: #ecfdf5; color: #059669; font-weight: bold; font-size: 0.85rem; padding: 0.35rem 0.75rem; border-radius: 0.375rem;">${exam.correction_type === 'officiel' ? 'تصحيح رسمي موثق' : 'حل مقترح وعناصر إجابة'}</span>`
          : `<span style="background: #f1f5f9; color: #475569; font-size: 0.85rem; padding: 0.35rem 0.75rem; border-radius: 0.375rem;">موضوع الامتحان فقط</span>`}
      </div>

      ${exam.description ? `<p style="font-size: 1rem; color: #334155; line-height: 1.8; margin-bottom: 1.25rem;">${escapeHtml(exam.description)}</p>` : ''}

      ${exam.correction_notes ? `
        <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 0.5rem; padding: 0.85rem 1rem; margin-bottom: 1.25rem; font-size: 0.9rem; color: #065f46;">
          <strong>ملاحظة التصحيح والمحتوى:</strong> ${escapeHtml(exam.correction_notes)}
        </div>
      ` : ''}

      <dl style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; background: #f8fafc; padding: 1.25rem; border-radius: 0.5rem;">
        <div>
          <dt style="font-size: 0.8rem; color: #64748b; display: block;">الجامعة</dt>
          <dd style="margin: 0; font-weight: 700; color: #0f172a;">${uni ? `<a href="/universites/${uni.slug}" style="color: #0f172a; text-decoration: none;">${escapeHtml(uni.name_ar)}</a>` : 'جامعة مغربية'}</dd>
        </div>
        <div>
          <dt style="font-size: 0.8rem; color: #64748b; display: block;">الكلية</dt>
          <dd style="margin: 0; font-weight: 700; color: #0f172a;">${escapeHtml(fac?.name_ar || 'الكلية المعنية')}</dd>
        </div>
        <div>
          <dt style="font-size: 0.8rem; color: #64748b; display: block;">الشعبة</dt>
          <dd style="margin: 0; font-weight: 700; color: #0f172a;">${uni && prog ? `<a href="/universites/${uni.slug}/${prog.slug}" style="color: #0f172a; text-decoration: none;">${escapeHtml(progPhrase)}</a>` : escapeHtml(progPhrase || 'الإجازة الأساسية')}</dd>
        </div>
        <div>
          <dt style="font-size: 0.8rem; color: #64748b; display: block;">المادة</dt>
          <dd style="margin: 0; font-weight: 700; color: #0f172a;">${sub ? `<a href="/examens?subject=${encodeURIComponent(sub.id)}" style="color: #0f172a; text-decoration: none;">${escapeHtml(sub.name_ar)} (${escapeHtml(sub.name_fr)})</a>` : escapeHtml(exam.title)}</dd>
        </div>
        <div>
          <dt style="font-size: 0.8rem; color: #64748b; display: block;">الفصل الدراسي</dt>
          <dd style="margin: 0; font-weight: 700; color: #2563eb;">${escapeHtml(exam.semester)}</dd>
        </div>
        <div>
          <dt style="font-size: 0.8rem; color: #64748b; display: block;">السنة الجامعية</dt>
          <dd style="margin: 0; font-weight: 700; color: #0f172a;">${exam.year}</dd>
        </div>
        <div>
          <dt style="font-size: 0.8rem; color: #64748b; display: block;">الدورة</dt>
          <dd style="margin: 0; font-weight: 700; color: #0f172a;">${escapeHtml(sessionName)}</dd>
        </div>
        <div>
          <dt style="font-size: 0.8rem; color: #64748b; display: block;">نوع التصحيح</dt>
          <dd style="margin: 0; font-weight: 700; color: #059669;">${exam.correction_type === 'officiel' ? 'تصحيح رسمي موثق' : exam.has_correction ? 'حل مقترح وعناصر إجابة' : 'موضوع الامتحان فقط'}</dd>
        </div>
      </dl>

      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 0.75rem; padding: 1.5rem; text-align: center; margin: 2rem 0;">
        <h2 style="font-size: 1.25rem; font-weight: bold; color: #166534; margin-bottom: 0.5rem;">
          ${fileInfo.isImages ? 'تحميل أوراق الامتحان المصورة (JPG) مجاناً' : fileInfo.isFolder ? 'فتح مجلد ملفات الامتحان على Google Drive مجاناً' : fileInfo.isDoc ? 'تحميل نموذج الامتحان بصيغة Word (DOCX) مجاناً' : 'تحميل نموذج الامتحان بصيغة PDF مجاناً'}
        </h2>
        <p style="color: #15803d; font-size: 0.95rem; margin-bottom: 1.25rem;">
          ${fileInfo.isImages ? 'أوراق مصورة واضحة وعالية الدقة جاهزة للمراجعة والطباعة' : 'رابط مباشر ومفحوص 100% وجاهز للمراجعة والطباعة'}
        </p>
        <a href="${exam.source_url || '#'}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background: #16a34a; color: white; font-weight: bold; padding: 0.85rem 2rem; border-radius: 0.5rem; text-decoration: none; font-size: 1.05rem;">
          ${fileInfo.isImages ? '📥 تحميل أوراق الامتحان (JPG) الآن' : fileInfo.isFolder ? '📂 فتح مجلد الامتحان على Drive' : fileInfo.isDoc ? '📥 تحميل الامتحان Word (DOCX) الآن' : '📥 تحميل الامتحان PDF الآن'}
        </a>
      </div>

      ${examImagesHtml}

      <section style="margin-top: 2rem; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 0.75rem; padding: 1.25rem;">
        <h2 style="font-size: 1.15rem; font-weight: bold; color: #1e3a8a; margin-bottom: 0.5rem;">منهجية التحضير لاجتياز ${escapeHtml(sub?.name_ar || cleanExamTitle)} (${escapeHtml(exam.semester)})</h2>
        <p style="font-size: 0.925rem; color: #1e40af; margin: 0; line-height: 1.7;">
          لتحقيق أفضل نتيجة في مادة ${escapeHtml(sub?.name_ar || exam.title)} ${facPhrase ? escapeHtml(facPhrase) : 'بالكلية'}، ننصح بحل هذا النموذج ضمن التوقيت القانوني للامتحان قبل الاطلاع على عناصر الإجابة، ثم مقارنة منهجية التحليل والتعليل المعتمدة في ${escapeHtml(sessionName)} (${exam.year}).
        </p>
      </section>

      <section style="margin-top: 2rem;">
        <h2 style="font-size: 1.15rem; font-weight: bold; color: #0f172a; margin-bottom: 0.75rem;">روابط وتصنيفات أكاديمية ذات صلة</h2>
        <div style="display: flex; flex-wrap: wrap; gap: 0.65rem; font-size: 0.875rem;">
          ${uni ? `<a href="/universites/${uni.slug}" style="padding: 0.45rem 0.9rem; background: #f1f5f9; color: #1e293b; border-radius: 0.4rem; text-decoration: none; font-weight: 600;">امتحانات ${escapeHtml(uni.name_ar)}</a>` : ''}
          ${uni && prog ? `<a href="/universites/${uni.slug}/${prog.slug}" style="padding: 0.45rem 0.9rem; background: #f1f5f9; color: #1e293b; border-radius: 0.4rem; text-decoration: none; font-weight: 600;">${escapeHtml(progPhrase)}</a>` : ''}
          ${sub ? `<a href="/examens?subject=${encodeURIComponent(sub.id)}" style="padding: 0.45rem 0.9rem; background: #f1f5f9; color: #1e293b; border-radius: 0.4rem; text-decoration: none; font-weight: 600;">كل امتحانات ${escapeHtml(sub.name_ar)}</a>` : ''}
          <a href="/examens?semester=${encodeURIComponent(exam.semester)}" style="padding: 0.45rem 0.9rem; background: #eff6ff; color: #1d4ed8; border-radius: 0.4rem; text-decoration: none; font-weight: 600;">امتحانات الفصل ${escapeHtml(exam.semester)}</a>
          <a href="/examens-corriges" style="padding: 0.45rem 0.9rem; background: #ecfdf5; color: #047857; border-radius: 0.4rem; text-decoration: none; font-weight: 600;">الامتحانات المصححة</a>
        </div>
      </section>

      <section style="margin-top: 2.5rem;">
        <h2 style="font-size: 1.25rem; font-weight: bold; color: #0f172a; margin-bottom: 1rem;">أسئلة متكررة وإرشادات لاجتياز هذا الامتحان (${escapeHtml(fileInfo.badgeLabel)})</h2>
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          ${faqs.map(f => `
            <div style="border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem;">
              <h3 style="font-size: 0.95rem; font-weight: 700; color: #1e293b; margin-bottom: 0.25rem;">${escapeHtml(f.q)}</h3>
              <p style="font-size: 0.9rem; color: #475569; margin: 0;">${escapeHtml(f.a)}</p>
            </div>
          `).join('')}
        </div>
      </section>

      ${relatedExamsHtml}
    </article>
  `;

  const html = generateHtml({
    relativePath: `examens/${exam.slug}`,
    url,
    title,
    description,
    keywords: (exam.tags || []).join(', '),
    image: primaryExamImage,
    imageAlt: `${cleanExamTitle} - ${uni ? uni.name_ar : 'ExamMaroc'}`,
    ogType: 'article',
    h1,
    breadcrumbs,
    schemas,
    bodyHtml
  });

  writePage(`examens/${exam.slug}`, html);

  const sitemapImages: SitemapImage[] | undefined =
    exam.image_urls && exam.image_urls.length > 0
      ? exam.image_urls.map((imgUrl, idx) => ({
          loc: imgUrl,
          title: `${cleanExamTitle} - الصفحة ${idx + 1}`,
          caption: `${cleanExamTitle} (${uni?.name_ar || 'الجامعة المغربية'} - ${exam.semester})`
        }))
      : undefined;

  recordUrl(url, '0.9', 'monthly', exam.last_verified_date || today, sitemapImages);
}

console.log(`Pre-rendered ${INITIAL_EXAMS.length} exams successfully!`);

// -------------------------------------------------------------
// 4. WRITE UPDATED SITEMAP.XML (with Google Image Sitemap extension!)
// -------------------------------------------------------------
console.log(`Generating sitemap with ${sitemapUrls.length} URLs...`);

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sitemapUrls.map(u => {
  const imageXml = u.images && u.images.length > 0
    ? '\n' + u.images.map(img => `    <image:image>
      <image:loc>${escapeHtml(img.loc)}</image:loc>
      <image:title>${escapeHtml(img.title)}</image:title>${img.caption ? `\n      <image:caption>${escapeHtml(img.caption)}</image:caption>` : ''}
    </image:image>`).join('\n')
    : '';
  return `  <url>
    <loc>${escapeHtml(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${imageXml}
  </url>`;
}).join('\n')}
</urlset>`;

// Write to both public and dist
fs.writeFileSync(path.resolve('public/sitemap.xml'), sitemapXml, 'utf-8');
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
console.log(`Sitemap written successfully to public/sitemap.xml and dist/sitemap.xml! (${sitemapUrls.length} URLs)`);
