import { useEffect, useState } from 'react';
import { Calendar, GraduationCap } from 'lucide-react';
import { api, formatDate } from '../../lib/api';

export default function AcademicsPage() {
  const [courses, setCourses] = useState<{ _id: string; code: string; title: string; scheme: string; totalSemesters: number; description: string }[]>([]);
  const [calendar, setCalendar] = useState<{ _id: string; title: string; eventType: string; startDate: string }[]>([]);

  useEffect(() => {
    api.get('/public/courses').then((r) => setCourses(r.data.data)).catch(() => {});
    api.get('/public/calendar').then((r) => setCalendar(r.data.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Academics &amp; Calendar</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">MSBTE K-Scheme diploma programs and key academic milestones.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((c) => (
          <div key={c._id} className="gpw-card p-5">
            <div className="flex items-center gap-2 text-brand-700 text-xs font-bold mb-2">
              <GraduationCap className="w-4 h-4" /> {c.scheme} • {c.totalSemesters} Semesters
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white">{c.title}</h3>
            <p className="text-xs text-slate-500 mt-1.5">{c.description}</p>
          </div>
        ))}
      </div>

      <div className="gpw-card p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-brand-700" /> Academic Calendar 2026-27
        </h2>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {calendar.map((ev) => (
            <div key={ev._id} className="py-3 flex items-center justify-between text-sm">
              <div>
                <div className="font-semibold">{ev.title}</div>
                <span className="text-xs uppercase text-brand-700 font-medium">{ev.eventType.replace('_', ' ')}</span>
              </div>
              <span className="text-slate-500 font-medium">{formatDate(ev.startDate)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
