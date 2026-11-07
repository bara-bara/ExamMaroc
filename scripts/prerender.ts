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

interface RouteConfig {
  relativePath: string; // e.g. "examens/slug"
  url: string;
  title: string;
  description: string;
  keywords?: string;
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

  // 3. Replace Canonical
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${cfg.url}" />`
  );

  // 4. Replace Open Graph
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

  // 5. Build Breadcrumbs Schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': cfg.breadcrumbs.map((b, index) => ({
      '@type': 'ListItem',
      'position': index + 1,
      'name': b.name,
      'item': b.url
    }))
  };

  const allSchemas = [breadcrumbSchema, ...cfg.schemas];
  const schemaTags = allSchemas
    .map(s => `<script type="application/ld+json">${JSON.stringify(s)}</script>`)
    .join('\n');

  html = html.replace('</head>', `${schemaTags}\n</head>`);

  // 6. Inject semantic HTML inside <div id="root"> only for sub-pages, keeping homepage clean to prevent FOUC flash
  const rootContent = `
    <div style="min-height: 100vh; background-color: #F8FAFC; color: #0F172A; font-family: system-ui, -apple-system, sans-serif; line-height: 1.6;">
      <header style="background: #FFFFFF; border-bottom: 1px solid #E2E8F0; padding: 0.85rem 1.25rem; display: flex; align-items: center; justify-content: space-between;">
        <a href="/" style="display: flex; align-items: center; gap: 0.5rem; text-decoration: none; color: #0F172A; font-weight: 800; font-size: 1.1rem;">
          <span style="background: #2563EB; color: white; padding: 0.2rem 0.5rem; border-radius: 0.375rem; font-size: 0.8rem; font-weight: 900;">EM</span>
          <span>ExamMaroc</span>
        </a>
        <nav style="display: flex; gap: 1rem; font-size: 0.85rem;">
          <a href="/" style="color: #475569; text-decoration: none; font-weight: 600;">الرئيسية</a>
          <a href="/universites" style="color: #475569; text-decoration: none; font-weight: 600;">الجامعات</a>
          <a href="/examens" style="color: #475569; text-decoration: none; font-weight: 600;">الامتحانات</a>
          <a href="/examens-corriges" style="color: #2563EB; text-decoration: none; font-weight: 700;">المصححة</a>
        </nav>
      </header>
      <main style="max-width: 1200px; margin: 0 auto; padding: 1.5rem 1rem;">
        <nav aria-label="Breadcrumb" style="font-size: 0.875rem; margin-bottom: 1.5rem; color: #64748b;">
          ${cfg.breadcrumbs.map((b, i) => `
            ${i > 0 ? ' <span style="margin: 0 0.25rem;">&gt;</span> ' : ''}
            <a href="${b.url.replace(BASE_URL, '') || '/'}" style="color: #2563eb; text-decoration: none;">${escapeHtml(b.name)}</a>
          `).join('')}
        </nav>
        <header style="margin-bottom: 2rem;">
          <h1 style="font-size: 2rem; font-weight: 800; color: #0f172a; line-height: 1.3; margin-bottom: 0.75rem;">${escapeHtml(cfg.h1)}</h1>
          <p style="font-size: 1.1rem; color: #475569; line-height: 1.7;">${escapeHtml(cfg.description)}</p>
        </header>
        ${cfg.bodyHtml}
      </main>
      <footer style="margin-top: 3rem; padding: 2rem 1rem; border-top: 1px solid #e2e8f0; font-size: 0.875rem; color: #94a3b8; text-align: center; background: #FFFFFF;">
        <p>منصة ExamMaroc - الأرشيف الأكاديمي المفتوح لجميع امتحانات الجامعات المغربية الـ 12 مع التصحيح الرسمي بصيغة PDF مجاناً.</p>
        <p style="margin-top: 0.5rem;">
          <a href="/universites" style="color: #2563eb; text-decoration: none; margin: 0 0.5rem;">الجامعات المغربية</a> |
          <a href="/examens" style="color: #2563eb; text-decoration: none; margin: 0 0.5rem;">جميع الامتحانات</a> |
          <a href="/examens-corriges" style="color: #2563eb; text-decoration: none; margin: 0 0.5rem;">الامتحانات المصححة</a> |
          <a href="/etablissements" style="color: #2563eb; text-decoration: none; margin: 0 0.5rem;">الكليات والمعاهد</a>
        </p>
      </footer>
    </div>
  `;

  // On the homepage, keep root clean so React mounts with zero flash/FOUC
  if (cfg.relativePath !== '') {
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

const sitemapUrls: { loc: string; lastmod: string; changefreq: string; priority: string }[] = [];
const today = new Date().toISOString().split('T')[0];

function recordUrl(loc: string, priority: string = '0.8', changefreq: string = 'weekly') {
  sitemapUrls.push({
    loc,
    lastmod: today,
    changefreq,
    priority
  });
}

// -------------------------------------------------------------
// 1. HUB PAGES
// -------------------------------------------------------------
const hubs = [
  {
    path: '',
    title: 'ExamMaroc - جميع امتحانات الجامعات المغربية 2026 مع التصحيح [PDF مجاناً]',
    description: 'أكبر بنك لجميع امتحانات الجامعات المغربية الـ 12 مع عناصر الإجابة والحلول المعتمدة بصيغة PDF مجاناً. كليات القانون، الاقتصاد، الآداب، والعلوم.',
    h1: 'جميع امتحانات الجامعات المغربية في مكان واحد',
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
          <h2 style="font-size: 1.25rem; font-weight: bold; color: #1e293b; margin-bottom: 0.5rem;">📄 أكثر من 700 نموذج امتحان مع التصحيح</h2>
          <p style="color: #64748b; font-size: 0.95rem; margin-bottom: 1rem;">تحميل مباشر بصيغة PDF لجميع السداسيات من S1 إلى S6 للدورة العادية والاستدراكية.</p>
          <a href="/examens" style="color: #2563eb; font-weight: bold; text-decoration: none;">تصفح كافة الامتحانات &larr;</a>
        </div>
        <div style="padding: 1.5rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #ffffff;">
          <h2 style="font-size: 1.25rem; font-weight: bold; color: #1e293b; margin-bottom: 0.5rem;">✅ الامتحانات المصححة رسمياً</h2>
          <p style="color: #64748b; font-size: 0.95rem; margin-bottom: 1rem;">نماذج مصححة بعناصر الإجابة وسلم التنقيط المعتمد للتحضير المتفوق لاجتياز الاختبارات.</p>
          <a href="/examens-corriges" style="color: #2563eb; font-weight: bold; text-decoration: none;">تصفح النماذج المصححة &larr;</a>
        </div>
      </section>

      <!-- Moroccan Student Keywords Directory Matrix -->
      <section style="margin: 2.5rem 0; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 1rem; padding: 1.5rem;">
        <h2 style="font-size: 1.35rem; font-weight: 800; color: #0f172a; margin-bottom: 0.5rem;">🔥 بنك الكلمات والمواد الأكثر بحثاً للطلبة والتلاميذ بالمغرب</h2>
        <p style="color: #64748b; font-size: 0.95rem; margin-bottom: 1.5rem;">تصفح امتحانات أكثر من 50 مادة وشعبة الأكثر طلباً في كليات ومعاهد المملكة المغربية بصيغة PDF مع التصحيح:</p>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem;">
          <div style="background: white; padding: 1.25rem; border-radius: 0.75rem; border: 1px solid #e2e8f0;">
            <h3 style="font-weight: 800; font-size: 1.05rem; color: #047857; margin-bottom: 0.75rem;">⚖️ القانون باللغة العربية (FSJES)</h3>
            <ul style="list-style: none; padding: 0; margin: 0; font-size: 0.875rem; line-height: 2;">
              <li><a href="/examens?semester=S1&q=المدخل+لدراسة+القانون" style="color: #2563eb; text-decoration: none;">المدخل لدراسة القانون S1</a></li>
              <li><a href="/examens?semester=S1&q=المدخل+للشريعة+الإسلامية" style="color: #2563eb; text-decoration: none;">المدخل للشريعة الإسلامية S1</a></li>
              <li><a href="/examens?semester=S2&q=الالتزامات+والعقود" style="color: #2563eb; text-decoration: none;">النظرية العامة للالتزامات والعقود S2</a></li>
              <li><a href="/examens?semester=S2&q=القانون+الجنائي+العام" style="color: #2563eb; text-decoration: none;">القانون الجنائي العام S2</a></li>
              <li><a href="/examens?semester=S2&q=القانون+الدستوري" style="color: #2563eb; text-decoration: none;">القانون الدستوري والأنظمة السياسية S2</a></li>
              <li><a href="/examens?semester=S3&q=المسطرة+المدنية" style="color: #2563eb; text-decoration: none;">المسطرة المدنية والجنائية S3</a></li>
              <li><a href="/examens?semester=S3&q=المسؤولية+المدنية" style="color: #2563eb; text-decoration: none;">المسؤولية المدنية S3</a></li>
              <li><a href="/examens?semester=S4&q=قانون+الشركات" style="color: #2563eb; text-decoration: none;">قانون الشركات التجارية S4</a></li>
              <li><a href="/examens?semester=S5&q=صعوبات+المقاولة" style="color: #2563eb; text-decoration: none;">صعوبات المقاولة S5</a></li>
              <li><a href="/examens?semester=S6&q=المواريث+والتركات" style="color: #2563eb; text-decoration: none;">المواريث والتركات S6</a></li>
            </ul>
          </div>

          <div style="background: white; padding: 1.25rem; border-radius: 0.75rem; border: 1px solid #e2e8f0;">
            <h3 style="font-weight: 800; font-size: 1.05rem; color: #1d4ed8; margin-bottom: 0.75rem;">📊 الاقتصاد والتدبير (Sciences Éco)</h3>
            <ul style="list-style: none; padding: 0; margin: 0; font-size: 0.875rem; line-height: 2;">
              <li><a href="/examens?semester=S1&q=Microéconomie" style="color: #2563eb; text-decoration: none;">Microéconomie 1 S1</a></li>
              <li><a href="/examens?semester=S1&q=Macroéconomie" style="color: #2563eb; text-decoration: none;">Macroéconomie 1 S1</a></li>
              <li><a href="/examens?semester=S1&q=Comptabilité+Générale" style="color: #2563eb; text-decoration: none;">Comptabilité Générale S1</a></li>
              <li><a href="/examens?semester=S1&q=Management" style="color: #2563eb; text-decoration: none;">Management 1 S1</a></li>
              <li><a href="/examens?semester=S2&q=Algèbre" style="color: #2563eb; text-decoration: none;">Algèbre & Mathématiques S2</a></li>
              <li><a href="/examens?semester=S3&q=Économie+Monétaire" style="color: #2563eb; text-decoration: none;">Économie Monétaire 1 S3</a></li>
              <li><a href="/examens?semester=S3&q=Comptabilité+Analytique" style="color: #2563eb; text-decoration: none;">Comptabilité Analytique S3</a></li>
              <li><a href="/examens?semester=S3&q=Marketing" style="color: #2563eb; text-decoration: none;">Marketing Fondamental S3</a></li>
              <li><a href="/examens?semester=S4&q=Analyse+Financière" style="color: #2563eb; text-decoration: none;">Analyse Financière S4</a></li>
              <li><a href="/examens?semester=S5&q=Fiscalité" style="color: #2563eb; text-decoration: none;">Fiscalité des Entreprises S5</a></li>
            </ul>
          </div>

          <div style="background: white; padding: 1.25rem; border-radius: 0.75rem; border: 1px solid #e2e8f0;">
            <h3 style="font-weight: 800; font-size: 1.05rem; color: #7e22ce; margin-bottom: 0.75rem;">🔬 العلوم والآداب (Sciences & FLSH)</h3>
            <ul style="list-style: none; padding: 0; margin: 0; font-size: 0.875rem; line-height: 2;">
              <li><a href="/examens?semester=S1&q=Reading+Comprehension" style="color: #2563eb; text-decoration: none;">Reading Comprehension S1 (English)</a></li>
              <li><a href="/examens?semester=S1&q=Grammar" style="color: #2563eb; text-decoration: none;">Grammar 1 S1 (English Studies)</a></li>
              <li><a href="/examens?semester=S1&q=Analyse" style="color: #2563eb; text-decoration: none;">Analyse 1 S1 (SMIA/SMPC)</a></li>
              <li><a href="/examens?semester=S1&q=Algèbre" style="color: #2563eb; text-decoration: none;">Algèbre 1 S1</a></li>
              <li><a href="/examens?semester=S1&q=Mécanique" style="color: #2563eb; text-decoration: none;">Mécanique du Point S1</a></li>
              <li><a href="/examens?semester=S1&q=Thermodynamique" style="color: #2563eb; text-decoration: none;">Thermodynamique S1</a></li>
              <li><a href="/examens?semester=S2&q=Algorithmique" style="color: #2563eb; text-decoration: none;">Algorithmique et Langage C S2</a></li>
              <li><a href="/examens?semester=S3&q=Bases+de+Données" style="color: #2563eb; text-decoration: none;">Bases de Données (SQL) S3</a></li>
            </ul>
          </div>
        </div>
      </section>
    `
  },
  {
    path: 'universites',
    title: 'دليل الجامعات المغربية الـ 12 - نماذج امتحانات رسمية مع التصحيح | ExamMaroc',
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
    title: 'مستودع امتحانات الجامعات المغربية مع التصحيح PDF | ExamMaroc',
    description: 'أرشيف امتحانات كليات الحقوق والاقتصاد والآداب والعلوم بالمغرب لجميع الفصول S1, S2, S3, S4, S5, S6 بصيغة PDF برابط مباشر مجاناً.',
    h1: 'مستودع نماذج امتحانات الجامعات المغربية الرسمية',
    priority: '0.95',
    changefreq: 'daily',
    body: `
      <p style="margin: 1.5rem 0; font-size: 1rem; color: #475569;">تصفح آلاف الامتحانات الرسمية المصنفة حسب الجامعة والكلية والشعبة والدورة والسنة مع إمكانية التحميل المباشر بصيغة PDF.</p>
    `
  },
  {
    path: 'examens-corriges',
    title: 'امتحانات جامعية مصححة مع سلم التنقيط PDF | ExamMaroc',
    description: 'نماذج امتحانات جامعية مصححة مع عناصر الإجابة وسلم التنقيط المعتمد لطلبة القانون والاقتصاد والتدبير والآداب والعلوم مجاناً بصيغة PDF.',
    h1: 'نماذج الامتحانات الجامعية المصححة رسمياً مع عناصر الإجابة',
    priority: '0.95',
    changefreq: 'daily',
    body: `
      <p style="margin: 1.5rem 0; font-size: 1rem; color: #475569;">مجموعة مختارة من أفضل نماذج الامتحانات المرفقة بعناصر الإجابة النموذجية وسلم التنقيط المعتمد من الأساتذة المحاضرين لضمان أعلى المراتب في الامتحانات الجامعية.</p>
    `
  },
  {
    path: 'etablissements',
    title: 'دليل الكليات والمدارس العليا والمعاهد بالمغرب | ExamMaroc',
    description: 'دليل مؤسسات التعليم العالي بالمغرب: كليات العلوم القانونية والاقتصادية (FSJES)، كليات الآداب (FLSH)، كليات العلوم (FS)، المدارس العليا (ENCG, ENSA, EST).',
    h1: 'دليل كليات ومعاهد ومدارس التعليم العالي بالمغرب',
    priority: '0.9',
    changefreq: 'weekly',
    body: `
      <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-top: 2rem;">
        ${INITIAL_FACULTIES.slice(0, 30).map(f => {
          const uni = uniMap.get(f.university_id);
          return `
            <div style="padding: 1.25rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; background: white;">
              <h2 style="font-size: 1.1rem; font-weight: bold; color: #1e293b;">${escapeHtml(f.name_ar)}</h2>
              <p style="font-size: 0.85rem; color: #64748b; margin-top: 0.25rem;">${escapeHtml(uni?.name_ar || '')} — ${escapeHtml(f.city || '')}</p>
              <p style="font-size: 0.85rem; color: #475569; margin-top: 0.5rem;">${escapeHtml(f.description || '')}</p>
            </div>
          `;
        }).join('')}
      </section>
    `
  },
  {
    path: 'latest-exams',
    title: 'أحدث نماذج الامتحانات الجامعية المضافة 2026 | ExamMaroc',
    description: 'تابع آخر نماذج الامتحانات الجامعية المضافة حديثاً لموسم 2025/2026 مع التصحيح للدورة العادية والاستدراكية بصيغة PDF.',
    h1: 'أحدث نماذج الامتحانات الجامعية 2026',
    priority: '0.9',
    changefreq: 'daily',
    body: `<p style="margin: 1.5rem 0;">يتم تحديث هذه الصفحة يومياً بنماذج الامتحانات الأحدث المضافة من مختلف كليات المغرب.</p>`
  },
  {
    path: 'subjects',
    title: 'دليل مواد ووحدات التعليم الجامعي بالمغرب | ExamMaroc',
    description: 'فهرس شامل لجميع مواد ووحدات كليات القانون، الاقتصاد والتدبير، الآداب، والعلوم لجميع الفصول S1-S6 مع امتحانات كل مادة.',
    h1: 'دليل مواد ووحدات التعليم العالي بالمغرب',
    priority: '0.9',
    changefreq: 'weekly',
    body: `
      <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.75rem; margin-top: 2rem;">
        ${INITIAL_SUBJECTS.map(s => `
          <div style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; background: white;">
            <h2 style="font-size: 1rem; font-weight: bold; color: #1e293b;">${escapeHtml(s.name_ar)}</h2>
            <p style="font-size: 0.85rem; color: #64748b;">${escapeHtml(s.name_fr)} — ${escapeHtml(s.semester || '')}</p>
          </div>
        `).join('')}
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
    title: 'بديل Studocu المغربي المجاني 100% | امتحانات جامعية وحلول PDF بدون اشتراك',
    description: 'البديل المغربي الأول لمنصة Studocu: تصفح ونزّل آلاف نماذج امتحانات كليات المغرب (FSJES, FST, FLSH) مع التصحيح المعتمد بصيغة PDF مجاناً دون دفع أو رفع وثائق.',
    h1: 'أفضل بديل مجاني لمنصة Studocu في الجامعات المغربية',
    priority: '0.9',
    changefreq: 'weekly',
    body: `
      <section style="margin: 2rem 0; padding: 1.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem;">
        <h2 style="font-size: 1.3rem; font-weight: bold; color: #1e293b; margin-bottom: 0.5rem;">🌟 لماذا ExamMaroc بديل مثالي مجاني؟</h2>
        <p style="color: #475569; font-size: 0.95rem; line-height: 1.7;">على عكس المنصات التي تفرض اشتراكات شهرية مدفوعة بالعملة الصعبة أو تعتيم الصفحات (Blur)، يوفر ExamMaroc وصولاً كاملاً ومجانياً لجميع نماذج الامتحانات الرسمية وعناصر الإجابة المعتمدة بصيغة PDF نقية وقابلة للتحميل والطباعة مباشرة وبدون تسجيل.</p>
        <div style="margin-top: 1.5rem;">
          <a href="/examens" style="display: inline-block; padding: 0.75rem 1.5rem; background: #059669; color: white; font-weight: bold; text-decoration: none; border-radius: 0.5rem;">تصفح بنك الامتحانات المجاني بالكامل &larr;</a>
        </div>
      </section>
    `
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
    h1: hub.h1,
    breadcrumbs,
    schemas: [],
    bodyHtml: hub.body
  });

  writePage(hub.path, html);
  recordUrl(url, hub.priority, hub.changefreq);
}

