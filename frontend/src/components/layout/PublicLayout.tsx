import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { GraduationCap, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/departments', label: 'Departments' },
  { to: '/academics', label: 'Academics' },
  { to: '/facilities', label: 'Facilities' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicLayout() {
  const { dark, toggle } = useTheme();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  const dashboardPath = user?.role === 'student' ? '/student' : '/admin';

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4FB] dark:bg-slate-950">
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-purple-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-brand-700 text-white flex items-center justify-center shadow-sm">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white leading-tight text-sm sm:text-base">
                Government Polytechnic Washim
              </div>
              <div className="text-[11px] text-brand-700 dark:text-purple-300 font-medium leading-tight">
                Building Skills... Shaping Careers...
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-brand-700 dark:text-purple-300'
                      : 'text-slate-600 hover:text-brand-700 dark:text-slate-300 dark:hover:text-white'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={toggle}
              className="p-2 rounded-xl text-slate-600 hover:bg-purple-50 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {user ? (
              <Link to={dashboardPath} className="gpw-btn-primary hidden sm:inline-flex">
                Go to Portal
              </Link>
            ) : (
              <Link to="/student" className="gpw-btn-primary hidden sm:inline-flex">
                Student Portal
              </Link>
            )}
            <button
              onClick={() => setOpen((o) => !o)}
              className="md:hidden p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-slate-800"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden border-t border-purple-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-2">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                {l.label}
              </Link>
            ))}
            <Link
              to={user ? dashboardPath : '/student'}
              onClick={() => setOpen(false)}
              className="gpw-btn-primary w-full mt-2"
            >
              {user ? 'Go to Portal' : 'Student Portal'}
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-brand-900 text-purple-100 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-white">Government Polytechnic Washim</span>
            </div>
            <p className="text-sm text-purple-200/90 leading-relaxed">
              An integrated academic portal and CollegeMate AI learning ecosystem serving six diploma engineering departments.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Quick Links</h4>
            <ul className="space-y-1.5 text-sm text-purple-200">
              <li><Link to="/departments" className="hover:text-white">Engineering Departments</Link></li>
              <li><Link to="/academics" className="hover:text-white">Academics &amp; Calendar</Link></li>
              <li><Link to="/facilities" className="hover:text-white">Campus Facilities</Link></li>
              <li><Link to="/student" className="hover:text-white">Student &amp; Admin Portal</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Contact</h4>
            <p className="text-sm text-purple-200">Risod Road, Washim – 444505, Maharashtra, India</p>
            <p className="text-sm text-purple-200 mt-1">Email: office@gpwashim.ac.in</p>
            <p className="text-sm text-purple-200 mt-1">Phone: +91 (07252) 232250</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-purple-300">
          © {new Date().getFullYear()} Government Polytechnic Washim. Powered by CollegeMate AI Ecosystem.
        </div>
      </footer>
    </div>
  );
}
