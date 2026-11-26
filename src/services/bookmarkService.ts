/**
 * Service to manage bookmarked / saved exams in student's browser storage
 */

const STORAGE_KEY = 'exammaroc_saved_exams';

export const BookmarkService = {
  getSavedExamIds(): string[] {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  isSaved(examId: string): boolean {
    const list = this.getSavedExamIds();
    return list.includes(examId);
  },

  toggle(examId: string): boolean {
    const list = this.getSavedExamIds();
    const idx = list.indexOf(examId);
    let nowSaved = false;

    if (idx >= 0) {
      list.splice(idx, 1);
      nowSaved = false;
    } else {
      list.unshift(examId);
      nowSaved = true;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      window.dispatchEvent(new Event('exammaroc_bookmarks_updated'));
    } catch {
      // Ignore quota errors
    }

    return nowSaved;
  },

  count(): number {
    return this.getSavedExamIds().length;
  }
};
