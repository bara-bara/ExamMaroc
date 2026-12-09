import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  GraduationCap,
  Menu,
  X,
  MessageCircle,
  ChevronLeft,
  ChevronDown,
  Star,
  UploadCloud
} from 'lucide-react';
import { BookmarkService } from '../services/bookmarkService';
import StudentContributionModal from './StudentContributionModal';

const PRIMARY_NAV_LINKS = [
  { to: '/', label: 'الرئيسية' },
  { to: '/examens', label: 'الامتحانات' },
  { to: '/examens-corriges', label: 'المصححة' },
  { to: '/resumes-cours', label: 'الملخصات' },
  { to: '/universites', label: 'الجامعات' },
];

const MORE_NAV_LINKS = [
  { to: '/calcul-moyenne-lmd', label: 'حاسبة المعدل والمعاوضة LMD' },
  { to: '/qcm-entrainement', label: 'بنك تدريبات QCM التفاعلي' },
  { to: '/guide-etudiant-maroc', label: 'دليل منحتي والسكن و AMO' },
  { to: '/examens-master-maroc', label: 'مباريات الماستر بالمغرب' },
  { to: '/concours-recrutement-maroc', label: 'مباريات التوظيف' },
  { to: '/guide-convocation-examens', label: 'دليل استدعاء الامتحانات Apogee' },
  { to: '/studocu-maroc', label: 'بديل Studocu المجاني' },
  { to: '/subjects', label: 'دليل الوحدات والمواد' },
];

const MOBILE_DRAWER_LINKS = [
  ...PRIMARY_NAV_LINKS,
  ...MORE_NAV_LINKS,
];

const SEMESTERS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];

interface NavbarProps {
  onOpenMobileSearch?: () => void;
}

