import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import UniversitiesPage from './pages/UniversitiesPage';
import UniversityDetailPage from './pages/UniversityDetailPage';
import ProgramDetailPage from './pages/ProgramDetailPage';
import ExamsPage from './pages/ExamsPage';
import ExamDetailPage from './pages/ExamDetailPage';
import CorrectedExamsPage from './pages/CorrectedExamsPage';
import FacultiesPage from './pages/FacultiesPage';
import AdminAuditPage from './pages/AdminAuditPage';
import LatestExamsPage from './pages/LatestExamsPage';
import SubjectsPage from './pages/SubjectsPage';
import SearchPage from './pages/SearchPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import DmcaPage from './pages/DmcaPage';
import NotFoundPage from './pages/NotFoundPage';
import ExamOrUniRouter from './components/ExamOrUniRouter';
import MasterConcoursPage from './pages/MasterConcoursPage';
import ExamGuidePage from './pages/ExamGuidePage';
import StudocuAlternativePage from './pages/StudocuAlternativePage';
import SavedExamsPage from './pages/SavedExamsPage';
import ConcoursRecrutementPage from './pages/ConcoursRecrutementPage';
import CourseSummariesPage from './pages/CourseSummariesPage';
import DisciplineLandingPage from './pages/DisciplineLandingPage';
import GpaCalculatorPage from './pages/GpaCalculatorPage';
import QcmPracticePage from './pages/QcmPracticePage';
import StudentGuideHubPage from './pages/StudentGuideHubPage';
import SubjectHubPage from './pages/SubjectHubPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/universites" element={<UniversitiesPage />} />
          <Route path="/universites/:uniSlug" element={<UniversityDetailPage />} />
          <Route path="/universites/:uniSlug/:progSlug" element={<ProgramDetailPage />} />
          
          <Route path="/examens" element={<ExamsPage />} />
          {/* Legacy /exams/* fallback redirects matching vercel.json */}
          <Route path="/exams/droit/:semester" element={<Navigate to="/examens/droit-arabe" replace />} />
          <Route path="/exams/economie/:semester" element={<Navigate to="/examens/economie-gestion" replace />} />
          <Route path="/exams/*" element={<Navigate to="/examens" replace />} />
          {/* Canonical 301/permanent-style client redirects for duplicate URLs */}
          <Route path="/examens-ibn-zohr" element={<Navigate to="/universites/ibn-zohr" replace />} />
          <Route path="/guide-examens-ibn-zohr" element={<Navigate to="/universites/ibn-zohr" replace />} />
          <Route path="/examens-corriges" element={<CorrectedExamsPage />} />
          <Route path="/etablissements" element={<FacultiesPage />} />
          <Route path="/facultes" element={<Navigate to="/etablissements" replace />} />
          <Route path="/gestion-examens" element={<AdminAuditPage />} />
          <Route path="/admin/audit" element={<AdminAuditPage />} />

          {/* High-Traffic Discipline Hubs (fixing footer & internal links) */}
          <Route path="/examens/droit-arabe" element={<DisciplineLandingPage />} />
          <Route path="/examens/droit-arabe/:subjectSlug" element={<SubjectHubPage disciplineSlug="droit-arabe" />} />
          <Route path="/examens/economie-gestion" element={<DisciplineLandingPage />} />
          <Route path="/examens/economie-gestion/:subjectSlug" element={<SubjectHubPage disciplineSlug="economie-gestion" />} />
          <Route path="/examens/sciences-technologies" element={<DisciplineLandingPage />} />
          <Route path="/examens/etudes-anglaises" element={<DisciplineLandingPage />} />
          <Route path="/examens/etudes-islamiques" element={<DisciplineLandingPage />} />

          {/* Multi-segment academic paths */}
          <Route path="/examens/:uniSlug/:progSlug/:semester/:subSlug/:examSlug" element={<ExamDetailPage />} />
          <Route path="/examens/:uniSlug/:progSlug/:semester/:subSlug" element={<ExamsPage />} />
          <Route path="/examens/:uniSlug/:progSlug/:semester" element={<ExamsPage />} />
          <Route path="/examens/:uniSlug/:progSlug" element={<ProgramDetailPage />} />
          
          {/* Canonical exam direct access & university fallback */}
          <Route path="/examens/:slug" element={<ExamOrUniRouter />} />
          
          {/* Interactive Student Tools & Guides */}
          <Route path="/calcul-moyenne-lmd" element={<GpaCalculatorPage />} />
          <Route path="/calcul-moyenne" element={<Navigate to="/calcul-moyenne-lmd" replace />} />
          <Route path="/qcm-entrainement" element={<QcmPracticePage />} />
          <Route path="/qcm" element={<Navigate to="/qcm-entrainement" replace />} />
          <Route path="/guide-etudiant-maroc" element={<StudentGuideHubPage />} />
          <Route path="/minhaty" element={<Navigate to="/guide-etudiant-maroc" replace />} />

          <Route path="/latest-exams" element={<LatestExamsPage />} />
          <Route path="/subjects" element={<SubjectsPage />} />
          <Route path="/examens-master-maroc" element={<MasterConcoursPage />} />
          <Route path="/concours-master" element={<Navigate to="/examens-master-maroc" replace />} />
          <Route path="/concours-recrutement-maroc" element={<ConcoursRecrutementPage />} />
          <Route path="/resumes-cours" element={<CourseSummariesPage />} />
          <Route path="/favoris" element={<SavedExamsPage />} />
          <Route path="/saved-exams" element={<Navigate to="/favoris" replace />} />
          <Route path="/bookmarks" element={<Navigate to="/favoris" replace />} />
          <Route path="/guide-convocation-examens" element={<ExamGuidePage />} />
          <Route path="/studocu-maroc" element={<StudocuAlternativePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/dmca" element={<DmcaPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
