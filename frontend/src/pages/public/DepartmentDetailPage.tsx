import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, BookOpen, FlaskConical } from 'lucide-react';
import { api } from '../../lib/api';

interface DeptDetail {
  code: string;
  name: string;
  description: string;
  vision: string;
  mission: string[];
  hodName?: string;
  intake: number;
  laboratories: { name: string; description: string }[];
  achievements: string[];
  subjects: { _id: string; code: string; name: string; semester: number; credits: number }[];
  faculty: { _id: string; designation: string; qualification: string; user?: { name: string; email: string } }[];
}

export default function DepartmentDetailPage() {
  const { code } = useParams();
  const [dept, setDept] = useState<DeptDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/public/departments/${code}`).then((r) => setDept(r.data.data)).catch(() => setDept(null)).finally(() => setLoading(false));
  }, [code]);

  if (loading) return <div className="max-w-7xl mx-auto p-12 text-center text-slate-500">Loading department...</div>;
  if (!dept) return <div className="max-w-7xl mx-auto p-12 text-center">Department not found.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link to="/departments" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline">
        <ArrowLeft className="w-4 h-4" /> Back to Departments
      </Link>

      <div className="gpw-card p-8 bg-gradient-to-r from-brand-800 to-brand-700 text-white border-0">
        <span className="px-3 py-1 rounded-lg bg-white/15 text-xs font-bold">{dept.code} Department</span>
        <h1 className="text-3xl font-extrabold mt-3">{dept.name}</h1>
        <p className="mt-2 text-purple-100 max-w-3xl text-sm leading-relaxed">{dept.description}</p>
        <div className="mt-4 flex flex-wrap gap-6 text-xs text-purple-200">
          {dept.hodName && <span>HOD: <strong className="text-white">{dept.hodName}</strong></span>}
          <span>Intake: <strong className="text-white">{dept.intake} Seats</strong></span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="gpw-card p-6">
          <h2 className="font-bold text-lg mb-2">Vision</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">{dept.vision || 'Excellence in technical education.'}</p>
        </div>
        <div className="gpw-card p-6">
          <h2 className="font-bold text-lg mb-2">Mission</h2>
          <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-300">
            {dept.mission.map((m) => <li key={m}>{m}</li>)}
          </ul>
        </div>
      </div>

      {dept.laboratories.length > 0 && (
        <div className="gpw-card p-6">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2"><FlaskConical className="w-5 h-5 text-brand-700" /> Laboratories</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {dept.laboratories.map((lab) => (
              <div key={lab.name} className="p-4 rounded-xl bg-brand-50/60 dark:bg-slate-800">
                <div className="font-semibold text-sm">{lab.name}</div>
                <p className="text-xs text-slate-500 mt-1">{lab.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {dept.subjects.length > 0 && (
        <div className="gpw-card p-6">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2"><BookOpen className="w-5 h-5 text-brand-700" /> Key Subjects</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {dept.subjects.map((s) => (
              <div key={s._id} className="p-3 rounded-xl border border-purple-100 dark:border-slate-800">
                <div className="text-xs font-bold text-brand-700">{s.code} • Sem {s.semester}</div>
                <div className="text-sm font-semibold mt-0.5">{s.name}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {dept.achievements.length > 0 && (
        <div className="gpw-card p-6">
          <h2 className="font-bold text-lg mb-3 flex items-center gap-2"><Award className="w-5 h-5 text-brand-700" /> Achievements</h2>
          <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
            {dept.achievements.map((a) => <li key={a}>• {a}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
