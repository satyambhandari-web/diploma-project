import { useState, FormEvent } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { api } from '../../lib/api';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await api.post('/enquiries', form);
      setStatus({ type: 'ok', text: res.data.message });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Submission failed.';
      setStatus({ type: 'err', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid lg:grid-cols-2 gap-8">
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Contact Us</h1>
        <p className="text-slate-600 dark:text-slate-300">Have questions about admissions, departments, or exams? Send us an enquiry.</p>
        <div className="gpw-card p-6 space-y-4 text-sm">
          <div className="flex items-start gap-3"><MapPin className="w-5 h-5 text-brand-700 shrink-0" /><span>Risod Road, Washim – 444505, Maharashtra, India</span></div>
          <div className="flex items-center gap-3"><Mail className="w-5 h-5 text-brand-700 shrink-0" /><span>office@gpwashim.ac.in</span></div>
          <div className="flex items-center gap-3"><Phone className="w-5 h-5 text-brand-700 shrink-0" /><span>+91 (07252) 232250</span></div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="gpw-card p-6 space-y-4">
        <h2 className="text-xl font-bold">Send an Enquiry</h2>
        {status && (
          <div className={`p-3 rounded-xl text-sm ${status.type === 'ok' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {status.text}
          </div>
        )}
        <input className="gpw-input" placeholder="Full Name *" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <div className="grid sm:grid-cols-2 gap-4">
          <input className="gpw-input" type="email" placeholder="Email *" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="gpw-input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <input className="gpw-input" placeholder="Subject *" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        <textarea className="gpw-input min-h-[110px]" placeholder="Your message *" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
        <button type="submit" disabled={submitting} className="gpw-btn-primary w-full">
          <Send className="w-4 h-4" /> {submitting ? 'Submitting...' : 'Submit Enquiry'}
        </button>
      </form>
    </div>
  );
}
