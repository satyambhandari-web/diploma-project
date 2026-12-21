import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { api, formatDate } from '../../lib/api';
import { ExamTimetable as ExamItem } from '../../types';

export default function ExamTimetable() {
  const [exams, setExams] = useState<ExamItem[]>([]);

  useEffect(() => {
    api.get('/timetables').then((r) => setExams(r.data.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold">Exam Timetable</h1>
        <button onClick={() => window.print()} className="gpw-btn-primary">
          <Printer className="w-4 h-4" /> Download / Print PDF
        </button>
      </div>

      <div className="gpw-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-brand-50 dark:bg-slate-800 text-brand-900 dark:text-purple-200 text-xs uppercase">
            <tr>
              <th className="px-5 py-3.5">Sr. No.</th>
              <th className="px-5 py-3.5">Subject</th>
              <th className="px-5 py-3.5">Code</th>
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5">Time</th>
              <th className="px-5 py-3.5">Venue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {exams.length === 0 ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-slate-500">No examinations scheduled yet.</td></tr>
            ) : (
              exams.map((ex, i) => (
                <tr key={ex._id}>
                  <td className="px-5 py-3.5">{i + 1}</td>
                  <td className="px-5 py-3.5 font-semibold">{ex.subject?.name || '—'}</td>
                  <td className="px-5 py-3.5 text-slate-500">{ex.subject?.code || '—'}</td>
                  <td className="px-5 py-3.5">{formatDate(ex.examDate)}</td>
                  <td className="px-5 py-3.5">{ex.startTime} - {ex.endTime}</td>
                  <td className="px-5 py-3.5 text-slate-500">{ex.venue}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
