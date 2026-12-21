import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Bot,
  Building2,
  Calendar,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  ScrollText,
  Settings,
  Sun,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const studentNav = [
  { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/student/ai', label: 'AI Assistant', icon: Bot },
  { to: '/student/courses', label: 'My Courses', icon: BookOpen },
  { to: '/student/materials', label: 'Study Materials', icon: FileText },
  { to: '/student/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/student/notifications', label: 'Notifications', icon: Bell },
  { to: '/student/exams', label: 'Exam Timetable', icon: Calendar },
  { to: '/student/profile', label: 'Profile', icon: UserCircle },
];

const adminNav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/departments', label: 'Departments', icon: Building2, superOnly: true },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/faculty', label: 'Faculty', icon: GraduationCap },
  { to: '/admin/academics', label: 'Subjects', icon: BookOpen },
  { to: '/admin/materials', label: 'Study Materials', icon: FileText },
  { to: '/admin/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/admin/notices', label: 'Notices', icon: Bell },
  { to: '/admin/exams', label: 'Exam Timetable', icon: Calendar },
  { to: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare },
  { to: '/admin/logs', label: 'Activity Logs', icon: ScrollText },
  { to: '/admin/settings', label: 'Settings', icon: Settings, superOnly: true },
];

export default function DashboardLayout({ mode }: { mode: 'student' | 'admin' }) {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const items =
    mode === 'student'
      ? studentNav
      : adminNav.filter((item) => !item.superOnly || user?.role === 'super_admin');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const roleLabel =
    user?.role === 'super_admin'
      ? 'Super Admin'
      : user?.role === 'dept_admin'
      ? `${user.department?.code || ''} Dept Admin`
      : user?.role === 'faculty'
      ? 'Faculty'
      : 'Student';

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-purple-300/80 md:text-slate-400">
        {mode === 'student' ? 'Student Portal' : roleLabel}
      </div>
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-700 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-slate-800 hover:text-brand-800'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      <div className="p-3 border-t border-purple-100 dark:border-slate-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4FB] dark:bg-slate-950">
      {/* Top purple header matching GP Washim mockup */}
      <header className="sticky top-0 z-40 h-16 bg-brand-800 text-white shadow-sm flex items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-2 rounded-lg hover:bg-white/10"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-bold text-sm sm:text-base tracking-tight">
              Government Polytechnic Washim
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggle}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-white/20">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="text-left leading-tight">
              <div className="text-xs font-semibold">{user?.name}</div>
              <div className="text-[11px] text-purple-200">{roleLabel}</div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-purple-100 dark:border-slate-800">
          <div className="sticky top-16 h-[calc(100vh-4rem)]">{sidebarContent}</div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="w-64 bg-white dark:bg-slate-900 h-full shadow-xl">{sidebarContent}</div>
            <div className="flex-1 bg-black/40" onClick={() => setMobileOpen(false)} />
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
