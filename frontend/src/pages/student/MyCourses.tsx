import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { api } from '../../lib/api';
import { Subject } from '../../types';
import { useAuth } from '../../context/AuthContext';

export default function MyCourses() {
  const { user } = useAuth();
  const [semester, setSemester] = useState(user?.studentProfile?.semester || 5);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/subjects?semester=${semester}`).then((r) => setSubjects(r.data.data)).finally(() => setLoading(false));
  }, [semester]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">My Courses</h1>
          <p className="text-sm text-slate-500">Semester-wise subjects and course information.</p>
        </div>
        <select className="gpw-input w-44" value={semester} onChange={(e) => setSemester(Number(e.target.value))}>
          {[1, 2, 3, 4, 5, 6].map((s) => <option key={s} value={s}>Semester {s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading courses...</div>
      ) : subjects.length === 0 ? (
        <div className="gpw-card p-10 text-center text-slate-500">No subjects found for Semester {semester}.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {subjects.map((s) => (
            <div key={s._id} className="gpw-card p-6 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="text-xs font-bold text-brand-700 mb-1">{s.code} • {s.credits} Credits</div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">{s.name}</h3>
              <p className="text-xs text-slate-500 mt-2 line-clamp-2 flex-1">{s.description}</p>
              <Link to="/student/materials" className="gpw-btn-primary w-full mt-5">
                View Notes
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
