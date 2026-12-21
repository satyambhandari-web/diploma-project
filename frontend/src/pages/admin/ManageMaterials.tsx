import { FormEvent, useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { api, formatFileSize } from '../../lib/api';
import { Department, StudyMaterial } from '../../types';
import { useAuth } from '../../context/AuthContext';

export default function ManageMaterials() {
  const { user } = useAuth();
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [form, setForm] = useState({ title: '', category: 'lecture_notes', department: '', semester: 5, description: '' });

  const load = () => {
    api.get('/materials').then((r) => setMaterials(r.data.data)).catch(() => {});
  };

  useEffect(() => {
    load();
    api.get('/public/departments').then((r) => {
      setDepartments(r.data.data);
      if (r.data.data.length > 0) setForm((f) => ({ ...f, department: r.data.data[0]._id }));
    }).catch(() => {});
  }, []);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('category', form.category);
    fd.append('department', form.department);
    fd.append('semester', String(form.semester));
    fd.append('description', form.description);
    if (file) fd.append('file', file);
    await api.post('/materials', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setForm({ ...form, title: '', description: '' });
    setFile(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this material?')) return;
    await api.delete(`/materials/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Manage Study Materials</h1>

      <form onSubmit={handleUpload} className="gpw-card p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input className="gpw-input lg:col-span-2" placeholder="Material Title *" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <select className="gpw-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="lecture_notes">Lecture Notes</option>
          <option value="practical_manual">Practical Manual</option>
          <option value="question_paper">Question Paper</option>
          <option value="syllabus">Syllabus</option>
        </select>
        <select className="gpw-input" value={form.semester} onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}>
          {[1, 2, 3, 4, 5, 6].map((s) => <option key={s} value={s}>Semester {s}</option>)}
        </select>
        {user?.role === 'super_admin' && (
          <select className="gpw-input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.code} — {d.name}</option>)}
          </select>
        )}
        <input className="gpw-input" type="file" accept=".pdf,.doc,.docx,.png,.jpg" onChange={(e) => setFile(e.target.files?.[0] || null)} required />
        <button type="submit" className="gpw-btn-primary">
          <Upload className="w-4 h-4" /> Upload Material
        </button>
      </form>

      <div className="gpw-card divide-y divide-slate-100 dark:divide-slate-800">
        {materials.map((m) => (
          <div key={m._id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-sm">{m.title}</div>
              <div className="text-xs text-slate-500">{m.department?.code} • Sem {m.semester} • {m.category.replace('_', ' ')} • {formatFileSize(m.fileSize)}</div>
            </div>
            <button onClick={() => remove(m._id)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
