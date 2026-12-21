import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bell, BookOpen, Building2, Cpu, FileText, GraduationCap, Users } from 'lucide-react';
import { api, formatDate } from '../../lib/api';
import { Department, Notice } from '../../types';

export default function HomePage() {
  const [stats, setStats] = useState({ departments: 6, students: 0, faculty: 0, materials: 0 });
  const [departments, setDepartments] = useState<Department[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    api.get('/public/stats').then((r) => setStats(r.data.data)).catch(() => {});
    api.get('/public/departments').then((r) => setDepartments(r.data.data)).catch(() => {});
    api.get('/public/notices').then((r) => setNotices(r.data.data.slice(0, 4))).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-[#F5F1FD] to-[#E9E0FB] dark:from-slate-900 dark:via-slate-900 dark:to-brand-950 border-b border-purple-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 text-brand-800 dark:bg-brand-900/60 dark:text-purple-200 text-xs font-semibold mb-4">
              <Cpu className="w-3.5 h-3.5" /> Government Polytechnic Washim
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-brand-950 dark:text-white leading-tight">
              CollegeMate AI
            </h1>
            <p className="mt-3 text-xl font-semibold text-slate-700 dark:text-slate-200">
              College AI Assistant &amp; Learning Management System
            </p>
            <p className="mt-3 text-base font-medium text-brand-700 dark:text-purple-300">
              Learn • Ask • Grow
            </p>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
              A unified digital campus connecting six engineering departments, personalized student portals,
              verified academic resources, assignment tracking, and AI-powered guidance.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/student" className="gpw-btn-primary px-6 py-3">
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/about" className="gpw-btn-secondary px-6 py-3">
                Know More
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl overflow-hidden shadow-xl border-4 border-white dark:border-slate-800 bg-brand-900 text-white p-8 sm:p-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                  <GraduationCap className="w-7 h-7" />
                </div>
                <div>
                  <div className="font-bold text-lg">Digital Campus Snapshot</div>
                  <div className="text-xs text-purple-200">Live Institutional Overview</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Branches', value: stats.departments || 6, icon: Building2 },
                  { label: 'Students', value: stats.students, icon: Users },
                  { label: 'Faculty', value: stats.faculty, icon: GraduationCap },
                  { label: 'Resources', value: stats.materials, icon: FileText },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                    <s.icon className="w-5 h-5 text-purple-200 mb-2" />
                    <div className="text-2xl font-extrabold">{s.value}</div>
                    <div className="text-xs text-purple-200">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Announcements + Quick Access */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 gpw-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-brand-700" /> Latest Announcements
            </h2>
            <Link to="/academics" className="text-xs font-semibold text-brand-700 hover:underline">
              View All →
            </Link>
          </div>
          {notices.length === 0 ? (
            <p className="text-sm text-slate-500">No announcements published yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {notices.map((n) => (
                <div key={n._id} className="py-3.5 flex items-start justify-between gap-4">
                  <div>
                    <div className="font-semibold text-sm text-slate-900 dark:text-white">{n.title}</div>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{n.content}</p>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 shrink-0">{formatDate(n.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="gpw-card p-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-5">Quick Links</h2>
          <div className="space-y-3">
            {[
              { label: 'Student Portal', to: '/student', icon: Users },
              { label: 'Explore Departments', to: '/departments', icon: Building2 },
              { label: 'Academics & Calendar', to: '/academics', icon: BookOpen },
              { label: 'Campus Facilities', to: '/facilities', icon: GraduationCap },
              { label: 'Contact & Enquiry', to: '/contact', icon: Bell },
            ].map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="flex items-center justify-between p-3 rounded-xl bg-brand-50/70 hover:bg-brand-100/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-medium text-brand-900 dark:text-purple-100 transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <l.icon className="w-4 h-4 text-brand-700 dark:text-purple-300" />
                  {l.label}
                </span>
                <ArrowRight className="w-4 h-4 text-brand-600" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Six Engineering Departments */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Engineering Departments</h2>
            <p className="text-sm text-slate-500 mt-1">Six AICTE-approved &amp; MSBTE-affiliated diploma programs.</p>
          </div>
          <Link to="/departments" className="text-sm font-semibold text-brand-700 hover:underline">
            Explore All →
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {departments.map((d) => (
            <Link
              key={d._id}
              to={`/departments/${d.code}`}
              className="gpw-card p-6 hover:border-brand-400 hover:shadow-md transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-1 rounded-lg bg-brand-100 text-brand-800 dark:bg-brand-900/60 dark:text-purple-200 text-xs font-bold">
                  {d.code}
                </span>
                <span className="text-xs text-slate-400">Intake: {d.intake}</span>
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-brand-700 transition-colors">
                {d.name}
              </h3>
              <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">{d.shortDescription}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