export default function Navbar({ onOpenMobileSearch }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [contributionOpen, setContributionOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Sync bookmark count
  useEffect(() => {
    setBookmarkCount(BookmarkService.count());
    const handleUpdate = () => setBookmarkCount(BookmarkService.count());
    window.addEventListener('exammaroc_bookmarks_updated', handleUpdate);
    return () => window.removeEventListener('exammaroc_bookmarks_updated', handleUpdate);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
  }, [location.pathname]);

  // Close desktop "more" dropdown on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSearchTrigger = () => {
    if (onOpenMobileSearch) {
      onOpenMobileSearch();
    } else {
      navigate('/search');
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md transition-all shadow-2xs">
      <div className="container-academic">
        <div className="flex min-h-[4rem] sm:min-h-[4.5rem] items-center justify-between gap-3 lg:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 group min-h-[44px] whitespace-nowrap"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-2xs transition-transform group-hover:scale-105 shrink-0">
              <GraduationCap className="h-5 w-5 text-blue-400" />
            </span>
            <span className="font-heading text-lg sm:text-xl font-black tracking-tight text-slate-900 whitespace-nowrap">
              ExamMaroc
            </span>
          </Link>

          {/* Zone 2: Desktop Single-Line Navigation (1024px+) */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-1 xl:gap-2 min-w-0"
          >
            {PRIMARY_NAV_LINKS.map((link) => {
              const isActive =
                link.to === '/'
                  ? location.pathname === '/'
                  : link.to === '/examens'
                  ? location.pathname === '/examens'
                  : location.pathname.startsWith(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`inline-flex items-center min-h-[44px] rounded-xl px-3 xl:px-3.5 text-[0.9375rem] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-bold'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* More Links Dropdown */}
            <div ref={moreMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMoreMenuOpen(!moreMenuOpen)}
                aria-expanded={moreMenuOpen}
                className={`inline-flex items-center gap-1 min-h-[44px] rounded-xl px-3 text-[0.9375rem] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  moreMenuOpen
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>أقسام أخرى</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    moreMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {moreMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50">
                  {MORE_NAV_LINKS.map((link) => {
                    const isActive = location.pathname.startsWith(link.to);
                    return (
                      <Link
                        key={link.to}
                        to={link.to}
                        onClick={() => setMoreMenuOpen(false)}
                        className={`flex items-center justify-between min-h-[44px] rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                          isActive
                            ? 'bg-blue-50 text-blue-700 font-bold'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span>{link.label}</span>
                        <ChevronLeft className="h-4 w-4 text-slate-400 shrink-0" />
                      </Link>
                    );
                  })}
                  <div className="mt-1 pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        setContributionOpen(true);
                      }}
                      className="flex w-full items-center gap-2 min-h-[44px] rounded-xl px-3.5 py-2 text-sm font-bold text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer text-right"
                    >
                      <UploadCloud className="h-4 w-4 text-blue-600 shrink-0" />
                      <span>ساهم بنموذج امتحان</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Actions & Mobile Triggers (All >= 44x44px) */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Desktop Search Trigger */}
            <button
              type="button"
              onClick={handleSearchTrigger}
              className="hidden lg:inline-flex items-center gap-2 min-h-[44px] rounded-xl border border-slate-200 bg-slate-100/80 px-3.5 text-sm font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="البحث عن امتحان أو مادة"
            >
              <Search className="h-4 w-4 text-slate-500 shrink-0" />
              <span>بحث...</span>
            </button>

            {/* Saved / Favorites */}
            <Link
              to="/favoris"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] rounded-xl border border-amber-200 bg-amber-50/80 px-2.5 sm:px-3.5 text-sm font-bold text-amber-900 hover:bg-amber-100 transition-colors shadow-2xs whitespace-nowrap shrink-0"
              title="الامتحانات المحفوظة (المفضلة)"
              aria-label="الامتحانات المحفوظة"
            >
              <Star className="h-4 w-4 text-amber-500 fill-amber-400 shrink-0" />
              <span className="hidden sm:inline">المفضلة</span>
              {bookmarkCount > 0 && (
                <span className="flex h-5 min-w-5 px-1 items-center justify-center rounded-full bg-amber-600 text-xs text-white font-black tabular-nums">
                  {bookmarkCount}
                </span>
              )}
            </Link>

            {/* WhatsApp Link (Tablet & Desktop header; also inside mobile menu) */}
            <a
              href="https://wa.me/212626551379"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 text-sm font-bold text-emerald-800 hover:bg-emerald-100 transition-colors shadow-2xs whitespace-nowrap shrink-0"
              title="تواصل مباشر عبر واتساب"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>واتساب</span>
            </a>

            {/* Mobile Quick Search Button */}
            <button
              type="button"
              onClick={handleSearchTrigger}
              className="lg:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-slate-100/80 text-slate-700 hover:bg-slate-200 hover:text-slate-900 transition-colors cursor-pointer"
              aria-label="البحث السريع"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Hamburger Menu Button (< 1024px) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة الرئيسية'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Hamburger Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 py-4 space-y-4 max-h-[82vh] overflow-y-auto">
            {/* Search input in drawer */}
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                type="search"
                placeholder="ابحث عن امتحان، مادة، جامعة..."
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-100/80 py-2.5 pr-11 pl-4 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
              />
            </form>

            {/* Navigation Links */}
            <nav aria-label="قائمة الجوال" className="flex flex-col gap-1">
              {MOBILE_DRAWER_LINKS.map((link) => {
                const isActive =
                  link.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-xl px-4 py-2.5 text-base font-semibold flex items-center justify-between min-h-[44px] transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{link.label}</span>
                    <ChevronLeft className="h-4 w-4 text-slate-400 shrink-0" />
                  </Link>
                );
              })}
            </nav>

            {/* Fast Semester Chips */}
            <div className="pt-3 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-500 block mb-2">
                تصفح سريع للفصول (S1 - S6):
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {SEMESTERS.map((sem) => (
                  <Link
                    key={sem}
                    to={`/examens?semester=${sem}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center min-h-[44px] rounded-xl border border-slate-200 text-sm font-bold text-blue-700 hover:bg-blue-50"
                  >
                    {sem}
                  </Link>
                ))}
              </div>
            </div>

            {/* Saved, Contribute & WhatsApp */}
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              <Link
                to="/favoris"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-sm font-bold text-amber-900 hover:bg-amber-100 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-amber-500 fill-amber-400" />
                  <span>الامتحانات المحفوظة (المفضلة)</span>
                </div>
                {bookmarkCount > 0 && (
                  <span className="flex h-6 min-w-6 px-1.5 items-center justify-center rounded-full bg-amber-600 text-xs text-white font-black tabular-nums">
                    {bookmarkCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setContributionOpen(true);
                }}
                className="flex items-center justify-between min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-sm font-bold text-blue-900 hover:bg-blue-100 transition-colors cursor-pointer text-right w-full"
              >
                <div className="flex items-center gap-2">
                  <UploadCloud className="h-4 w-4 text-blue-600" />
                  <span>ساهم بنموذج امتحان كليتك</span>
                </div>
                <span className="text-xs text-blue-700 font-semibold">واتساب</span>
              </button>

              <a
                href="https://wa.me/212626551379"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-bold text-emerald-900 hover:bg-emerald-100 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                  <span>تواصل عبر واتساب</span>
                </div>
                <span className="font-mono text-emerald-700 dir-ltr">+212 626-551379</span>
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Student Contribution Modal */}
      <StudentContributionModal
        isOpen={contributionOpen}
        onClose={() => setContributionOpen(false)}
      />
    </header>
  );
}
