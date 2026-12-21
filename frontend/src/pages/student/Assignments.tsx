import { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardList, Upload } from 'lucide-react';
import { api, formatDate } from '../../lib/api';
import { Assignment } from '../../types';

export default function Assignments() {
  const [tab, setTab] = useState<'active' | 'submitted'>('active');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [msg, setMsg] = useState('');

  const load = () => {
    api.get('/assignments').then((r) => setAssignments(r.data.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const handleFileUpload = async (assignmentId: string, file?: File | null) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      await api.post(`/assignments/${assignmentId}/submit`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMsg('Assignment submitted successfully!');
      load();
    } catch (err: unknown) {
      setMsg((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Submission failed.');
    }
  };

  const list = assignments.filter((a) => (tab === 'submitted' ? Boolean(a.submission) : !a.submission));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">Assignments</h1>
        <div className="flex gap-2 bg-white dark:bg-slate-900 p-1 rounded-xl border border-purple-100 dark:border-slate-800">
          <button onClick={() => setTab('active')} className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${tab === 'active' ? 'bg-brand-700 text-white' : 'text-slate-600'}`}>
            Active Assignments
          </button>
          <button onClick={() => setTab('submitted')} className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${tab === 'submitted' ? 'bg-brand-700 text-white' : 'text-slate-600'}`}>
            Submitted
          </button>
        </div>
      </div>

      {msg && <div className="p-3 rounded-xl bg-brand-50 text-brand-800 text-xs font-medium">{msg}</div>}

      <div className="gpw-card divide-y divide-slate-100 dark:divide-slate-800">
        {list.length === 0 ? (
          <div className="p-10 text-center text-slate-500">No {tab} assignments found.</div>
        ) : (
          list.map((a) => (
            <div key={a._id} className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-purple-50 text-brand-700 flex items-center justify-center shrink-0">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm">{a.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{a.subject?.name} • Due: {formatDate(a.dueDate)} • Max Marks: {a.maxMarks}</div>
                  {a.submission && (
                    <div className="text-xs text-emerald-700 font-medium mt-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Status: {a.submission.status}
                      {a.submission.marks !== undefined && ` • Marks: ${a.submission.marks}/${a.maxMarks}`}
                    </div>
                  )}
                </div>
              </div>
              {!a.submission && (
                <label className="gpw-btn-primary cursor-pointer">
                  <Upload className="w-4 h-4" /> Submit
                  <input type="file" className="hidden" onChange={(e) => handleFileUpload(a._id, e.target.files?.[0])} />
                </label>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
