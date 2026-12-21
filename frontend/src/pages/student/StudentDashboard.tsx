import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Bot, Building2, Calendar, ClipboardList, FileText, GraduationCap, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api, formatDate } from '../../lib/api';
import { Notice } from '../../types';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ departments: 6, students: 0, faculty: 0, materials: 0 });
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    api.get('/public/stats').then((r) => setStats(r.data.data)).catch(() => {});
    api.get('/notices').then((r) => setNotices(r.data.data.slice(0, 4))).catch(() => {});
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'Student';
  const branch = user?.studentProfile?.department?.name || user?.department?.name || 'Engineering';
  const sem = user?.studentProfile?.semester ? `${user.studentProfile.semester}th Semester` : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Welcome, {firstName}!
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Branch: <span className="font-semibold text-brand-700 dark:text-purple-300">{branch}</span>
            {sem && <> &nbsp;|&nbsp; Semester: <span className="font-semibold">{sem}</span></>}
            {user?.studentProfile?.enrollmentNo && <> &nbsp;|&nbsp; Enrollment: <span className="font-semibold">{user.studentProfile.enrollmentNo}</span></>}
          </p>
        </div>
        <div className="text-xs font-medium text-slate-500">
          {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Branches', value: stats.departments, icon: Building2, color: 'bg-purple-100 text-brand-700' },
          { label: 'Students', value: stats.students, icon: Users, color: 'bg-blue-100 text-blue-700' },
          { label: 'Faculty', value: stats.faculty, icon: GraduationCap, color: 'bg-emerald-100 text-emerald-700' },
          { label: 'Resources', value: stats.materials, icon: FileText, color: 'bg-amber-100 text-amber-700' },
        ].map((c) => (
          <div key={c.label} className="gpw-card p-5 flex flex-col items-center text-center">
            <div className={`w-11 h-11 rounded-xl ${c.color} flex items-center justify-center mb-3`}>
              <c.icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{c.value}</div>
            <div className="text-xs font-medium text-slate-500 mt-0.5">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Notices + Quick Access */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 gpw-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg flex items-center gap-2"><Bell className="w-5 h-5 text-brand-700" /> Recent Notices</h2>
            <Link to="/student/notifications" className="text-xs font-semibold text-brand-700 hover:underline">View All →</Link>
          </div>
          {notices.length === 0 ? (
            <p className="text-sm text-slate-500">No recent notices.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {notices.map((n) => (
                <div key={n._id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{n.title}</div>
                    <div className="text-xs text-slate-500 truncate">{n.content}</div>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">{formatDate(n.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="gpw-card p-6">
          <h2 className="font-bold text-lg mb-4">Quick Access</h2>
          <div className="space-y-2.5">
            <Link to="/student/materials" className="flex items-center gap-3 p-3 rounded-xl bg-brand-50 hover:bg-brand-100 dark:bg-slate-800 text-sm font-semibold text-brand-900 dark:text-purple-100">
              <FileText className="w-4 h-4 text-brand-700" /> Study Materials
            </Link>
            <Link to="/student/ai" className="flex items-center gap-3 p-3 rounded-xl bg-brand-50 hover:bg-brand-100 dark:bg-slate-800 text-sm font-semibold text-brand-900 dark:text-purple-100">
              <Bot className="w-4 h-4 text-brand-700" /> AI Assistant
            </Link>
            <Link to="/student/assignments" className="flex items-center gap-3 p-3 rounded-xl bg-brand-50 hover:bg-brand-100 dark:bg-slate-800 text-sm font-semibold text-brand-900 dark:text-purple-100">
              <ClipboardList className="w-4 h-4 text-brand-700" /> Assignments
            </Link>
            <Link to="/student/exams" className="flex items-center gap-3 p-3 rounded-xl bg-brand-50 hover:bg-brand-100 dark:bg-slate-800 text-sm font-semibold text-brand-900 dark:text-purple-100">
              <Calendar className="w-4 h-4 text-brand-700" /> Exam Timetable
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
