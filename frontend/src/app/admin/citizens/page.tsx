'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, UserCheck, UserX, MapPin, Phone, Plus, Pencil, Trash2, X, Save, Loader2, Shield, User, HardHat } from 'lucide-react';
import { api } from '@/lib/axios-instance';
import { User as UserType } from '@/types/user.types';
import { formatDate } from '@/lib/formatters';
import { useDebounce } from '@/hooks/useDebounce';
import { BARANGAYS } from '@/lib/constants';
import toast from 'react-hot-toast';

type Role = 'user' | 'admin' | 'staff';

const ROLE_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  user:  { bg: '#D1FAE5', text: '#065F46', label: 'Citizen' },
  admin: { bg: '#DBEAFE', text: '#1E40AF', label: 'Admin' },
  staff: { bg: '#FEF3C7', text: '#92400E', label: 'Staff' },
};

const ROLE_ICON: Record<string, React.ReactNode> = {
  admin: <Shield size={10} />,
  staff: <HardHat size={10} />,
  user:  <User size={10} />,
};

const EMPTY_FORM = {
  full_name: '', email: '', password: '', role: 'user' as Role,
  phone_number: '', address: '', barangay: '',
};

type CreateForm = typeof EMPTY_FORM;

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <h3 className="font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

function RoleSelector({ value, onChange }: { value: Role; onChange: (r: Role) => void }) {
  const roles: { value: Role; label: string; icon: React.ReactNode }[] = [
    { value: 'user',  label: 'Citizen', icon: <User size={15} /> },
    { value: 'staff', label: 'Staff',   icon: <HardHat size={15} /> },
    { value: 'admin', label: 'Admin',   icon: <Shield size={15} /> },
  ];
  return (
    <div className="grid grid-cols-3 gap-3">
      {roles.map((r) => (
        <button key={r.value} type="button" onClick={() => onChange(r.value)}
          className="flex items-center gap-2 px-3 py-3 rounded-xl border-2 text-sm font-semibold transition-all"
          style={{
            borderColor: value === r.value ? '#2563EB' : '#E5E7EB',
            backgroundColor: value === r.value ? '#EFF6FF' : 'transparent',
            color: value === r.value ? '#1E40AF' : '#6B7280',
          }}>
          {r.icon} {r.label}
        </button>
      ))}
    </div>
  );
}

