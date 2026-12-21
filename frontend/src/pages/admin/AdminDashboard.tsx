import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Building2, ClipboardList, FileText, GraduationCap, Upload, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

interface Analytics {
  counts: {
    totalStudents: number;
    totalFaculty: number;
    totalDepartments: number;
    totalSubjects: number;
    totalAssignments: number;
    totalMaterials: number;
    totalNotices: number;
    upcomingExams: number;
  };
  deptDistribution: { code: string; students: number; faculty: number }[];
  semesterDistribution: { semester: string; students: number }[];
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => {
    api.get('/analytics/dashboard').then((r) => setData(r.data.data)).catch(() => {});
  }, []);

  const c = data?.counts;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          {user?.role === 'super_admin' ? 'Super Admin Dashboard' : `${user?.department?.code || ''} Department Admin Dashboard`}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {user?.role === 'super_admin'
            ? 'Centralized institutional management across all six departments.'
            : `Strict department-scoped portal for ${user?.department?.name || 'your department'}.`}
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Students', value: c?.totalStudents ?? 0, icon: Users, color: 'bg-purple-100 text-brand-700' },
          { label: 'Materials', value: c?.totalMaterials ?? 0, icon: FileText, color: 'bg-amber-100 text-amber-700' },
          { label: 'Assignments', value: c?.totalAssignments ?? 0, icon: ClipboardList, color: 'bg-emerald-100 text-emerald-700' },
          { label: 'Notices', value: c?.totalNotices ?? 0, icon: Bell, color: 'bg-red-100 text-red-700' },
        ].map((s) => (
          <div key={s.label} className="gpw-card p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl ${s.color} flex items-center justify-center shrink-0`}>
              <s.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">{s.label}</div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="gpw-card p-6">
        <h2 className="font-bold text-lg mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Upload Notes', to: '/admin/materials', icon: Upload },
            { label: 'Manage Students', to: '/admin/students', icon: Users },
            { label: 'Publish Notice', to: '/admin/notices', icon: Bell },
            { label: 'Manage Faculty', to: '/admin/faculty', icon: GraduationCap },
          ].map((a) => (
            <Link key={a.to} to={a.to} className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-brand-50/70 hover:bg-brand-100 dark:bg-slate-800 text-brand-900 dark:text-purple-100 text-sm font-semibold transition-colors">
              <a.icon className="w-5 h-5 text-brand-700" />
              {a.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="gpw-card p-6">
          <h3 className="font-bold text-base mb-4 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-brand-700" /> Department Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.deptDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="code" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="students" fill="#6437d1" radius={[6, 6, 0, 0]} name="Students" />
                <Bar dataKey="faculty" fill="#bca4f6" radius={[6, 6, 0, 0]} name="Faculty" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="gpw-card p-6">
          <h3 className="font-bold text-base mb-4">Semester-wise Students</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.semesterDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="semester" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="students" fill="#5029a8" radius={[6, 6, 0, 0]} name="Students" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
