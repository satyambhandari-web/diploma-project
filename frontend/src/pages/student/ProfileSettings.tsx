import { FormEvent, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

export default function ProfileSettings() {
  const { user, refreshUser } = useAuth();
  const [tab, setTab] = useState<'profile' | 'password'>('profile');
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    await api.put('/auth/profile', { name, phone });
    await refreshUser();
    setMsg('Profile updated successfully.');
  };

  const updatePassword = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setMsg('Password changed successfully.');
    } catch (err: unknown) {
      setMsg((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to update password.');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-extrabold">Settings and Profile</h1>
      <div className="flex gap-2">
        <button onClick={() => setTab('profile')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'profile' ? 'bg-brand-700 text-white' : 'bg-white dark:bg-slate-900'}`}>Profile</button>
        <button onClick={() => setTab('password')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'password' ? 'bg-brand-700 text-white' : 'bg-white dark:bg-slate-900'}`}>Change Password</button>
      </div>
      {msg && <div className="p-3 rounded-xl bg-brand-50 text-brand-800 text-xs font-medium">{msg}</div>}

      {tab === 'profile' ? (
        <form onSubmit={saveProfile} className="gpw-card p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-500">Full Name</label>
              <input className="gpw-input mt-1" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">Email</label>
              <input className="gpw-input mt-1 bg-slate-50" value={user?.email || ''} disabled />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">Phone</label>
              <input className="gpw-input mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">Branch / Semester</label>
              <input className="gpw-input mt-1 bg-slate-50" value={`${user?.studentProfile?.department?.name || user?.department?.name || '—'} ${user?.studentProfile?.semester ? `(Sem ${user.studentProfile.semester})` : ''}`} disabled />
            </div>
          </div>
          <button type="submit" className="gpw-btn-primary">Update Profile</button>
        </form>
      ) : (
        <form onSubmit={updatePassword} className="gpw-card p-6 space-y-4 max-w-md">
          <input className="gpw-input" type="password" placeholder="Current Password" required value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
          <input className="gpw-input" type="password" placeholder="New Password (min 6 chars)" required minLength={6} value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
          <button type="submit" className="gpw-btn-primary">Change Password</button>
        </form>
      )}
    </div>
  );
}
