/**
 * Utility functions for clean Arabic text presentation and file detection
 * Prevents duplicated prefixes like "امتحان امتحان", "كلية كلية", "شعبة شعبة"
 */

/**
 * Ensures "امتحان" is prefixed only when not already present in title
 */
export function ensureExamPrefix(title: string = ''): string {
  const trimmed = title.trim();
  if (!trimmed) return '';
  // Check if title already starts with امتحان, نماذج, نموذج, حقيبة, ملخص, Examen, etc.
  if (/^(امتحان|نموذج|نماذج|حقيبة|ملخص|مواضيع|موضوع|examen)/i.test(trimmed)) {
    return trimmed;
  }
  return `امتحان ${trimmed}`;
}

/**
 * Strips duplicate exam prefixes for contexts that already provide "امتحان" or "بامتحان"
 */
export function stripExamPrefix(title: string = ''): string {
  const trimmed = title.trim();
  if (!trimmed) return '';
  return trimmed.replace(/^(امتحان|نماذج|نموذج|مواضيع|موضوع)\s+/i, '');
}

/**
 * Builds an action title like "تحميل نموذج..." without repeating "امتحان"
 */
export function buildDownloadActionTitle(title: string = ''): string {
  const trimmed = title.trim();
  if (!trimmed) return 'تحميل النموذج';
  if (/^امتحان\s+/i.test(trimmed)) {
    return `تحميل ${trimmed}`;
  }
  if (/^(نموذج|نماذج|حقيبة|ملخص|مواضيع|موضوع|examen)/i.test(trimmed)) {
    return `تحميل ${trimmed}`;
  }
  return `تحميل امتحان ${trimmed}`;
}

/**
 * Safely adds faculty preposition without repeating "كلية كلية"
 * E.g. "كلية العلوم" -> "بكلية العلوم" or "في كلية العلوم"
 * E.g. "المدرسة الوطنية" -> "بالمدرسة الوطنية"
 */
export function formatFacultyWithPreposition(facultyName: string = '', prep: 'بـ' | 'في' = 'بـ'): string {
  const trimmed = facultyName.trim();
  if (!trimmed) return '';

  if (prep === 'بـ') {
    if (trimmed.startsWith('كلية ')) {
      return `بكلية ${trimmed.substring(5)}`;
    }
    if (trimmed.startsWith('الكلية ')) {
      return `بالكلية ${trimmed.substring(7)}`;
    }
    if (trimmed.startsWith('المدرسة ')) {
      return `بالمدرسة ${trimmed.substring(8)}`;
    }
    if (trimmed.startsWith('المعهد ')) {
      return `بالمعهد ${trimmed.substring(7)}`;
    }
    return `بـ${trimmed}`;
  } else {
    if (/^(كلية|الكلية|مدرسة|المدرسة|معهد|المعهد)/.test(trimmed)) {
      return `في ${trimmed}`;
    }
    return `في كلية ${trimmed}`;
  }
}

/**
 * Safely adds university preposition without repeating "جامعة جامعة"
 * E.g. "جامعة ابن زهر" -> "بجامعة ابن زهر"
 */
export function formatUniversityWithPreposition(uniName: string = '', prep: 'بـ' | 'في' = 'بـ'): string {
  const trimmed = uniName.trim();
  if (!trimmed) return '';
  if (prep === 'بـ') {
    if (trimmed.startsWith('جامعة ')) {
      return `بجامعة ${trimmed.substring(6)}`;
    }
    return `بـ${trimmed}`;
  } else {
    if (trimmed.startsWith('جامعة ')) {
      return `في ${trimmed}`;
    }
    return `في جامعة ${trimmed}`;
  }
}

/**
 * Safely format program without repeating "شعبة شعبة"
 * E.g. "شعبة القانون باللغة العربية" -> "شعبة القانون باللغة العربية"
 * E.g. "القانون الخاص" -> "شعبة القانون الخاص"
 */
export function formatProgramName(programName: string = ''): string {
  const trimmed = programName.trim();
  if (!trimmed) return '';
  if (/^(شعبة|مسلك|تخصص|Filière|Cycle)/i.test(trimmed)) {
    return trimmed;
  }
  return `شعبة ${trimmed}`;
}

