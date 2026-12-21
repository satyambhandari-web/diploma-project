import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users } from 'lucide-react';
import { api } from '../../lib/api';
import { Department } from '../../types';

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/public/departments').then((r) => setDepartments(r.data.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Engineering Departments</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">
        Explore all six diploma engineering departments, faculty, laboratories, and academic resources.
      </p>

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading departments...</div>
      ) : (
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((d) => (
            <div key={d._id} className="gpw-card p-6 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <span className="px-3 py-1 rounded-lg bg-brand-700 text-white text-xs font-bold">{d.code}</span>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Intake {d.intake}
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{d.name}</h2>
              <p className="text-sm text-slate-500 mt-2 flex-1">{d.shortDescription}</p>
              {d.hodName && <p className="text-xs text-slate-400 mt-3">HOD: {d.hodName}</p>}
              <Link to={`/departments/${d.code}`} className="gpw-btn-secondary mt-4 w-full">
                View Department <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
