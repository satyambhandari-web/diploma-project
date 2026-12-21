import { FormEvent, useEffect, useState } from 'react';
import { Bell, Trash2 } from 'lucide-react';
import { api, formatDate } from '../../lib/api';
import { Notice } from '../../types';

export default function ManageNotices() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [form, setForm] = useState({ title: '', content: '', category: 'general', isPublic: true });

  const load = () => {
    api.get('/notices').then((r) => setNotices(r.data.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const publish = async (e: FormEvent) => {
    e.preventDefault();
    await api.post('/notices', form);
    setForm({ title: '', content: '', category: 'general', isPublic: true });
    load();
  };

  const remove = async (id: string) => {
    await api.delete(`/notices/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Publish &amp; Manage Notices</h1>

      <form onSubmit={publish} className="gpw-card p-6 space-y-3">
        <div className="grid sm:grid-cols-3 gap-3">
          <input className="gpw-input sm:col-span-2" placeholder="Notice Title *" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <select className="gpw-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="general">General</option>
            <option value="exam">Exam</option>
            <option value="academic">Academic</option>
            <option value="event">Event</option>
            <option value="department">Department</option>
          </select>
        </div>
        <textarea className="gpw-input min-h-[80px]" placeholder="Notice content *" required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
        <button type="submit" className="gpw-btn-primary">
          <Bell className="w-4 h-4" /> Publish Notice
        </button>
      </form>

      <div className="gpw-card divide-y divide-slate-100 dark:divide-slate-800">
        {notices.map((n) => (
          <div key={n._id} className="p-4 flex items-start justify-between gap-4">
            <div>
              <div className="font-semibold text-sm">{n.title}</div>
              <p className="text-xs text-slate-500 mt-1">{n.content}</p>
              <div className="text-[11px] text-slate-400 mt-1">{n.category.toUpperCase()} • {formatDate(n.createdAt)}</div>
            </div>
            <button onClick={() => remove(n._id)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
