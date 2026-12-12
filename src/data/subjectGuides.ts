import { Exam } from './initialData';
import { SUMMARIES_DATA, SummaryItem } from './summaries';
import { QCM_QUESTIONS, QcmQuestion } from './qcmBank';

export interface SubjectGuide {
  slug: string;
  disciplineSlug: 'droit-arabe' | 'economie-gestion';
  semester: 'S1' | 'S2' | 'S3';
  name_ar: string;
  name_fr: string;
  searchTerms: string[];
  summaryId?: string;
  qcmKeywords?: string[];
  syllabusOutline: string[];
}

export const CORE_SUBJECT_GUIDES: SubjectGuide[] = [
  // =========================================================
  // DROIT ARABE — S1 (5 core modules)
  // =========================================================
  {
    slug: 'madkhal-dirasat-al-qanun-s1',
    disciplineSlug: 'droit-arabe',
    semester: 'S1',
    name_ar: 'المدخل لدراسة العلوم القانونية',
    name_fr: 'Introduction aux Sciences Juridiques',
    searchTerms: ['المدخل لدراسة القانون', 'المدخل للعلوم القانونية', 'introduction au droit'],
    summaryId: 'res-intro-droit-s1',
    qcmKeywords: ['المدخل لدراسة القانون'],
    syllabusOutline: [
      'مفهوم القاعدة القانونية وخصائصها (عامة، مجردة، ملزمة)',
      'التمييز بين القواعد الآمرة والقواعد المكملة',
      'أقسام القانون: القانون العام والقانون الخاص وفروعهما',
      'مصادر القانون: التشريع، العرف، الشريعة الإسلامية، الاجتهاد القضائي',
      'نطاق تطبيق القاعدة القانونية من حيث الزمان والمكان',
    ],
  },
  {
    slug: 'madkhal-sharia-islamiya-s1',
    disciplineSlug: 'droit-arabe',
    semester: 'S1',
    name_ar: 'المدخل لدراسة الشريعة الإسلامية',
    name_fr: 'Introduction au Droit Musulman',
    searchTerms: ['الشريعة الإسلامية', 'madkhal sharia'],
    syllabusOutline: [
      'التعريف بالشريعة الإسلامية والفقه الإسلامي وخصائصهما',
      'مصادر التشريع الإسلامي الأصلية: القرآن، السنة، الإجماع، القياس',
      'المصادر التبعية: الاستحسان، المصالح المرسلة، سد الذرائع، العرف',
      'أدوار الفقه الإسلامي وتأثير المذهب المالكي في التشريع المغربي',
    ],
  },
  {
    slug: 'madkhal-ouloum-siyasiya-s1',
    disciplineSlug: 'droit-arabe',
    semester: 'S1',
    name_ar: 'المدخل للعلوم السياسية',
    name_fr: 'Introduction aux Sciences Politiques',
    searchTerms: ['العلوم السياسية', 'sciences politiques'],
    syllabusOutline: [
      'مفهوم علم السياسة ومناهج البحث فيه',
      'الدولة: أركانها ونظريات نشأتها وأشكالها',
      'السلطة السياسية والشرعية ومشروعية الحكم',
      'الأحزاب السياسية وجماعات الضغط والرأي العام',
    ],
  },
  {
    slug: 'madkhal-alaqat-dawliya-s1',
    disciplineSlug: 'droit-arabe',
    semester: 'S1',
    name_ar: 'المدخل للعلاقات الدولية',
    name_fr: 'Introduction aux Relations Internationales',
    searchTerms: ['العلاقات الدولية', 'relations internationales'],
    syllabusOutline: [
      'تطور المجتمع الدولي ونظريات العلاقات الدولية',
      'الفاعلون الدوليون: الدول، المنظمات الدولية، والشركات متعددة الجنسيات',
      'الأمم المتحدة ومبادئ تسوية النزاعات الدولية',
      'السياسة الخارجية والدبلوماسية وتوازن القوى',
    ],
  },
  {
    slug: 'madkhal-ouloum-iqtisadiya-s1',
    disciplineSlug: 'droit-arabe',
    semester: 'S1',
    name_ar: 'مدخل للعلوم الاقتصادية والتدبير',
    name_fr: 'Introduction à l’Économie et à la Gestion',
    searchTerms: ['العلوم الاقتصادية', 'النشاط الاقتصادي'],
    syllabusOutline: [
      'المشكلة الاقتصادية وعوامل الإنتاج والندرة',
      'الأعوان الاقتصاديون والدورة الاقتصادية',
      'الأنظمة الاقتصادية الكبرى: الرأسمالي والاشتراكي والمختلط',
      'أساسيات المقاولة والوظائف الإدارية والتدبيرية',
    ],
  },

  // =========================================================
  // DROIT ARABE — S2 (5 core modules)
  // =========================================================
  {
    slug: 'iltizamat-wa-ouqoud-s2',
    disciplineSlug: 'droit-arabe',
    semester: 'S2',
    name_ar: 'النظرية العامة للالتزامات والعقود',
    name_fr: 'Théorie Générale des Obligations et Contrats (DOC)',
    searchTerms: ['الالتزامات والعقود', 'الحزمة الكاملة', 'droit des obligations'],
    summaryId: 'res-doc-s2',
    qcmKeywords: ['الالتزامات والعقود'],
    syllabusOutline: [
      'تصنيفات الالتزام ومصادره في قانون الالتزامات والعقود المغربي',
      'أركان العقد: الأهلية، التراضي وعيوب الرضا، المحل، السبب',
      'البطلان المطلق والإبطال النسبي وآثارهما',
      'آثار الالتزام وانتقاله وانقضاؤه',
    ],
  },
  {
    slug: 'qanun-doustouri-s2',
    disciplineSlug: 'droit-arabe',
    semester: 'S2',
    name_ar: 'القانون الدستوري والأنظمة السياسية',
    name_fr: 'Droit Constitutionnel et Régimes Politiques',
    searchTerms: ['القانون الدستوري', 'النظرية العامة للقانون الدستوري', 'الحزمة الكاملة'],
    qcmKeywords: ['القانون الدستوري'],
    syllabusOutline: [
      'الدستور: مفهومه، أنواعه، أساليب وضعه وتعديله',
      'الرقابة على دستورية القوانين وتجربة المحكمة الدستورية بالمغرب',
      'مبدأ فصل السلط والأنظمة السياسية (البرلماني، الرئاسي، المختلط)',
      'المؤسسات الدستورية في دستور المملكة المغربية 2011',
    ],
  },
  {
    slug: 'tandim-idari-s2',
    disciplineSlug: 'droit-arabe',
    semester: 'S2',
    name_ar: 'التنظيم الإداري',
    name_fr: 'Organisation Administrative',
    searchTerms: ['التنظيم الإداري', 'القانون الإداري', 'الحزمة الكاملة'],
    syllabusOutline: [
      'أسس التنظيم الإداري: المركزية الإدارية واللامركزية الإدارية',
      'السلطة الرئاسية والوصاية الإدارية',
      'الإدارة المركزية بالمغرب واللاتمركز الإداري',
      'الجماعات الترابية: الجهات، العمالات والأقاليم، الجماعات',
    ],
  },
  {
    slug: 'qanun-jinaai-aam-s2',
    disciplineSlug: 'droit-arabe',
    semester: 'S2',
    name_ar: 'القانون الجنائي العام',
    name_fr: 'Droit Pénal Général',
    searchTerms: ['القانون الجنائي العام', 'الحزمة الكاملة', 'نوازل مع التصحيح والحل النموذجي في مادة القانون الجنائي'],
    summaryId: 'res-droit-penal-s2',
    qcmKeywords: ['القانون الجنائي العام'],
    syllabusOutline: [
      'مبدأ الشرعية الجنائية وتطبيق النص الجنائي من حيث الزمان والمكان',
      'أركان الجريمة: الركن الشرعي، الركن المادي (المحاولة، المساهمة، المشاركة)، والركن المعنوي',
      'أسباب التبرير والإباحة وموانع المسؤولية الجنائية',
      'العقوبات والتدابير الوقائية في القانون الجنائي المغربي',
    ],
  },
  {
    slug: 'langue-terminologie-juridique-s2',
    disciplineSlug: 'droit-arabe',
    semester: 'S2',
    name_ar: 'اللغة والمصطلحات القانونية',
    name_fr: 'Langue et Terminologie Juridique',
    searchTerms: ['terminologie juridique', 'المصطلحات القانونية', 'la_langue_s2'],
    syllabusOutline: [
      'الرصيد المصطلحي للقانون العام والقانون الخاص بالفرنسية',
      'ترجمة المفاهيم القانونية الأساسية بين العربية والفرنسية',
      'تحليل نصوص قانونية ومقتطفات من الدستور والقوانين المغربية',
    ],
  },

  // =========================================================
  // DROIT ARABE — S3 (5 core modules)
  // =========================================================
  {
    slug: 'masouliya-madaniya-s3',
    disciplineSlug: 'droit-arabe',
    semester: 'S3',
    name_ar: 'المسؤولية المدنية',
    name_fr: 'Responsabilité Civile',
    searchTerms: ['المسؤولية المدنية', 'responsabilité civile'],
    syllabusOutline: [
      'التمييز بين المسؤولية العقدية والمسؤولية التقصيرية',
      'أركان المسؤولية التقصيرية: الخطأ، الضرر، العلاقة السببية',
      'المسؤولية عن الفعل الشخصي وعن فعل الغير وعن فعل الأشياء',
      'التعويض المدني ووسائل الإثبات والدفع بالإعفاء',
    ],
  },
  {
    slug: 'andima-doustouriya-muqarana-s3',
    disciplineSlug: 'droit-arabe',
    semester: 'S3',
    name_ar: 'الأنظمة الدستورية المقارنة',
    name_fr: 'Régimes Constitutionnels Comparés',
    searchTerms: ['الأنظمة الدستورية', 'الأنظمة السياسية المقارنة'],
    syllabusOutline: [
      'النظام البرلماني البريطاني والتوازن بين الحكومة والبرلمان',
      'النظام الرئاسي الأمريكي وفصل السلطات الصارم',
      'النظام شبه الرئاسي في الجمهورية الخامسة الفرنسية',
      'مقارنة مع النظام الدستوري المغربي وتوازن السلط',
    ],
  },
  {
    slug: 'nashat-idari-s3',
    disciplineSlug: 'droit-arabe',
    semester: 'S3',
    name_ar: 'النشاط الإداري',
    name_fr: 'Activité Administrative',
    searchTerms: ['النشاط الإداري', 'الشرطة الإدارية', 'المرفق العام'],
    syllabusOutline: [
      'المرفق العام: مفهومه ومبادئ سيره (الاستمرارية، المساواة، التكيف)',
      'الشرطة الإدارية (الضبط الإداري): أهدافها، سلطاتها، وحدودها',
      'القرارات الإدارية: أركانها ونفاذها وسحبها وإلغاؤها',
      'العقود الإدارية والصفقات العمومية بالمغرب',
    ],
  },
  {
    slug: 'qanun-al-mizaniya-s3',
    disciplineSlug: 'droit-arabe',
    semester: 'S3',
    name_ar: 'قانون الميزانية',
    name_fr: 'Droit Budgétaire',
    searchTerms: ['قانون الميزانية', 'المالية العامة', 'droit budgétaire'],
    syllabusOutline: [
      'القانون التنظيمي لقانون المالية المغربي 130.13',
      'المبادئ الكلاسيكية للميزانية: السنوية، الوحدة، الشمولية، التخصيص، التوازن',
      'مسطرة إعداد ومناقشة والمصادقة على قانون المالية',
      'تنفيذ الميزانية والرقابة الإدارية والقضائية والبرلمانية',
    ],
  },
  {
    slug: 'qanun-al-ousra-s3',
    disciplineSlug: 'droit-arabe',
    semester: 'S3',
    name_ar: 'قانون الأسرة',
    name_fr: 'Droit de la Famille (Moudawana)',
    searchTerms: ['قانون الأسرة', 'مدونة الأسرة', 'الزواج والطلاق'],
    syllabusOutline: [
      'الخطبة وعقد الزواج: أركانه، شروطه، موانعه وآثاره',
      'انحلال ميثاق الزوجية: الطلاق والتطليق والخلع',
      'آثار الفراق: العدة، النفقة، والحضانة',
      'أحكام النسب والأهلية والنيابة الشرعية في مدونة الأسرة',
    ],
  },

  // =========================================================
  // ÉCONOMIE ET GESTION — S1 (5 core modules)
  // =========================================================
  {
    slug: 'microeconomie-1-s1',
    disciplineSlug: 'economie-gestion',
    semester: 'S1',
    name_ar: 'الاقتصاد الجزئي 1',
    name_fr: 'Microéconomie I',
    searchTerms: ['microéconomie 1', 'microeconomie 1', 'microéconomie i', 'microéconomie'],
    summaryId: 'res-micro1-s1',
    qcmKeywords: ['Microéconomie'],
    syllabusOutline: [
      'Théorie du consommateur : utilité cardinale, utilité ordinale et courbes d’indifférence',
      'Taux Marginal de Substitution (TMS) et contrainte budgétaire',
      'Équilibre du consommateur (méthode graphique et multiplicateur de Lagrange)',
      'Fonctions de demande et élasticités (prix, prix croisée, revenu)',
      'Théorie du producteur : fonction de production, isoquants et TMST',
    ],
  },
  {
    slug: 'comptabilite-generale-1-s1',
    disciplineSlug: 'economie-gestion',
    semester: 'S1',
    name_ar: 'المحاسبة العامة 1',
    name_fr: 'Comptabilité Générale I',
    searchTerms: ['comptabilité générale 1', 'comptabilite generale 1', 'comptabilité générale'],
    summaryId: 'res-compta1-s1',
    qcmKeywords: ['Comptabilité Générale'],
    syllabusOutline: [
      'Principes du Code Général de la Normalisation Comptable (CGNC) au Maroc',
      'Le Bilan comptable : Actif immobilisé, Actif circulant, Passif et Capitaux propres',
      'Le Compte de Produits et Charges (CPC) : Classes 6 et 7',
      'Journal, Grand-Livre, Balance et enregistrement des factures (TVA, réductions)',
    ],
  },
  {
    slug: 'management-1-s1',
    disciplineSlug: 'economie-gestion',
    semester: 'S1',
    name_ar: 'التدبير 1',
    name_fr: 'Management I',
    searchTerms: ['management 1', 'management i', 'management'],
    qcmKeywords: ['Management'],
    syllabusOutline: [
      'Définition de l’entreprise et approches de classification',
      'Environnement de l’entreprise (microenvironnement et macroenvironnement PESTEL)',
      'Les grandes écoles de la pensée managériale (Taylor, Fayol, Weber, Mayo)',
      'Le processus managérial : Planifier, Organiser, Diriger, Contrôler',
    ],
  },
  {
    slug: 'statistique-descriptive-s1',
    disciplineSlug: 'economie-gestion',
    semester: 'S1',
    name_ar: 'الإحصاء الوصفي',
    name_fr: 'Statistique Descriptive',
    searchTerms: ['statistique descriptive', 'statistiques s1'],
    syllabusOutline: [
      'Population, unité statistique et types de variables (qualitatives, quantitatives)',
      'Représentations tabulaires et graphiques (histogramme, effectifs cumulés)',
      'Indicateurs de tendance centrale : moyenne, médiane, mode',
      'Indicateurs de dispersion et séries à deux variables (covariance, corrélation)',
    ],
  },
  {
    slug: 'introduction-economie-s1',
    disciplineSlug: 'economie-gestion',
    semester: 'S1',
    name_ar: 'مدخل إلى علم الاقتصاد',
    name_fr: 'Introduction à l’Économie',
    searchTerms: ['introduction à l’économie', 'introduction economie'],
    syllabusOutline: [
      'Objet et méthode de la science économique',
      'Besoins, biens économiques et agents institutionnels',
      'Circuit économique simplifié et opérations économiques',
      'Courants de pensée économique (Mercantilisme, Classiques, Marxisme, Keynésianisme)',
    ],
  },

  // =========================================================
  // ÉCONOMIE ET GESTION — S2 (5 core modules)
  // =========================================================
  {
    slug: 'macroeconomie-s2',
    disciplineSlug: 'economie-gestion',
    semester: 'S2',
    name_ar: 'الاقتصاد الكلي',
    name_fr: 'Macroéconomie',
    searchTerms: ['macroéconomie', 'macroeconomie'],
    summaryId: 'res-macro1-s1',
    qcmKeywords: ['Macroéconomie'],
    syllabusOutline: [
      'Comptabilité nationale et agrégats (PIB, RNB, épargne nationale)',
      'Modèle classique et marché du travail',
      'Modèle keynésien simple : fonction de consommation et multiplicateur d’investissement',
      'Équilibre global IS-LM sur les marchés des biens et de la monnaie',
    ],
  },
  {
    slug: 'comptabilite-generale-2-s2',
    disciplineSlug: 'economie-gestion',
    semester: 'S2',
    name_ar: 'المحاسبة العامة 2',
    name_fr: 'Comptabilité Générale II',
    searchTerms: ['comptabilité générale 2', 'comptabilite generale 2'],
    syllabusOutline: [
      'Travaux d’inventaire et régularisation des comptes en fin d’exercice',
      'Amortissements (linéaire et dégressif) et cessions d’immobilisations',
      'Provisions pour dépréciation (stocks, créances clients, titres) et risques',
      'Régularisation des charges et produits et état de rapprochement bancaire',
    ],
  },
  {
    slug: 'management-2-s2',
    disciplineSlug: 'economie-gestion',
    semester: 'S2',
    name_ar: 'التدبير 2',
    name_fr: 'Management II',
    searchTerms: ['management 2', 'management ii'],
    syllabusOutline: [
      'Structures organisationnelles (fonctionnelle, divisionnelle, matricielle)',
      'La prise de décision dans l’entreprise et modèles décisionnels',
      'Stratégie d’entreprise, segmentation et avantage concurrentiel',
      'Animation, leadership et gestion des équipes',
    ],
  },
  {
    slug: 'probabilites-s2',
    disciplineSlug: 'economie-gestion',
    semester: 'S2',
    name_ar: 'الاحتمالات',
    name_fr: 'Probabilités',
    searchTerms: ['probabilités', 'probabilites'],
    syllabusOutline: [
      'Analyse combinatoire : permutations, arrangements et combinaisons',
      'Axiomatique des probabilités, probabilités conditionnelles et théorème de Bayes',
      'Variables aléatoires discrètes et continues (espérance et variance)',
      'Lois usuelles : Binomiale, Poisson, Normale et approximations',
    ],
  },
  {
    slug: 'mathematiques-financieres-s2',
    disciplineSlug: 'economie-gestion',
    semester: 'S2',
    name_ar: 'الرياضيات المالية',
    name_fr: 'Mathématiques Financières',
    searchTerms: ['mathématiques financières', 'mathematiques financieres'],
    syllabusOutline: [
      'Intérêts simples, escompte commercial et équivalence d’effets',
      'Intérêts composés, capitalisation et actualisation',
      'Annuités constantes et variables (valeur acquise et valeur actuelle)',
      'Emprunts indivis et tableaux d’amortissement',
    ],
  },

  // =========================================================
  // ÉCONOMIE ET GESTION — S3 (4 core modules)
  // =========================================================
  {
    slug: 'economie-monetaire-et-financiere-s3',
    disciplineSlug: 'economie-gestion',
    semester: 'S3',
    name_ar: 'الاقتصاد النقدي والمالي 1',
    name_fr: 'Économie Monétaire et Financière I',
    searchTerms: ['économie monétaire', 'economie monetaire'],
    syllabusOutline: [
      'Fonctions et formes de la monnaie et agrégats monétaires (M1, M2, M3)',
      'Création monétaire par les banques commerciales et multiplicateur de crédit',
      'Demande de monnaie selon les classiques, Keynes et Friedman',
      'Rôle de Bank Al-Maghrib et instruments de politique monétaire',
    ],
  },
  {
    slug: 'comptabilite-analytique-s3',
    disciplineSlug: 'economie-gestion',
    semester: 'S3',
    name_ar: 'المحاسبة التحليلية',
    name_fr: 'Comptabilité Analytique',
    searchTerms: ['comptabilité analytique', 'comptabilite analytique'],
    syllabusOutline: [
      'Distinction comptabilité générale vs comptabilité analytique (charges incorporables)',
      'Traitement des charges indirectes et tableaux de répartition (centres d’analyse)',
      'Méthode des coûts complets : coût d’achat, coût de production, coût de revient',
      'Coûts partiels, seuil de rentabilité et valorisation des stocks (CMUP, FIFO)',
    ],
  },
  {
    slug: 'marketing-fondamental-s3',
    disciplineSlug: 'economie-gestion',
    semester: 'S3',
    name_ar: 'التسويق الأساسي',
    name_fr: 'Marketing Fondamental',
    searchTerms: ['marketing fondamental', 'marketing'],
    syllabusOutline: [
      'Évolution et démarche du marketing dans l’entreprise',
      'Étude de marché et comportement d’achat du consommateur',
      'Segmentation, ciblage et positionnement (STP)',
      'Le Mix Marketing (4P) : Produit, Prix, Distribution, Communication',
    ],
  },
  {
    slug: 'echantillonnage-et-estimation-s3',
    disciplineSlug: 'economie-gestion',
    semester: 'S3',
    name_ar: 'المعاينة والتقدير',
    name_fr: 'Échantillonnage et Estimation',
    searchTerms: ['échantillonnage', 'echantillonnage', 'estimation'],
    syllabusOutline: [
      'Méthodes d’échantillonnage aléatoire et distributions d’échantillonnage',
      'Estimation ponctuelle et propriétés d’un bon estimateur (biais, convergence)',
      'Estimation par intervalle de confiance (moyenne et proportion)',
      'Introduction aux tests d’hypothèses paramétriques',
    ],
  },
];

