import { Exam, Program } from './initialData';

export interface DisciplineFaq {
  question: string;
  answer: string;
}

export interface DisciplineConfig {
  slug: string;
  anchorText: string;
  name_ar: string;
  name_fr: string;
  badge: string;
  h1: string;
  title: string;
  description: string;
  keywords: string[];
  programSlugHints: string[];
  modulesBySemester: Record<string, string[]>;
  faqs: DisciplineFaq[];
}

export const DISCIPLINE_CONFIGS: Record<string, DisciplineConfig> = {
  'droit-arabe': {
    slug: 'droit-arabe',
    anchorText: 'نماذج امتحانات شعبة القانون مع التصحيح',
    name_ar: 'شعبة القانون باللغة العربية (Droit Arabe)',
    name_fr: 'Droit en Arabe',
    badge: 'كلية العلوم القانونية والاقتصادية والاجتماعية (FSJES)',
    h1: 'نماذج امتحانات شعبة القانون S1 S2 S3 مع التصحيح PDF',
    title: 'نماذج امتحانات شعبة القانون S1 S2 S3 مع التصحيح PDF | S1-S6 ExamMaroc',
    description:
      'أرشيف شامل وموثق يضم نماذج امتحانات شعبة القانون باللغة العربية من S1 وS2 وS3 إلى S4 وS5 وS6 بجميع كليات الحقوق المغربية (FSJES) بصيغة PDF مع التصحيح الرسمي وعناصر الإجابة مجاناً.',
    keywords: [
      'نماذج امتحانات شعبة القانون s1 مع التصحيح',
      'نماذج امتحانات شعبة القانون S1 S2 S3 مع التصحيح PDF',
      'امتحانات شعبة القانون باللغة العربية',
      'امتحانات القانون S1 S2 S3 S4 S5 S6',
      'المدخل لدراسة القانون S1',
      'النظرية العامة للالتزامات والعقود S2',
      'القانون الدستوري S2',
      'القانون الجنائي المغربي S4',
      'امتحانات كلية الحقوق مع التصحيح PDF',
    ],
    programSlugHints: ['droit-arabe', 'droit'],
    modulesBySemester: {
      S1: [
        'المدخل لدراسة العلوم القانونية',
        'المدخل لدراسة الشريعة الإسلامية',
        'المدخل للعلوم السياسية',
        'المدخل للعلاقات الدولية',
        'مدخل للعلوم الاقتصادية والتدبير',
      ],
      S2: [
        'النظرية العامة للالتزامات والعقود',
        'القانون الدستوري والأنظمة السياسية',
        'التنظيم الإداري',
        'القانون الجنائي العام',
        'Langue et Terminologie Juridique',
      ],
      S3: [
        'المسؤولية المدنية',
        'الأنظمة الدستورية المقارنة',
        'النشاط الإداري',
        'قانون الميزانية',
        'قانون الأسرة',
      ],
      S4: [
        'القانون التجاري الأساسي',
        'القانون الجنائي الخاص',
        'قانون الشركات التجارية',
        'التنظيم القضائي للمملكة',
        'حقوق الإنسان والحريات العامة',
      ],
      S5: [
        'صعوبات المقاولة',
        'العقود الخاصة',
        'القانون الدولي الخاص',
        'قانون التأمين',
        'قانون الشغل',
      ],
      S6: [
        'المسطرة المدنية',
        'المسطرة الجنائية',
        'القانون العقاري والضمانات',
        'المنازعات الإدارية',
      ],
    },
    faqs: [
      {
        question: 'كيف أحصل على نماذج امتحانات شعبة القانون S1 وS2 وS3 مع التصحيح الرسمي؟',
        answer:
          'تتيح منصة ExamMaroc تحميل نماذج امتحانات كليات العلوم القانونية والاقتصادية والاجتماعية (FSJES) في المغرب مرفقة بعناصر الإجابة وسلم التنقيط بصيغة PDF مجاناً وبدون اشتراك.',
      },
      {
        question: 'ما هي أهم وحدات القانون في الفصول S1 وS2 وS3 وS4؟',
        answer:
          'تشمل الوحدات الأساسية: المدخل لدراسة القانون والشريعة الإسلامية في S1، النظرية العامة للالتزامات والعقود والقانون الدستوري في S2، النشاط الإداري والمسؤولية المدنية في S3، وقانون الشركات التجارية والقانون الجنائي الخاص والتنظيم القضائي في S4.',
      },
      {
        question: 'هل تشمل المنصة امتحانات كلية الحقوق بمراكش وتطوان ومكناس وأكادير؟',
        answer:
          'نعم، ترتبط بوابة القانون بالمسالك الرسمية لـ 12 جامعة مغربية تشمل القاضي عياض بمراكش وعبد المالك السعدي بتطوان ومولاي إسماعيل بمكناس وابن زهر بأكادير ومحمد الخامس بالرباط والحسن الثاني بالدار البيضاء.',
      },
      {
        question: 'هل ملفات PDF قابلة للتحميل والطباعة مباشرة؟',
        answer:
          'نعم، جميع الامتحانات الموثقة متاحة للمعاينة الفورية أو التحميل المباشر بصيغة PDF أو صور واضحة قابلة للطباعة بدون روابط مختصرة.',
      },
    ],
  },
  'economie-gestion': {
    slug: 'economie-gestion',
    anchorText: 'نماذج امتحانات شعبة الاقتصاد والتدبير مع التصحيح',
    name_ar: 'شعبة الاقتصاد والتدبير (Sciences Économiques et Gestion)',
    name_fr: 'Économie et Gestion',
    badge: 'كلية العلوم الاقتصادية (FSJES & ENCG)',
    h1: 'نماذج امتحانات شعبة الاقتصاد S1 مع التصحيح PDF',
    title: 'نماذج امتحانات شعبة الاقتصاد S1 مع التصحيح PDF | S1-S6 ExamMaroc',
    description:
      'تحميل نماذج امتحانات شعبة الاقتصاد والتدبير من الفصل S1 وS2 وS3 إلى S4 وS5 وS6 لجميع الكليات المغربية (FSJES & ENCG) بصيغة PDF مع التصحيح وعناصر الإجابة لمواد Microéconomie وComptabilité وManagement.',
    keywords: [
      'نماذج امتحانات شعبة الاقتصاد S1 مع التصحيح PDF',
      'امتحانات الاقتصاد والتدبير S1 S2 S3 S4 S5 S6',
      'examens economie et gestion pdf maroc',
      'comptabilite generale s1 s2 examen corrige',
      'microeconomie s1 examen corrige pdf',
      'macroeconomie s2 examen fsjes',
      'statistique descriptive s1 fsjes',
    ],
    programSlugHints: ['economie-gestion', 'eco', 'gestion'],
    modulesBySemester: {
      S1: [
        'Microéconomie I',
        'Comptabilité Générale I',
        'Management I',
        'Statistique Descriptive',
        'Introduction à l’Économie',
      ],
      S2: [
        'Macroéconomie',
        'Comptabilité Générale II',
        'Management II',
        'Probabilités',
        'Mathématiques Financières',
      ],
      S3: [
        'Économie Monétaire et Financière I',
        'Comptabilité Analytique',
        'Marketing Fondamental',
        'Échantillonnage et Estimation',
      ],
      S4: [
        'Économie Monétaire II',
        'Analyse Financière',
        'Comptabilité des Sociétés',
        'Informatique de Gestion',
      ],
      S5: [
        'Gestion des Ressources Humaines',
        'Fiscalité d’Entreprise',
        'Gestion Financière',
        'Audit Général',
      ],
      S6: [
        'Stratégie d’Entreprise',
        'Commerce International',
        'Contrôle de Gestion',
      ],
    },
    faqs: [
      {
        question: 'ما هي وحدات الفصل الأول S1 في شعبة الاقتصاد والتدبير بالمغرب؟',
        answer:
          'يتكون الفصل الأول (S1) من وحدات أساسية أبرزها: المحاسبة العامة (Comptabilité Générale I)، الاقتصاد الجزئي (Microéconomie I)، التدبير (Management I)، الإحصاء الوصفي (Statistique Descriptive)، ومدخل إلى علم الاقتصاد.',
      },
      {
        question: 'كيف أستعد لاجتياز امتحانات الاقتصاد S1 وS2 وS3 بنظام LMD؟',
        answer:
          'يمكنك مراجعة الوحدات حسب كل فصل، التمرن على أسئلة الاختبار متعدد الاختيارات عبر بنك QCM في الموقع، وحساب معدلك الفصلي والمقاصة (Compensation) عبر حاسبة المعدل الجامعي.',
      },
      {
        question: 'هل تغطي بوابة الاقتصاد كليات FSJES بمراكش وتطوان والرباط والدار البيضاء؟',
        answer:
          'نعم، نوفر صفحات مسالك الاقتصاد والتدبير لجميع الجامعات المغربية الـ 12 مع أدوات مساعدة مجانية للطلبة.',
      },
    ],
  },
  'sciences-technologies': {
    slug: 'sciences-technologies',
    anchorText: 'امتحانات كليات العلوم والتقنيات SMIA SMP',
    name_ar: 'العلوم الدقيقة والتطبيقية (SMIA, SMP, SMC, SMA)',
    name_fr: 'Sciences et Technologies',
    badge: 'كليات العلوم وكليات العلوم والتقنيات (FS & FST)',
    h1: 'امتحانات كليات العلوم والتقنيات SMIA SMP SMC مع الحلول PDF',
    title: 'امتحانات كليات العلوم والتقنيات SMIA SMP SMC مع الحلول PDF | ExamMaroc',
    description:
      'أرشيف امتحانات كليات العلوم المغربية (FS & FST) لمسالك الرياضيات والإعلاميات SMIA والفيزياء SMP والكيمياء SMC من S1 إلى S6 بصيغة PDF مع عناصر الإجابة والحلول.',
    keywords: [
      'امتحانات كليات العلوم المغربية PDF',
      'examens smia s1 s2 s3 s4 fsa fsr fsm',
      'analyse 1 algebre 1 examens corriges',
      'algorithmique et langage c smia examen',
      'mecanique du point s1 examen corrige',
    ],
    programSlugHints: ['sciences-smpc-smi', 'smia', 'smp', 'science'],
    modulesBySemester: {
      S1: ['Analyse 1', 'Algèbre 1', 'Mécanique du Point', 'Thermodynamique 1', 'Atomistique'],
      S2: ['Analyse 2', 'Algèbre 2', 'Électrostatique et Électrocinétique', 'Algorithmique & Langage C', 'Optique Géométrique'],
      S3: ['Analyse 3', 'Algèbre 3', 'Structure de Données', 'Électromagnétisme', 'Chimie Organique'],
      S4: ['Analyse 4', 'Systèmes d’Exploitation', 'Programmation Orientée Objet (Java/C++)', 'Optique Ondulatoire'],
      S5: ['Bases de Données', 'Réseaux Informatiques', 'Génie Logiciel', 'Physique Quantique'],
      S6: ['Intelligence Artificielle', 'Sécurité Informatique', 'Projet de Fin d’Études (PFE)'],
    },
    faqs: [
      {
        question: 'هل تتضمن بوابة العلوم مسالك SMIA وSMPC وSMA في الجامعات المغربية؟',
        answer:
          'نعم، ترتبط البوابة بجميع مسالك العلوم الدقيقة (SMPC / SMA / SMI) في الجامعات المغربية الـ 12 مع توضيح وحدات كل فصل من S1 إلى S6.',
      },
      {
        question: 'كيف أحسب معدل وحدات العلوم ذات المعاملات المختلفة؟',
        answer:
          'يمكنك استخدام قالب العلوم SMIA/SMP الجاهز داخل حاسبة المعدل الجامعي LMD لحساب المعدل العام ومعرفة وحدات المعاوضة.',
      },
    ],
  },
  'etudes-anglaises': {
    slug: 'etudes-anglaises',
    anchorText: 'امتحانات شعبة الدراسات الإنجليزية FLSH',
    name_ar: 'شعبة الدراسات الإنجليزية (English Studies - FLSH)',
    name_fr: 'English Studies',
    badge: 'كليات الآداب والعلوم الإنسانية (FLSH)',
    h1: 'نماذج امتحانات شعبة الدراسات الإنجليزية S1-S6 PDF',
    title: 'English Studies Semester Exams FLSH Morocco PDF with Keys | ExamMaroc',
    description:
      'Download Moroccan University English Studies exams (S1, S2, S3, S4, S5, S6) with answer keys in PDF format. FLSH Ibn Zohr, Mohammed V, Hassan II, Cadi Ayyad.',
    keywords: [
      'English Studies Morocco exams PDF',
      'FLSH English exams S1 S2 S3 S4 S5 S6',
      'Reading Comprehension Writing exams',
      'Linguistics exams Moroccan universities',
      'Ibn Zohr English studies exams',
    ],
    programSlugHints: ['english-studies', 'english'],
    modulesBySemester: {
      S1: ['Reading & Paragraph Writing', 'Grammar 1', 'Spoken English', 'Study Skills', 'Guided Reading'],
      S2: ['Composition 1', 'Grammar 2', 'Oral Communication', 'Readings in Culture', 'Introduction to Literature'],
      S3: ['Composition 2', 'Introduction to Linguistics', 'British Literature 1', 'British & US Culture', 'Translation'],
      S4: ['Advanced Composition', 'Applied Linguistics', 'American Literature', 'Research Methodology'],
      S5: ['Morphology & Syntax', 'Literary Criticism', 'Postcolonial Literature', 'Discourse Analysis'],
      S6: ['Sociolinguistics', 'Semantics & Pragmatics', 'Capstone Project'],
    },
    faqs: [
      {
        question: 'Are answer keys provided for English Studies exams?',
        answer:
          'Yes, exams across Reading Comprehension, Grammar 1, Paragraph Writing, and S3 Culture modules are available directly on ExamMaroc in PDF and printable formats.',
      },
      {
        question: 'Which semesters are available right now in English Studies?',
        answer:
          'Multiple S1 and S3 models from Ibn Zohr FLSH are immediately accessible and filterable by semester.',
      },
    ],
  },
  'etudes-islamiques': {
    slug: 'etudes-islamiques',
    anchorText: 'نماذج امتحانات شعبة الدراسات الإسلامية',
    name_ar: 'شعبة الدراسات الإسلامية (Études Islamiques - FLSH)',
    name_fr: 'Études Islamiques',
    badge: 'كليات الآداب والعلوم الإنسانية وكلية أصول الدين (FLSH & Oussoul Eddine)',
    h1: 'نماذج امتحانات شعبة الدراسات الإسلامية S1 مع التصحيح PDF',
    title: 'امتحانات شعبة الدراسات الإسلامية S1 مع التصحيح PDF | ExamMaroc',
    description:
      'أرشيف نماذج امتحانات شعبة الدراسات الإسلامية بالجامعات المغربية للفصل الأول S1 وجميع الفصول بصيغة PDF مع عناصر الإجابة والتصحيح الرسمي مجاناً.',
    keywords: [
      'نماذج امتحانات شعبة الدراسات الإسلامية s1 pdf',
      'امتحانات الدراسات الإسلامية الفصل الأول S1 مع التصحيح',
      'امتحانات مدخل لدراسة الشريعة الإسلامية',
      'امتحانات علوم القرآن والحديث S1',
      'امتحانات السيرة النبوية FLSH',
    ],
    programSlugHints: ['etudes-islamiques', 'islam'],
    modulesBySemester: {
      S1: ['مدخل لدراسة الشريعة الإسلامية', 'علوم القرآن الكريم', 'علوم الحديث النبوي', 'العقيدة الإسلامية', 'السيرة النبوية وفقهها'],
      S2: ['أصول الفقه 1', 'التفسير ومناهجه', 'فقه العبادات', 'مناهج البحث في الدراسات الإسلامية', 'تاريخ الأديان'],
      S3: ['فقه المعاملات المالية', 'أصول الفقه 2', 'علوم الحديث التخصصية', 'مقاصد الشريعة', 'الفكر الإسلامي المعاصر'],
      S4: ['أحكام الأسرة (الزواج والطلاق)', 'المواريث والتركات والوصايا', 'القواعد الفقهية', 'فقه السيرة'],
      S5: ['السياسة الشرعية', 'فقه النوازل والقضايا المعاصرة', 'تخريج الأحاديث ودراسة الأسانيد', 'الفلسفة الإسلامية'],
      S6: ['مشروع نهاية الدراسة (PFE)', 'الاجتهاد والإفتاء', 'الاقتصاد الإسلامي'],
    },
    faqs: [
      {
        question: 'ما هي أهم مواد الفصل الأول S1 في شعبة الدراسات الإسلامية؟',
        answer:
          'يشتمل الفصل الأول S1 على وحدات أساسية مثل علوم القرآن، علوم الحديث، العقيدة الإسلامية، السيرة النبوية، ومدخل لدراسة الشريعة الإسلامية.',
      },
      {
        question: 'هل تغطي البوابة كليات الآداب بجامعة ابن زهر والقاضي عياض؟',
        answer:
          'نعم، ترتبط بوابة الدراسات الإسلامية بمسالك FLSH ابن زهر بأكادير والقاضي عياض بمراكش مع إمكانية استعراض جميع وحدات S1–S6.',
      },
    ],
  },
};

