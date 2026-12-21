import { useEffect, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { api, formatDate } from '../../lib/api';

interface Notif {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export default function Notifications() {
  const [items, setItems] = useState<Notif[]>([]);

  const load = () => {
    api.get('/notifications').then((r) => setItems(r.data.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id: string) => {
    await api.put(`/notifications/${id}/read`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Notifications</h1>
      <div className="gpw-card divide-y divide-slate-100 dark:divide-slate-800">
        {items.length === 0 ? (
          <div className="p-10 text-center text-slate-500">No notifications yet.</div>
        ) : (
          items.map((n) => (
            <div key={n._id} className={`p-5 flex items-start justify-between gap-4 ${!n.isRead ? 'bg-brand-50/40 dark:bg-brand-950/20' : ''}`}>
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-sm">{n.title}</div>
                  <p className="text-xs text-slate-500 mt-1">{n.message}</p>
                  <div className="text-[11px] text-slate-400 mt-1">{formatDate(n.createdAt)}</div>
                </div>
              </div>
              {!n.isRead && (
                <button onClick={() => markRead(n._id)} className="text-xs font-semibold text-brand-700 flex items-center gap-1 shrink-0 hover:underline">
                  <Check className="w-3.5 h-3.5" /> Mark read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