export function getSubjectGuideBySlug(
  disciplineSlug: string,
  subjectSlug: string
): SubjectGuide | undefined {
  return CORE_SUBJECT_GUIDES.find(
    (s) => s.disciplineSlug === disciplineSlug && s.slug === subjectSlug
  );
}

export function getSubjectsByDisciplineAndSemester(
  disciplineSlug: 'droit-arabe' | 'economie-gestion',
  semester: string
): SubjectGuide[] {
  return CORE_SUBJECT_GUIDES.filter(
    (s) => s.disciplineSlug === disciplineSlug && s.semester === semester
  );
}

export function matchSubjectExams<T extends Pick<Exam, 'title' | 'description' | 'semester' | 'tags'>>(
  guide: SubjectGuide,
  exams: T[]
): T[] {
  const terms = guide.searchTerms.map((t) => t.toLowerCase());
  return exams.filter((ex) => {
    const semOk = ex.semester === guide.semester;
    if (!semOk) return false;
    const text = `${ex.title} ${ex.description || ''} ${(ex.tags || []).join(' ')}`.toLowerCase();
    return terms.some((term) => text.includes(term));
  });
}

export function getSubjectSummary(guide: SubjectGuide): SummaryItem | undefined {
  if (!guide.summaryId) return undefined;
  return SUMMARIES_DATA.find((s) => s.id === guide.summaryId);
}

export function getSubjectQcms(guide: SubjectGuide): QcmQuestion[] {
  const kws = (guide.qcmKeywords || []).map((k) => k.toLowerCase());
  if (kws.length === 0) return [];
  return QCM_QUESTIONS.filter((q) => {
    const mod = q.module.toLowerCase();
    const rel = q.relatedSearchQuery.toLowerCase();
    return kws.some((k) => mod.includes(k) || rel.includes(k));
  });
}
