import { FormEvent, useEffect, useState } from 'react';
import { Check, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { Department } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface StudentRow {
  _id: string;
  enrollmentNo: string;
  semester: number;
  status: string;
  department?: { code: string; name: string };
  user?: { name: string; email: string };
}

export default function ManageStudents() {
  const { user } = useAuth();
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', enrollmentNo: '', department: '', semester: 1 });

  const load = () => {
    api.get(`/students?search=${encodeURIComponent(search)}`).then((r) => setStudents(r.data.data)).catch(() => {});
  };

  useEffect(() => {
    load();
    api.get('/public/departments').then((r) => {
      setDepartments(r.data.data);
      if (r.data.data.length > 0) setForm((f) => ({ ...f, department: r.data.data[0]._id }));
    }).catch(() => {});
  }, [search]);

  const addStudent = async (e: FormEvent) => {
    e.preventDefault();
    await api.post('/students', form);
    setShowAdd(false);
    setForm({ name: '', email: '', enrollmentNo: '', department: departments[0]?._id || '', semester: 1 });
    load();
  };

  const approve = async (id: string) => {
    await api.put(`/students/${id}`, { status: 'active' });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this student record?')) return;
    await api.delete(`/students/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold">Manage Students</h1>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input className="gpw-input pl-9 w-56" placeholder="Search name/enrollment..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <button onClick={() => setShowAdd((s) => !s)} className="gpw-btn-primary">
            <Plus className="w-4 h-4" /> Add Student
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={addStudent} className="gpw-card p-5 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input className="gpw-input" placeholder="Full Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="gpw-input" type="email" placeholder="Email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="gpw-input" placeholder="Enrollment No" required value={form.enrollmentNo} onChange={(e) => setForm({ ...form, enrollmentNo: e.target.value })} />
          {user?.role === 'super_admin' && (
            <select className="gpw-input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
              {departments.map((d) => <option key={d._id} value={d._id}>{d.code}</option>)}
            </select>
          )}
          <div className="flex gap-2">
            <select className="gpw-input w-24" value={form.semester} onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}>
              {[1, 2, 3, 4, 5, 6].map((s) => <option key={s} value={s}>Sem {s}</option>)}
            </select>
            <button type="submit" className="gpw-btn-primary">Save</button>
          </div>
        </form>
      )}

      <div className="gpw-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-brand-50 dark:bg-slate-800 text-xs uppercase text-brand-900 dark:text-purple-200">
            <tr>
              <th className="px-4 py-3">Enrollment</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Dept</th>
              <th className="px-4 py-3">Sem</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {students.map((s) => (
              <tr key={s._id}>
                <td className="px-4 py-3 font-semibold">{s.enrollmentNo}</td>
                <td className="px-4 py-3">{s.user?.name}</td>
                <td className="px-4 py-3 text-slate-500">{s.user?.email}</td>
                <td className="px-4 py-3">{s.department?.code}</td>
                <td className="px-4 py-3">{s.semester}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${s.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                    {s.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  {s.status !== 'active' && (
                    <button onClick={() => approve(s._id)} className="p-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100" title="Approve">
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => remove(s._id)} className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100" title="Delete">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
