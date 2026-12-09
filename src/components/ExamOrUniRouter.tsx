import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { StorageService } from '../services/storageService';
import ExamDetailPage from '../pages/ExamDetailPage';
import DisciplineLandingPage from '../pages/DisciplineLandingPage';
import NotFoundPage from '../pages/NotFoundPage';

const DISCIPLINE_SLUGS = new Set([
  'droit-arabe',
  'economie-gestion',
  'sciences-technologies',
  'etudes-anglaises',
  'etudes-islamiques',
]);

/**
 * Intelligent router for /examens/:slug
 * Resolves direct access unambiguously:
 * 1. If slug matches a discipline hub, renders DisciplineLandingPage
 * 2. If slug matches an exam, renders ExamDetailPage
 * 3. If slug matches a university, redirects to canonical /universites/:uniSlug
 * 4. If neither, renders a true NotFoundPage (404)
 */
export default function ExamOrUniRouter() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) {
    return <NotFoundPage />;
  }

  if (DISCIPLINE_SLUGS.has(slug)) {
    return <DisciplineLandingPage />;
  }

  // 1. Check if slug matches an existing exam
  const exam = StorageService.getExamBySlug(slug);
  if (exam) {
    return <ExamDetailPage />;
  }

  // 2. Check if slug matches a university (e.g., /examens/ibn-zohr)
  const uni = StorageService.getUniversityBySlug(slug);
  if (uni) {
    // Redirect to canonical university detail page
    return <Navigate to={`/universites/${uni.slug}`} replace />;
  }

  // 3. Unknown slug returns genuine 404 page
  return <NotFoundPage />;
}