export const DISCIPLINE_LIST: DisciplineConfig[] = Object.values(DISCIPLINE_CONFIGS);

export function matchDisciplineExam(
  disciplineSlug: string,
  exam: Pick<Exam, 'title' | 'tags' | 'program_id'>,
  prog?: Pick<Program, 'slug' | 'name_ar'>
): boolean {
  const progSlug = (prog?.slug || '').toLowerCase();
  const progName = (prog?.name_ar || '').toLowerCase();
  const title = exam.title.toLowerCase();
  const tags = (exam.tags || []).join(' ').toLowerCase();

  switch (disciplineSlug) {
    case 'droit-arabe': {
      if (progSlug.includes('histoire') || progSlug.includes('geographie')) {
        return false;
      }
      return (
        progSlug.includes('droit') ||
        progName.includes('قانون') ||
        title.includes('قانون') ||
        title.includes('شريعة') ||
        title.includes('التزامات') ||
        title.includes('دستوري') ||
        title.includes('جنائي') ||
        title.includes('قضائي') ||
        title.includes('مدخل لدراسة القانون') ||
        tags.includes('قانون') ||
        tags.includes('droit')
      );
    }
    case 'economie-gestion': {
      if (progSlug.includes('histoire') || progSlug.includes('geographie')) {
        return false;
      }
      return (
        progSlug.includes('eco') ||
        progSlug.includes('gestion') ||
        progName.includes('اقتصاد') ||
        progName.includes('تدبير') ||
        title.includes('comptabilit') ||
        title.includes('microéconom') ||
        title.includes('microeconom') ||
        title.includes('macroéconom') ||
        title.includes('macroeconom') ||
        title.includes('management') ||
        title.includes('statist') ||
        title.includes('fiscalit') ||
        tags.includes('économie') ||
        tags.includes('gestion')
      );
    }
    case 'sciences-technologies': {
      return (
        progSlug.includes('science') ||
        progSlug.includes('smia') ||
        progSlug.includes('smp') ||
        progSlug.includes('info') ||
        title.includes('analyse') ||
        title.includes('algèbre') ||
        title.includes('algebre') ||
        title.includes('langage c') ||
        title.includes('algorith') ||
        title.includes('mecanique') ||
        title.includes('thermo') ||
        title.includes('physique') ||
        title.includes('chimie') ||
        tags.includes('smia') ||
        tags.includes('smp') ||
        tags.includes('sciences')
      );
    }
    case 'etudes-anglaises': {
      return (
        progSlug.includes('english') ||
        progSlug.includes('anglaise') ||
        title.includes('english') ||
        title.includes('grammar') ||
        title.includes('linguistics') ||
        title.includes('literature') ||
        tags.includes('english') ||
        tags.includes('anglais')
      );
    }
    case 'etudes-islamiques': {
      return (
        progSlug.includes('islam') ||
        progName.includes('إسلام') ||
        title.includes('إسلام') ||
        title.includes('شريعة') ||
        title.includes('قرآن') ||
        title.includes('حديث') ||
        title.includes('سيرة نبوية') ||
        title.includes('عقيدة') ||
        tags.includes('islamic') ||
        tags.includes('إسلامية')
      );
    }
    default:
      return false;
  }
}
