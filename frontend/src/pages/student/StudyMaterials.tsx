import { useEffect, useState } from 'react';
import { Download, FileText, Search } from 'lucide-react';
import { api, formatFileSize } from '../../lib/api';
import { Department, StudyMaterial } from '../../types';

export default function StudyMaterials() {
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/public/departments').then((r) => setDepartments(r.data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (department) params.set('department', department);
    api.get(`/materials?${params.toString()}`).then((r) => setMaterials(r.data.data)).finally(() => setLoading(false));
  }, [search, department]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold">Study Materials</h1>
        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input className="gpw-input pl-9 w-56" placeholder="Search notes..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="gpw-input w-44" value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="">All Branches</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.code} — {d.name}</option>)}
          </select>
        </div>
      </div>

      <div className="gpw-card divide-y divide-slate-100 dark:divide-slate-800">
        {loading ? (
          <div className="p-10 text-center text-slate-500">Loading study materials...</div>
        ) : materials.length === 0 ? (
          <div className="p-10 text-center text-slate-500">No study materials found.</div>
        ) : (
          materials.map((m) => (
            <div key={m._id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">{m.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {m.department?.code} • Sem {m.semester} • {m.category.replace('_', ' ')} • {formatFileSize(m.fileSize)}
                  </div>
                </div>
              </div>
              <a href={m.fileUrl} target="_blank" rel="noreferrer" className="gpw-btn-primary shrink-0">
                <Download className="w-4 h-4" /> Download
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
