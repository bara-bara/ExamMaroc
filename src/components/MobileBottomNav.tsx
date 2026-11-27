import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, FileText, CheckCircle2, School, Search } from 'lucide-react';

interface MobileBottomNavProps {
  onOpenSearch?: () => void;
}

export default function MobileBottomNav({ onOpenSearch }: MobileBottomNavProps) {
  const location = useLocation();

  const navItems = [
    {
      to: '/',
      label: 'الرئيسية',
      icon: Home,
      exact: true,
    },
    {
      to: '/examens',
      label: 'الامتحانات',
      icon: FileText,
    },
    {
      to: '/examens-corriges',
      label: 'المصححة',
      icon: CheckCircle2,
    },
    {
      to: '/universites',
      label: 'الجامعات',
      icon: School,
    },
    {
      to: '/search',
      label: 'بحث',
      icon: Search,
      action: onOpenSearch,
    },
  ];

  return (
    <nav
      aria-label="التصفح السريع للهاتف"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 4px)' }}
    >
      <div className="grid grid-cols-5 h-16 items-center px-1">
        {navItems.map((item) => {
          const isActive = item.exact
            ? location.pathname === item.to
            : location.pathname.startsWith(item.to);

          if (item.action) {
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] h-full w-full py-1 gap-1 transition-colors touch-manipulation active:scale-95 cursor-pointer ${
                  isActive ? 'text-blue-600' : 'text-slate-600 hover:text-slate-900'
                }`}
                aria-label={item.label}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                <span className="text-xs font-bold leading-none whitespace-nowrap">{item.label}</span>
              </button>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-[44px] h-full w-full py-1 gap-1 transition-colors touch-manipulation active:scale-95 ${
                isActive ? 'text-blue-600 font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <item.icon className={`h-5 w-5 shrink-0 ${isActive ? 'stroke-[2.4]' : 'stroke-2'}`} />
              <span className={`text-xs leading-none whitespace-nowrap ${isActive ? 'font-extrabold' : 'font-semibold'}`}>
                {item.label}
              </span>
              {isActive && (
                <span className="absolute bottom-1 w-6 h-0.5 rounded-full bg-blue-600" />
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
