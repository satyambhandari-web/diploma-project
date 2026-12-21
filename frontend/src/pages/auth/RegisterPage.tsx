import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { api } from '../../lib/api';
import { Department } from '../../types';

export default function RegisterPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    enrollmentNo: '',
    departmentId: '',
    semester: 1,
  });
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/public/departments').then((r) => {
      setDepartments(r.data.data);
      if (r.data.data.length > 0) setForm((f) => ({ ...f, departmentId: r.data.data[0]._id }));
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res = await api.post('/auth/register', form);
      setMsg({ type: 'ok', text: res.data.message });
    } catch (err: unknown) {
      setMsg({ type: 'err', text: (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F4FB] dark:bg-slate-950 flex flex-col">
      <header className="h-16 bg-brand-800 text-white px-6 flex items-center">
        <Link to="/" className="flex items-center gap-2.5">
          <GraduationCap className="w-6 h-6" />
          <span className="font-bold">Government Polytechnic Washim</span>
        </Link>
      </header>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <form onSubmit={handleSubmit} className="w-full max-w-xl gpw-card p-8 space-y-4">
          <h1 className="text-2xl font-extrabold">Student Registration</h1>
          <p className="text-xs text-slate-500">Your account will be activated after Department Admin or Super Admin approval.</p>

          {msg && (
            <div className={`p-3 rounded-xl text-xs font-medium ${msg.type === 'ok' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {msg.text}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <input className="gpw-input" placeholder="Full Name *" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="gpw-input" placeholder="Enrollment No. *" required value={form.enrollmentNo} onChange={(e) => setForm({ ...form, enrollmentNo: e.target.value })} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <input className="gpw-input" type="email" placeholder="Email *" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="gpw-input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <select className="gpw-input" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
              {departments.map((d) => <option key={d._id} value={d._id}>{d.name} ({d.code})</option>)}
            </select>
            <select className="gpw-input" value={form.semester} onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}>
              {[1, 2, 3, 4, 5, 6].map((s) => <option key={s} value={s}>Semester {s}</option>)}
            </select>
          </div>
          <input className="gpw-input" type="password" placeholder="Create Password (min 6 chars) *" minLength={6} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />

          <button type="submit" disabled={loading} className="gpw-btn-primary w-full py-3">
            {loading ? 'Submitting...' : 'Submit Registration'}
          </button>

          <p className="text-center text-xs text-slate-500">
            Already registered? <Link to="/login" className="text-brand-700 font-semibold hover:underline">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
