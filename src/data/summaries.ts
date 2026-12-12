export interface SummaryItem {
  id: string;
  title: string;
  subjectAr: string;
  subjectFr: string;
  semester: string;
  field: 'droit' | 'eco' | 'sciences' | 'lettres';
  fieldLabel: string;
  author: string;
  pages: number;
  description: string;
  searchQuery: string;
  keyConcepts: string[];
}

export const SUMMARIES_DATA: SummaryItem[] = [
  {
    id: 'res-doc-s2',
    title: 'ملخص شامل في مادة النظرية العامة للالتزامات والعقود (DOC)',
    subjectAr: 'الالتزامات والعقود',
    subjectFr: 'Théorie Générale des Obligations et Contrats',
    semester: 'S2',
    field: 'droit',
    fieldLabel: 'القانون الخاص',
    author: 'تلخيص مركز ومراجع أكاديمية موثقة',
    pages: 18,
    description: 'ملخص مركز يغطي مصادر الالتزام (العقد، الإرادة المنفردة، العمل غير المشروع/المسؤولية التقصيرية، الإثراء بلا سبب)، أركان العقد وشروط صحته وعيوب الرضا والجزاءات المدنية (البطلان والإبطال).',
    searchQuery: 'الالتزامات والعقود',
    keyConcepts: ['أركان العقد', 'عيوب الرضا', 'البطلان والإبطال', 'المسؤولية العقدية والتقصيرية']
  },
  {
    id: 'res-intro-droit-s1',
    title: 'ملخص مركز في مادة المدخل لدراسة القانون (Introduction au Droit)',
    subjectAr: 'المدخل لدراسة القانون',
    subjectFr: 'Introduction aux Sciences Juridiques',
    semester: 'S1',
    field: 'droit',
    fieldLabel: 'القانون باللغة العربية',
    author: 'إعداد أكاديمي موحد',
    pages: 14,
    description: 'شرح مفهوم القاعدة القانونية وخصائصها (عامة، مجردة، ملزمة، اجتماعية)، التمييز بين القواعد الآمرة والمكملة، فروع القانون العام والخاص، ومصادر القانون وتطبيق القانون من حيث الزمان والمكان.',
    searchQuery: 'المدخل لدراسة القانون',
    keyConcepts: ['خصائص القاعدة القانونية', 'القواعد الآمرة والمكملة', 'مصادر القانون', 'تنازع القوانين في الزمان']
  },
  {
    id: 'res-droit-penal-s2',
    title: 'ملخص مادة القانون الجنائي العام (Droit Pénal Général)',
    subjectAr: 'القانون الجنائي العام',
    subjectFr: 'Droit Pénal Général',
    semester: 'S2',
    field: 'droit',
    fieldLabel: 'القانون الجنائي',
    author: 'موجز لمحاضرات كليات الحقوق',
    pages: 16,
    description: 'أركان الجريمة الثلاثة (الركن الشرعي/مبدأ الشرعية، الركن المادي/المحاولة والمساهمة والمشاركة، والركن المعنوي/القصد الجنائي والخطأ غير العمدي)، أسباب التبرير والإباحة، موانع المسؤولية وموانع العقاب.',
    searchQuery: 'القانون الجنائي العام',
    keyConcepts: ['مبدأ لا جريمة ولا عقوبة إلا بنص', 'المحاولة الجنائية', 'المساهمة والمشاركة', 'الدفاع الشرعي']
  },
  {
    id: 'res-micro1-s1',
    title: 'Résumé Complet de Microéconomie 1 (Comportement du Consommateur & Producteur)',
    subjectAr: 'الاقتصاد الجزئي 1',
    subjectFr: 'Microéconomie 1',
    semester: 'S1',
    field: 'eco',
    fieldLabel: 'الاقتصاد والتدبير',
    author: 'Formules, Graphiques & Exercices types',
    pages: 20,
    description: 'Synthèse mathématique et économique complète : Utilité cardinale et ordinale, Courbes d\'indifférence, Taux Marginal de Substitution (TMS), Droite budgétaire, Équilibre du consommateur (Lagrange), Fonctions de demande, et Équilibre du producteur.',
    searchQuery: 'Microéconomie',
    keyConcepts: ['Courbes d\'indifférence', 'Multiplicateur de Lagrange', 'Élasticité-prix', 'TMS & TMST']
  },
  {
    id: 'res-compta1-s1',
    title: 'Résumé & Mémento de Comptabilité Générale 1 (Plan Comptable Marocain)',
    subjectAr: 'المحاسبة العامة 1',
    subjectFr: 'Comptabilité Générale 1',
    semester: 'S1',
    field: 'eco',
    fieldLabel: 'Gestion & Finance',
    author: 'Conforme au PCM (Plan Comptable Marocain)',
    pages: 22,
    description: 'Principes fondamentaux de la comptabilité générale : Le Bilan, Le Compte de Produits et Charges (CPC), Le Journal et Grand-Livre, Enregistrement des opérations courantes (Achats, Ventes, Facturation, TVA, Règlements par chèque/effet de commerce).',
    searchQuery: 'Comptabilité Générale',
    keyConcepts: ['Actif & Passif', 'Journal & Grand-Livre', 'Facturation & TVA', 'Balance de clôture']
  },
  {
    id: 'res-macro1-s1',
    title: 'Résumé de Macroéconomie 1 (Modèle Classique & Keynesianisme)',
    subjectAr: 'الاقتصاد الكلي 1',
    subjectFr: 'Macroéconomie 1',
    semester: 'S1',
    field: 'eco',
    fieldLabel: 'الاقتصاد العام',
    author: 'Synthèse des modèles d\'équilibre',
    pages: 15,
    description: 'Agrégats de la comptabilité nationale (PIB, PNB, Revenu National), Fonction de consommation keynésienne, Fonction d\'investissement, Multiplicateur d\'investissement, et comparaison entre pensée classique et keynésienne.',
    searchQuery: 'Macroéconomie',
    keyConcepts: ['Agrégats du PIB', 'Multiplicateur keynésien', 'Propension marginale à consommer', 'Épargne & Investissement']
  },
  {
    id: 'res-procedure-civile-s3',
    title: 'ملخص مادة المسطرة المدنية والتنظيم القضائي للمملكة',
    subjectAr: 'المسطرة المدنية',
    subjectFr: 'Procédure Civile',
    semester: 'S3',
    field: 'droit',
    fieldLabel: 'القانون الإجرائي',
    author: 'تلخيص للمقتضيات الإجرائية وقانون التنظيم القضائي',
    pages: 18,
    description: 'شروط رفع الدعوى (المصلحة، الصفة، الأهلية)، الاختصاص النوعي والمكاني، إجراءات التحقيق والتحكيم وإصدار الأحكام، وطرق الطعن العادية (التعرض، الاستئناف) وغير العادية (النقض، إعادة النظر، تعرض الغير الخارج عن الخصومة).',
    searchQuery: 'المسطرة المدنية',
    keyConcepts: ['شروط قبول الدعوى', 'الاختصاص النوعي والمحلي', 'طرق الطعن العادية', 'مؤسسة قاضي التنفيذ']
  },
  {
    id: 'res-english-grammar-s1',
    title: 'Essential Grammar 1 & Sentence Structure Summary (English Studies S1)',
    subjectAr: 'قواعد اللغة الإنجليزية 1',
    subjectFr: 'Grammar 1 (English Studies)',
    semester: 'S1',
    field: 'lettres',
    fieldLabel: 'الدراسات الإنجليزية',
    author: 'Academic rules, tense formulas & sample exercises',
    pages: 12,
    description: 'Complete breakdown of English verb tenses, Parts of Speech, Sentence Patterns (SV, SVO, SVOO, SVOC), Clauses and Phrases, Subject-Verb Agreement, and common student errors in FLSH semester 1 exams.',
    searchQuery: 'Grammar',
    keyConcepts: ['Verb Tenses', 'Sentence Structures', 'Subject-Verb Agreement', 'Subordination & Coordination']
  }
];