// -------------------------------------------------------------
// 2. UNIVERSITIES (All 12)
// -------------------------------------------------------------
for (const uni of INITIAL_UNIVERSITIES) {
  const url = `${BASE_URL}/universites/${uni.slug}`;
  const faculties = INITIAL_FACULTIES.filter(f => f.university_id === uni.id);
  const uniExams = INITIAL_EXAMS.filter(e => e.university_id === uni.id);

  const title = `امتحانات ${uni.name_ar} 2026 مع التصحيح PDF | ExamMaroc`;
  const description = `نماذج امتحانات كليات ${uni.name_ar} (${uni.name_fr} - ${uni.city_ar}) لجميع الفصول S1, S2, S3, S4, S5, S6 بصيغة PDF مع التصحيح وسلم التنقيط وتواريخ الامتحانات 2026.`;
  const h1 = `امتحانات ${uni.name_ar} 2026 (${uni.name_fr}) - النماذج الرسمية والتصحيح`;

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
      a: `يوفر موقع ExamMaroc مكتبة كاملة لجميع امتحانات كليات ${uni.name_ar} (${faculties.map(f => f.name_ar).slice(0, 3).join('، ')}) بصيغة PDF مجاناً مع عناصر الإجابة المعتمدة.`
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
        ${uniExams.slice(0, 18).map(e => `
          <div style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; background: white;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <span style="font-size: 0.75rem; font-weight: bold; padding: 0.2rem 0.5rem; background: #eff6ff; color: #2563eb; border-radius: 0.25rem;">${escapeHtml(e.semester)}</span>
              <span style="font-size: 0.75rem; color: #64748b;">${e.year} (${e.session === 'normale' ? 'دورة عادية' : 'استدراك'})</span>
            </div>
            <h3 style="font-size: 1rem; font-weight: 700; color: #1e293b; margin-bottom: 0.5rem;">
              <a href="/examens/${e.slug}" style="color: #1e293b; text-decoration: none;">${escapeHtml(e.title)}</a>
            </h3>
            <a href="/examens/${e.slug}" style="display: inline-block; font-size: 0.85rem; color: #2563eb; font-weight: 600; text-decoration: none;">تحميل الامتحان والتصحيح PDF &larr;</a>
          </div>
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
  recordUrl(url, '0.95', 'daily');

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

  const title = `امتحانات ${cleanProg} (${prog.name_fr}) - ${uni.name_ar} مع التصحيح PDF | ExamMaroc`;
  const description = `نماذج امتحانات ${cleanProg} (${prog.name_fr}) ${uniPhrase} للفصول من S1 إلى S6 بصيغة PDF مجاناً مع عناصر الإجابة والحلول المعتمدة للدورة العادية والاستدراكية.`;
  const h1 = `امتحانات ${cleanProg} (${prog.name_fr}) – ${uni.name_ar}`;

  const faqs = [
    {
      q: `أين أجد نماذج امتحانات ${cleanProg} ${uniPhrase} مع التصحيح؟`,
      a: `يوفر موقع ExamMaroc أرشيفاً يضم ${progExams.length} نموذج امتحان لشعبة ${cleanProg} في ${uni.name_ar} للفصول من S1 إلى S6 بصيغة PDF مجاناً مع عناصر الإجابة والتصحيح.`
    },
    {
      q: `هل تتوفر امتحانات الدورة العادية والاستدراكية؟`,
      a: `نعم، تغطي المنصة نماذج امتحانات الدورة العادية (Session Normale) والدورة الاستدراكية (Session Rattrapage) للسنوات الأخيرة مع الحلول المعتمدة.`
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
          ${progExams.slice(0, 18).map(e => `
            <div style="padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: white;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <span style="font-size: 0.75rem; font-weight: 700; padding: 0.2rem 0.5rem; background: #eff6ff; color: #2563eb; border-radius: 0.25rem;">${escapeHtml(e.semester)}</span>
                <span style="font-size: 0.75rem; color: #64748b;">${e.year} (${e.session === 'normale' ? 'دورة عادية' : 'استدراك'})</span>
              </div>
              <h4 style="font-size: 0.95rem; font-weight: 700; color: #1e293b; margin-bottom: 0.5rem;">
                <a href="/examens/${e.slug}" style="color: #1e293b; text-decoration: none;">${escapeHtml(e.title)}</a>
              </h4>
              <a href="/examens/${e.slug}" style="font-size: 0.85rem; color: #2563eb; font-weight: 600; text-decoration: none;">تحميل النموذج PDF &larr;</a>
            </div>
          `).join('')}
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
      '@context': 'https://schema.org',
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
    { name: uni.name_ar, url: `${BASE_URL}/universites/${uni.slug}` },
    { name: cleanProg, url }
  ];

  const html = generateHtml({
    relativePath: relPath,
    url,
    title,
    description,
    h1,
    breadcrumbs,
    schemas,
    bodyHtml
  });

  writePage(relPath, html);
  recordUrl(url, '0.9', 'weekly');
}

// -------------------------------------------------------------
// 3. ALL 722 EXAMS (Pre-rendered for Instant Google Indexing!)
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

  const title = exam.correction_type === 'officiel'
    ? `${cleanActionTitle} مع التصحيح النموذجي الرسمي [${fileInfo.isImages ? 'أوراق مصورة JPG' : 'PDF'}] | ExamMaroc`
    : `${cleanActionTitle} (${sessionName}) ${exam.year} [${fileInfo.isImages ? 'أوراق مصورة JPG' : 'PDF'}] | ExamMaroc`;

  const description = `${cleanActionTitle} (${sessionName}) لسنة ${exam.year} ${
    fileInfo.isImages ? 'بأوراق مصورة واضحة وعالية الدقة (JPG)' : 'بصيغة PDF'
  } مجاناً. ${
    exam.has_correction
      ? 'يتضمن عناصر الإجابة الرسمية وسلّم التنقيط المعتمد للمراجعة والتحضير للدورة العادية والاستدراكية.'
      : 'نسخة واضحة قابلة للتحميل والطباعة للمراجعة والتحضير لاجتياز اختبارات الكلية.'
  } مخصص لطلبة ${uni ? uni.name_ar : 'الجامعات المغربية'}${facPhrase ? ` ${facPhrase}` : ''}${progPhrase ? `، ${progPhrase}` : ''}.`;

  const h1 = `${cleanActionTitle} - ${sessionName} ${exam.year}`;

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
        : `يمكنك تحميل هذا النموذج مباشرة بصيغة PDF مجاناً عبر الرابط المباشر في المنصة دون الحاجة لإنشاء حساب أو انتظار.`
    },
    {
      q: `هل يتوفر هذا الامتحان على عناصر الإجابة والتصحيح؟`,
      a: exam.has_correction
        ? `نعم، يتضمن هذا النموذج عناصر الإجابة المعتمدة لمساعدتك في فهم صياغة الأجوبة النموذجية.`
        : `هذا الملف يتضمن نص أسئلة الامتحان الأصلي، وتتوفر نماذج مصححة أخرى لنفس المادة في قسم الامتحانات المصححة.`
    },
    {
      q: `ما هي الشعبة والكلية الخاصة بهذا الامتحان؟`,
      a: `هذا الامتحان موجه لطلبة ${uni ? uni.name_ar : 'الجامعة'}${facPhrase ? ` ${facPhrase}` : ''}${progPhrase ? `، ${progPhrase}` : ''} للفصل الدراسي ${exam.semester}.`
    }
  ];

  const schemas: any[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      '@id': `${url}#learning-resource`,
      'name': cleanExamTitle,
      'description': description,
      'educationalLevel': 'Higher Education / الجامعة المغربية',
      'learningResourceType': 'Exam Paper',
      'encodingFormat': fileInfo.mimeType || 'application/pdf',
      'isAccessibleForFree': true,
      'datePublished': `${exam.year}-01-15`,
      'url': url,
      'provider': uni ? {
        '@type': 'EducationalOrganization',
        'name': uni.name_ar,
        'url': `${BASE_URL}/universites/${uni.slug}`
      } : undefined,
      'about': sub ? {
        '@type': 'Course',
        'name': sub.name_ar,
        'courseCode': sub.slug
      } : undefined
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

  const bodyHtml = `
    <article style="background: white; border: 1px solid #e2e8f0; border-radius: 0.75rem; padding: 1.5rem; margin-bottom: 2rem;">
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.5rem;">
        <span style="background: #eff6ff; color: #2563eb; font-weight: bold; font-size: 0.85rem; padding: 0.35rem 0.75rem; border-radius: 0.375rem;">${escapeHtml(exam.semester)}</span>
        <span style="background: #f1f5f9; color: #475569; font-size: 0.85rem; padding: 0.35rem 0.75rem; border-radius: 0.375rem;">${escapeHtml(sessionName)}</span>
        <span style="background: #f1f5f9; color: #475569; font-size: 0.85rem; padding: 0.35rem 0.75rem; border-radius: 0.375rem;">سنة ${exam.year}</span>
        ${exam.has_correction ? '<span style="background: #ecfdf5; color: #059669; font-weight: bold; font-size: 0.85rem; padding: 0.35rem 0.75rem; border-radius: 0.375rem;">✅ يتوفر على التصحيح</span>' : ''}
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; background: #f8fafc; padding: 1.25rem; border-radius: 0.5rem;">
        <div>
          <span style="font-size: 0.8rem; color: #64748b; display: block;">الجامعة</span>
          <strong style="color: #0f172a;">${escapeHtml(uni?.name_ar || 'جامعة مغربية')}</strong>
        </div>
        <div>
          <span style="font-size: 0.8rem; color: #64748b; display: block;">الكلية / المؤسسة</span>
          <strong style="color: #0f172a;">${escapeHtml(fac?.name_ar || 'الكلية المعنية')}</strong>
        </div>
        <div>
          <span style="font-size: 0.8rem; color: #64748b; display: block;">الشعبة / المسلك</span>
          <strong style="color: #0f172a;">${escapeHtml(progPhrase || 'الإجازة الأساسية')}</strong>
        </div>
        <div>
          <span style="font-size: 0.8rem; color: #64748b; display: block;">المادة / الوحدة</span>
          <strong style="color: #0f172a;">${escapeHtml(sub?.name_ar || exam.title)}</strong>
        </div>
      </div>

      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 0.75rem; padding: 1.5rem; text-align: center; margin: 2rem 0;">
        <h2 style="font-size: 1.25rem; font-weight: bold; color: #166534; margin-bottom: 0.5rem;">
          ${fileInfo.isImages ? 'تحميل أوراق الامتحان المصورة (JPG) مجاناً' : 'تحميل نموذج الامتحان بصيغة PDF مجاناً'}
        </h2>
        <p style="color: #15803d; font-size: 0.95rem; margin-bottom: 1.25rem;">
          ${fileInfo.isImages ? 'أوراق مصورة واضحة وعالية الدقة جاهزة للمراجعة والطباعة' : 'ملف واضح وجاهز للمراجعة والطباعة برابط مباشر آمن'}
        </p>
        <a href="${exam.source_url || '#'}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background: #16a34a; color: white; font-weight: bold; padding: 0.85rem 2rem; border-radius: 0.5rem; text-decoration: none; font-size: 1.05rem;">
          ${fileInfo.isImages ? '📥 تحميل أوراق الامتحان (JPG) الآن' : '📥 تحميل الامتحان PDF الآن'}
        </a>
      </div>

      <section style="margin-top: 2.5rem;">
        <h2 style="font-size: 1.25rem; font-weight: bold; color: #0f172a; margin-bottom: 1rem;">أسئلة متكررة وإرشادات لاجتياز هذا الامتحان</h2>
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          ${faqs.map(f => `
            <div style="border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem;">
              <h3 style="font-size: 0.95rem; font-weight: 700; color: #1e293b; margin-bottom: 0.25rem;">${escapeHtml(f.q)}</h3>
              <p style="font-size: 0.9rem; color: #475569; margin: 0;">${escapeHtml(f.a)}</p>
            </div>
          `).join('')}
        </div>
      </section>
    </article>
  `;

  const html = generateHtml({
    relativePath: `examens/${exam.slug}`,
    url,
    title,
    description,
    h1,
    breadcrumbs,
    schemas,
    bodyHtml
  });

  writePage(`examens/${exam.slug}`, html);
  recordUrl(url, '0.85', 'monthly');
}

console.log(`Pre-rendered ${INITIAL_EXAMS.length} exams successfully!`);

// -------------------------------------------------------------
// 4. WRITE UPDATED SITEMAP.XML
// -------------------------------------------------------------
console.log(`Generating sitemap with ${sitemapUrls.length} URLs...`);

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

// Write to both public and dist
fs.writeFileSync(path.resolve('public/sitemap.xml'), sitemapXml, 'utf-8');
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
console.log(`Sitemap written successfully to public/sitemap.xml and dist/sitemap.xml! (${sitemapUrls.length} URLs)`);