export default function CitizensPage() {
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | Role>('all');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const debouncedSearch = useDebounce(search, 400);

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState<CreateForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [editUser, setEditUser] = useState<UserType | null>(null);
  const [editForm, setEditForm] = useState({ full_name: '', phone_number: '', address: '', barangay: '', role: 'user' as Role });

  const [deleteUser, setDeleteUser] = useState<UserType | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/citizens', {
        params: { search: debouncedSearch, per_page: 20, page, role: roleFilter === 'all' ? undefined : roleFilter },
      });
      setUsers(data.data || []);
      setTotal(data.total || 0);
      setLastPage(data.last_page || 1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [debouncedSearch, page, roleFilter]);

  const handleCreate = async () => {
    if (!createForm.full_name.trim() || !createForm.email.trim() || !createForm.password.trim()) {
      toast.error('Name, email and password are required'); return;
    }
    setSaving(true);
    try {
      const { data } = await api.post('/admin/citizens', createForm);
      setUsers((prev) => [data.data, ...prev]);
      setTotal((t) => t + 1);
      setShowCreate(false);
      setCreateForm(EMPTY_FORM);
      toast.success(`${ROLE_COLORS[createForm.role]?.label ?? 'User'} created successfully`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to create user');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async () => {
    setSaving(true);
    try {
      const { data } = await api.put(`/admin/citizens/${editUser!.id}`, editForm);
      setUsers((prev) => prev.map((u) => u.id === editUser!.id ? data.data : u));
      setEditUser(null);
      toast.success('User updated');
    } catch {
      toast.error('Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/admin/citizens/${deleteUser!.id}`);
      setUsers((prev) => prev.filter((u) => u.id !== deleteUser!.id));
      setTotal((t) => t - 1);
      setDeleteUser(null);
      toast.success('User removed');
    } catch {
      toast.error('Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  const toggleActive = async (user: UserType) => {
    try {
      const { data } = await api.put(`/admin/citizens/${user.id}`, { is_active: !user.is_active });
      setUsers((prev) => prev.map((u) => u.id === user.id ? data.data : u));
      toast.success(`User ${!user.is_active ? 'activated' : 'deactivated'}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const openEdit = (u: UserType) => {
    setEditUser(u);
    setEditForm({ full_name: u.full_name, phone_number: u.phone_number || '', address: u.address || '', barangay: u.barangay || '', role: (u.role as Role) });
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (deleteUser)  { setDeleteUser(null); return; }
        if (editUser)    { setEditUser(null); return; }
        if (showCreate)  { setShowCreate(false); return; }
      }
      if (e.key === 'Enter' && !saving && !deleting) {
        if (deleteUser)  { handleDelete(); return; }
        if (editUser)    { handleEdit(); return; }
        if (showCreate)  { handleCreate(); return; }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showCreate, editUser, deleteUser, saving, deleting, createForm, editForm]);

  const inputCls = 'w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';
  const labelCls = 'block text-xs font-semibold text-slate-600 mb-1.5';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Users</h1>
          <p className="text-slate-500 text-sm mt-1">{total} total users</p>
        </div>
        <button onClick={() => { setShowCreate(true); setCreateForm(EMPTY_FORM); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors text-sm">
          <Plus size={16} /> Add User
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, email, barangay..."
            className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
        </div>
        <div className="flex gap-2">
          {(['all', 'user', 'staff', 'admin'] as const).map((r) => (
            <button key={r} onClick={() => { setRoleFilter(r); setPage(1); }}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all"
              style={{
                borderColor: roleFilter === r ? '#2563EB' : '#E5E7EB',
                backgroundColor: roleFilter === r ? '#EFF6FF' : 'transparent',
                color: roleFilter === r ? '#1E40AF' : '#6B7280',
              }}>
              {r === 'all' ? 'All' : r === 'user' ? 'Citizens' : r === 'staff' ? 'Staff' : 'Admins'}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">User</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">Role</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">Contact</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">Barangay</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">Location</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">Joined</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-6 py-4"><div className="h-4 bg-slate-100 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <User size={36} className="text-slate-200 mx-auto mb-2" />
                    <p className="text-slate-400 text-sm">No users found</p>
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const roleColor = ROLE_COLORS[u.role] || ROLE_COLORS.user;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                            style={{ backgroundColor: roleColor.bg, color: roleColor.text }}>
                            {u.full_name[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{u.full_name}</p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold"
                          style={{ backgroundColor: roleColor.bg, color: roleColor.text }}>
                          {ROLE_ICON[u.role] ?? ROLE_ICON.user}
                          {roleColor.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-sm text-slate-600">
                          <Phone size={13} className="text-slate-400" />
                          {u.phone_number || '—'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">{u.barangay || '—'}</td>
                      <td className="px-6 py-4">
                        {u.latitude ? (
                          <div className="flex items-center gap-1.5 text-xs text-green-600">
                            <MapPin size={13} /> Sharing
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Not sharing</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <button onClick={() => toggleActive(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-opacity hover:opacity-80"
                          style={{
                            backgroundColor: u.is_active ? '#D1FAE5' : '#F1F5F9',
                            color: u.is_active ? '#065F46' : '#6B7280',
                          }}>
                          {u.is_active ? <UserCheck size={11} /> : <UserX size={11} />}
                          {u.is_active ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">{formatDate(u.created_at)}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEdit(u)}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                            <Pencil size={14} />
                          </button>
                          <button onClick={() => setDeleteUser(u)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {lastPage > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
            <p className="text-xs text-slate-500">Page {page} of {lastPage}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 transition-colors">Previous</button>
              <button onClick={() => setPage((p) => Math.min(lastPage, p + 1))} disabled={page === lastPage}
                className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 transition-colors">Next</button>
            </div>
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {/* Create Modal */}
        {showCreate && (
          <Modal title="Add New User" onClose={() => setShowCreate(false)}>
            <div className="p-6 space-y-4">
              <div>
                <label className={labelCls}>Role</label>
                <RoleSelector value={createForm.role} onChange={(r) => setCreateForm({ ...createForm, role: r })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className={labelCls}>Full Name *</label>
                  <input className={inputCls} placeholder="Juan dela Cruz" value={createForm.full_name}
                    onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })} />
                </div>
                <div className="col-span-2">
                  <label className={labelCls}>Email *</label>
                  <input type="email" className={inputCls} placeholder="email@example.com" value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} />
                </div>
                <div className="col-span-2">
                  <label className={labelCls}>Password *</label>
                  <input type="password" className={inputCls} placeholder="Min. 8 characters" value={createForm.password}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Phone Number</label>
                  <input type="tel" className={inputCls} placeholder="09XXXXXXXXX" value={createForm.phone_number}
                    onChange={(e) => setCreateForm({ ...createForm, phone_number: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Barangay</label>
                  <select className={inputCls} value={createForm.barangay}
                    onChange={(e) => setCreateForm({ ...createForm, barangay: e.target.value })}>
                    <option value="">Select Barangay</option>
                    {BARANGAYS.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className={labelCls}>Address</label>
                  <input className={inputCls} placeholder="House No., Street" value={createForm.address}
                    onChange={(e) => setCreateForm({ ...createForm, address: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={handleCreate} disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm">
                {saving ? <><Loader2 size={15} className="animate-spin" /> Creating...</> : <><Save size={15} /> Create User</>}
              </button>
              <button onClick={() => setShowCreate(false)}
                className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-colors text-sm">
                Cancel
              </button>
            </div>
          </Modal>
        )}

        {/* Edit Modal */}
        {editUser && (
          <Modal title={`Edit — ${editUser.full_name}`} onClose={() => setEditUser(null)}>
            <div className="p-6 space-y-4">
              <div>
                <label className={labelCls}>Role</label>
                <RoleSelector value={editForm.role} onChange={(r) => setEditForm({ ...editForm, role: r })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className={labelCls}>Full Name</label>
                  <input className={inputCls} value={editForm.full_name}
                    onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Phone Number</label>
                  <input type="tel" className={inputCls} value={editForm.phone_number}
                    onChange={(e) => setEditForm({ ...editForm, phone_number: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Barangay</label>
                  <select className={inputCls} value={editForm.barangay}
                    onChange={(e) => setEditForm({ ...editForm, barangay: e.target.value })}>
                    <option value="">Select Barangay</option>
                    {BARANGAYS.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className={labelCls}>Address</label>
                  <input className={inputCls} value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={handleEdit} disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm">
                {saving ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : <><Save size={15} /> Save Changes</>}
              </button>
              <button onClick={() => setEditUser(null)}
                className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-colors text-sm">
                Cancel
              </button>
            </div>
          </Modal>
        )}

        {/* Delete Modal */}
        {deleteUser && (
          <Modal title="Delete User" onClose={() => setDeleteUser(null)}>
            <div className="p-6">
              <p className="text-slate-600 text-sm">
                Are you sure you want to delete <strong className="text-slate-900">{deleteUser.full_name}</strong>?
                This will permanently remove their account and all associated data.
              </p>
              <div className="flex gap-3 mt-6">
                <button onClick={handleDelete} disabled={deleting}
                  className="flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors text-sm">
                  {deleting ? <><Loader2 size={15} className="animate-spin" /> Deleting...</> : <><Trash2 size={15} /> Delete</>}
                </button>
                <button onClick={() => setDeleteUser(null)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-colors text-sm">
                  Cancel
                </button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
