import { useEffect, useState } from 'react';
import { api, formatDate } from '../../lib/api';

interface SimpleAdminListProps {
  title: string;
  endpoint: string;
  columns: { key: string; label: string; render?: (row: Record<string, unknown>) => string }[];
}

export function SimpleAdminList({ title, endpoint, columns }: SimpleAdminListProps) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(endpoint).then((r) => setRows(r.data.data || [])).finally(() => setLoading(false));
  }, [endpoint]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">{title}</h1>
      <div className="gpw-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-brand-50 dark:bg-slate-800 text-xs uppercase text-brand-900 dark:text-purple-200">
            <tr>{columns.map((c) => <th key={c.key} className="px-4 py-3">{c.label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr><td colSpan={columns.length} className="p-8 text-center text-slate-500">Loading...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={columns.length} className="p-8 text-center text-slate-500">No records found.</td></tr>
            ) : (
              rows.map((r, i) => (
                <tr key={String(r._id || i)}>
                  {columns.map((c) => (
                    <td key={c.key} className="px-4 py-3">
                      {c.render ? c.render(r) : String(r[c.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const formatRowDate = (v: unknown) => formatDate(v ? String(v) : undefined);