export type DetectedFileType = 'pdf' | 'images' | 'folder' | 'doc' | 'none';

export interface FileTypeInfo {
  type: DetectedFileType;
  label: string;
  badgeLabel: string;
  isPdf: boolean;
  isImages: boolean;
  isDoc: boolean;
  isFolder: boolean;
  isAvailable: boolean;
  displayFileName: string;
  mimeType: string;
}

/**
 * Accurately detects whether an exam points to a PDF, an image set (JPG/PNG), a Word document, a Google Drive folder, or none
 */
export function detectExamFileType(exam: {
  source_url?: string | null;
  file_uri?: string | null;
  image_urls?: string[];
  file_name?: string | null;
  slug?: string;
}): FileTypeInfo {
  const sourceUrl = (exam.source_url || exam.file_uri || '').trim();
  const fileName = (exam.file_name || '').trim();
  const hasImages = Array.isArray(exam.image_urls) && exam.image_urls.length > 0;
  const isImageFile =
    /\.(jpe?g|png|webp)($|\?)/i.test(sourceUrl) ||
    /\.(jpe?g|png|webp)$/i.test(fileName) ||
    sourceUrl.includes('blogger.googleusercontent.com');
  const isDriveFolder = sourceUrl.includes('/folders/');
  const isWordDoc = /\.(docx?|odt|rtf)($|\?)/i.test(sourceUrl) || /\.(docx?|odt|rtf)$/i.test(fileName);

  if (!sourceUrl && !hasImages) {
    return {
      type: 'none',
      label: 'غير متوفر حالياً',
      badgeLabel: 'غير متوفر',
      isPdf: false,
      isImages: false,
      isDoc: false,
      isFolder: false,
      isAvailable: false,
      displayFileName: 'غير متوفر',
      mimeType: '',
    };
  }

  if (hasImages || isImageFile) {
    const pageCount = hasImages ? exam.image_urls!.length : 1;
    const baseName = (fileName || `${exam.slug || 'exam'}`).replace(/\.(pdf|jpe?g|png|webp)$/i, '');
    const ext = fileName.match(/\.(jpe?g|png|webp)$/i)?.[0]?.toLowerCase() || '.jpg';
    return {
      type: 'images',
      label: `أوراق مصورة عالية الدقة (JPG - ${pageCount} ${pageCount === 1 ? 'صفحة' : 'صفحات'})`,
      badgeLabel: 'أوراق مصورة (JPG)',
      isPdf: false,
      isImages: true,
      isDoc: false,
      isFolder: false,
      isAvailable: true,
      displayFileName: `${baseName}${ext}`,
      mimeType: 'image/jpeg',
    };
  }

  if (isDriveFolder) {
    return {
      type: 'folder',
      label: 'مجلد ملفات على Google Drive',
      badgeLabel: 'مجلد Drive',
      isPdf: false,
      isImages: false,
      isDoc: false,
      isFolder: true,
      isAvailable: true,
      displayFileName: fileName || 'ملفات الامتحان',
      mimeType: 'application/octet-stream',
    };
  }

  if (isWordDoc) {
    const baseName = (fileName || `${exam.slug || 'exam'}`).replace(/\.[a-z0-9]+$/i, '');
    return {
      type: 'doc',
      label: 'وثيقة Word (DOCX) جاهزة للتحميل',
      badgeLabel: 'DOCX',
      isPdf: false,
      isImages: false,
      isDoc: true,
      isFolder: false,
      isAvailable: true,
      displayFileName: `${baseName}.docx`,
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
  }

  // Otherwise, standard PDF link
  const pdfName = fileName.toLowerCase().endsWith('.pdf')
    ? fileName
    : `${(fileName || exam.slug || 'exam').replace(/\.[a-z0-9]+$/i, '')}.pdf`;

  return {
    type: 'pdf',
    label: 'وثيقة PDF جاهزة للتحميل والطباعة',
    badgeLabel: 'PDF',
    isPdf: true,
    isImages: false,
    isDoc: false,
    isFolder: false,
    isAvailable: true,
    displayFileName: pdfName,
    mimeType: 'application/pdf',
  };
}
