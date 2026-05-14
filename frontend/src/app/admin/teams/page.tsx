'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users2, Phone, Plus, Pencil, Trash2, X, Save, Loader2, UserPlus, UserMinus, Crown, LayoutGrid, List } from 'lucide-react';
import { api } from '@/lib/axios-instance';
import { RescueTeam } from '@/types/rescue.types';
import { User } from '@/types/user.types';
import { useSettingsStore } from '@/store/settingsStore';
import toast from 'react-hot-toast';

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  available: { bg: '#D1FAE5', text: '#065F46' },
  on_duty:   { bg: '#DBEAFE', text: '#1E40AF' },
  offline:   { bg: '#F1F5F9', text: '#475569' },
};

const TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  fire:          { bg: '#FEE2E2', text: '#DC2626' },
  medical:       { bg: '#D1FAE5', text: '#059669' },
  search_rescue: { bg: '#DBEAFE', text: '#2563EB' },
  police:        { bg: '#F1F5F9', text: '#475569' },
};

const TEAM_TYPES = [
  { value: 'fire',          label: 'Fire' },
  { value: 'medical',       label: 'Medical' },
  { value: 'search_rescue', label: 'Search & Rescue' },
  { value: 'police',        label: 'Police' },
];

const EMPTY_FORM = {
  team_name: '',
  team_type: 'search_rescue' as RescueTeam['team_type'],
  contact_person: '',
  contact_number: '',
  member_count: 0,
  status: 'available' as RescueTeam['status'],
};

type FormData = typeof EMPTY_FORM;

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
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

function TeamForm({ form, onChange }: { form: FormData; onChange: (f: FormData) => void }) {
  const field = (label: string, key: keyof FormData, type = 'text', extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1.5">{label}</label>
      <input type={type} value={form[key] as string | number}
        onChange={(e) => onChange({ ...form, [key]: type === 'number' ? Number(e.target.value) : e.target.value })}
        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        {...extra} />
    </div>
  );

  return (
    <div className="p-6 space-y-4">
      {field('Team Name', 'team_name', 'text', { required: true, placeholder: 'e.g. Alpha Team' })}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Team Type</label>
          <select value={form.team_type} onChange={(e) => onChange({ ...form, team_type: e.target.value as RescueTeam['team_type'] })}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            {TEAM_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Status</label>
          <select value={form.status} onChange={(e) => onChange({ ...form, status: e.target.value as RescueTeam['status'] })}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="available">Available</option>
            <option value="on_duty">On Duty</option>
            <option value="offline">Offline</option>
          </select>
        </div>
      </div>
      {field('Contact Person', 'contact_person', 'text', { placeholder: 'Team leader name' })}
      {field('Contact Number', 'contact_number', 'tel', { placeholder: '09XXXXXXXXX' })}
    </div>
  );
}

export default function TeamsPage() {
  const [teams, setTeams] = useState<RescueTeam[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<RescueTeam | null>(null);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState<FormData>(EMPTY_FORM);

  const [editTeam, setEditTeam] = useState<RescueTeam | null>(null);
  const [editForm, setEditForm] = useState<FormData>(EMPTY_FORM);

  const [deleteTeam, setDeleteTeam] = useState<RescueTeam | null>(null);

  const [showAddMember, setShowAddMember] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [memberRole, setMemberRole] = useState<'leader' | 'member'>('member');

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/teams');
      setTeams(data.data || []);
      if (selectedTeam) {
        const updated = (data.data || []).find((t: RescueTeam) => t.id === selectedTeam.id);
        if (updated) setSelectedTeam(updated);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableUsers = async () => {
    try {
      const { data } = await api.get('/admin/teams/available-users');
      setAvailableUsers(data.data || []);
    } catch {
      setAvailableUsers([]);
    }
  };

  useEffect(() => { fetchTeams(); fetchAvailableUsers(); }, []);

  const handleCreate = async () => {
    if (!createForm.team_name.trim()) { toast.error('Team name is required'); return; }
    if (!createForm.contact_person.trim()) { toast.error('Contact person is required'); return; }
    if (!createForm.contact_number.trim()) { toast.error('Contact number is required'); return; }
    setSaving(true);
    try {
      const { data } = await api.post('/admin/teams', createForm);
      setTeams((prev) => [...prev, data.data]);
      setShowCreate(false);
      setCreateForm(EMPTY_FORM);
      toast.success('Team created successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create team');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async () => {
    if (!editForm.team_name.trim()) { toast.error('Team name is required'); return; }
    setSaving(true);
    try {
      const { data } = await api.put(`/admin/teams/${editTeam!.id}`, editForm);
      setTeams((prev) => prev.map((t) => t.id === editTeam!.id ? data.data : t));
      if (selectedTeam?.id === editTeam!.id) setSelectedTeam(data.data);
      setEditTeam(null);
      toast.success('Team updated successfully');
    } catch {
      toast.error('Failed to update team');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await api.delete(`/admin/teams/${deleteTeam!.id}`);
      setTeams((prev) => prev.filter((t) => t.id !== deleteTeam!.id));
      if (selectedTeam?.id === deleteTeam!.id) setSelectedTeam(null);
      setDeleteTeam(null);
      toast.success('Team deleted');
    } catch {
      toast.error('Failed to delete team');
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await api.put(`/admin/teams/${id}`, { status });
      setTeams((prev) => prev.map((t) => t.id === id ? { ...t, status: status as RescueTeam['status'] } : t));
      if (selectedTeam?.id === id) setSelectedTeam({ ...selectedTeam, status: status as RescueTeam['status'] });
      toast.success('Status updated');
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleAddMember = async () => {
    if (!selectedTeam || !selectedUserId) return;
    setSaving(true);
    try {
      await api.post(`/admin/teams/${selectedTeam.id}/members`, { user_id: Number(selectedUserId), role: memberRole });
      await fetchTeams();
      await fetchAvailableUsers();
      setShowAddMember(false);
      setSelectedUserId('');
      setMemberRole('member');
      toast.success('Member added');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add member');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMember = async (userId: number) => {
    if (!selectedTeam || !confirm('Remove this member?')) return;
    try {
      await api.delete(`/admin/teams/${selectedTeam.id}/members/${userId}`);
      await fetchTeams();
      await fetchAvailableUsers();
      toast.success('Member removed');
    } catch {
      toast.error('Failed to remove member');
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showAddMember) { setShowAddMember(false); setSelectedUserId(''); setMemberRole('member'); return; }
        if (deleteTeam)    { setDeleteTeam(null); return; }
        if (editTeam)      { setEditTeam(null); return; }
        if (showCreate)    { setShowCreate(false); return; }
      }
      if (e.key === 'Enter' && !saving) {
        if (showAddMember && selectedUserId) { handleAddMember(); return; }
        if (deleteTeam)                      { handleDelete(); return; }
        if (editTeam)                        { handleEdit(); return; }
        if (showCreate)                      { handleCreate(); return; }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showCreate, editTeam, deleteTeam, showAddMember, selectedUserId, saving, createForm, editForm]);

  const openEdit = (team: RescueTeam) => {
    setEditTeam(team);
    setEditForm({
      team_name: team.team_name,
      team_type: team.team_type,
      contact_person: team.contact_person,
      contact_number: team.contact_number,
      member_count: team.member_count,
      status: team.status,
    });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full">

      {/* Left: Team List */}
      <div className="lg:w-1/2 flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Rescue Teams</h1>
            <p className="text-slate-500 text-sm mt-1">{teams.length} team{teams.length !== 1 ? 's' : ''} registered</p>
          </div>
          <button onClick={() => { setShowCreate(true); setCreateForm(EMPTY_FORM); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors text-sm">
            <Plus size={16} /> Add Team
          </button>
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-fit">
          <button onClick={() => setViewMode('grid')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}>
            <LayoutGrid size={14} /> Grid
          </button>
          <button onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              viewMode === 'list' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}>
            <List size={14} /> List
          </button>
        </div>

        <div className={`flex-1 overflow-y-auto scrollbar-hide ${
            viewMode === 'grid' ? 'grid grid-cols-2 gap-3 content-start' : 'space-y-3'
          }`}>
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-slate-100 rounded-2xl animate-pulse" />
            ))
          ) : teams.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
              <Users2 size={40} className="text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">No rescue teams yet</p>
              <button onClick={() => setShowCreate(true)}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors">
                Add First Team
              </button>
            </div>
          ) : (
            teams.map((team) => {
              const typeColor = TYPE_COLORS[team.team_type] || TYPE_COLORS.search_rescue;
              const statusColor = STATUS_COLORS[team.status] || STATUS_COLORS.offline;
              const isSelected = selectedTeam?.id === team.id;
              return (
                <motion.div key={team.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  onClick={() => setSelectedTeam(team)}
                  className={`bg-white rounded-2xl border shadow-sm cursor-pointer transition-all ${
                    isSelected ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-100 hover:border-blue-200'
                  } ${viewMode === 'list' ? 'p-3' : 'p-4'}`}>

                  {viewMode === 'grid' ? (
                    /* Grid card */
                    <>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: typeColor.bg }}>
                            <Users2 size={22} style={{ color: typeColor.text }} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{team.team_name}</p>
                            <p className="text-xs text-slate-500 capitalize">{team.team_type.replace(/_/g, ' ')}</p>
                          </div>
                        </div>
                        <select value={team.status} onChange={(e) => { e.stopPropagation(); updateStatus(team.id, e.target.value); }}
                          className="px-2.5 py-1 rounded-full text-xs font-semibold border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                          style={{ backgroundColor: statusColor.bg, color: statusColor.text }}>
                          <option value="available">Available</option>
                          <option value="on_duty">On Duty</option>
                          <option value="offline">Offline</option>
                        </select>
                      </div>
                      <div className="space-y-1.5 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <Users2 size={14} className="text-slate-400 flex-shrink-0" />
                          <span className="truncate">{team.contact_person} — <strong>{team.member_count}</strong> members</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone size={14} className="text-slate-400 flex-shrink-0" />
                          <span>{team.contact_number}</span>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => openEdit(team)} className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                          <Pencil size={12} /> Edit
                        </button>
                        <button onClick={() => setDeleteTeam(team)} className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </>
                  ) : (
                    /* List row */
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: typeColor.bg }}>
                        <Users2 size={16} style={{ color: typeColor.text }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-900 truncate">{team.team_name}</p>
                        <p className="text-xs text-slate-500 capitalize">{team.team_type.replace(/_/g, ' ')} · {team.member_count} members</p>
                      </div>
                      <select value={team.status} onChange={(e) => { e.stopPropagation(); updateStatus(team.id, e.target.value); }}
                        className="px-2 py-1 rounded-full text-xs font-semibold border-0 cursor-pointer focus:outline-none flex-shrink-0"
                        style={{ backgroundColor: statusColor.bg, color: statusColor.text }}>
                        <option value="available">Available</option>
                        <option value="on_duty">On Duty</option>
                        <option value="offline">Offline</option>
                      </select>
                      <div className="flex gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => openEdit(team)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => setDeleteTeam(team)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Member Management */}
      <div className="lg:w-1/2 flex flex-col space-y-4">
        {selectedTeam ? (
          <>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900">{selectedTeam.team_name}</h2>
                <p className="text-slate-500 text-sm mt-0.5">{selectedTeam.members?.length || 0} members</p>
              </div>
              <button onClick={() => setShowAddMember(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors text-sm">
                <UserPlus size={16} /> Add Member
              </button>
            </div>

            <div className="flex-1 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wide">Team Members</p>
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
                {!selectedTeam.members || selectedTeam.members.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full py-12 text-center px-4">
                    <Users2 size={36} className="text-slate-200 mb-3" />
                    <p className="text-slate-500 font-medium text-sm">No members yet</p>
                    <button onClick={() => setShowAddMember(true)}
                      className="mt-4 px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors">
                      Add First Member
                    </button>
                  </div>
                ) : (
                  selectedTeam.members.map((member) => (
                    <motion.div key={member.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="p-4 hover:bg-slate-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
                            {member.full_name[0]}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-slate-900">{member.full_name}</p>
                              {member.pivot.role === 'leader' && (
                                <span className="flex items-center gap-1 px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                                  <Crown size={10} /> Leader
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500">{member.barangay} · {member.phone_number}</p>
                          </div>
                        </div>
                        <button onClick={() => handleRemoveMember(member.id)}
                          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
                          <UserMinus size={12} /> Remove
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center justify-center">
            <div className="text-center px-4">
              <Users2 size={48} className="text-slate-200 mx-auto mb-4" />
              <p className="text-slate-500 font-medium">Select a team to manage members</p>
              <p className="text-slate-400 text-sm mt-1">Click on a team from the left panel</p>
            </div>
          </div>
        )}
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreate && (
          <Modal title="Add Rescue Team" onClose={() => setShowCreate(false)}>
            <TeamForm form={createForm} onChange={setCreateForm} />
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={handleCreate} disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm">
                {saving ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : <><Save size={15} /> Create Team</>}
              </button>
              <button onClick={() => setShowCreate(false)}
                className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-colors text-sm">
                Cancel
              </button>
            </div>
          </Modal>
        )}

        {/* Edit Modal */}
        {editTeam && (
          <Modal title="Edit Rescue Team" onClose={() => setEditTeam(null)}>
            <TeamForm form={editForm} onChange={setEditForm} />
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={handleEdit} disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm">
                {saving ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : <><Save size={15} /> Save Changes</>}
              </button>
              <button onClick={() => setEditTeam(null)}
                className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-colors text-sm">
                Cancel
              </button>
            </div>
          </Modal>
        )}

        {/* Delete Confirm Modal */}
        {deleteTeam && (
          <Modal title="Delete Team" onClose={() => setDeleteTeam(null)}>
            <div className="p-6">
              <p className="text-slate-600 text-sm">
                Are you sure you want to delete <strong className="text-slate-900">{deleteTeam.team_name}</strong>?
                This action cannot be undone.
              </p>
              <div className="flex gap-3 mt-6">
                <button onClick={handleDelete} disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors text-sm">
                  {saving ? <><Loader2 size={15} className="animate-spin" /> Deleting...</> : <><Trash2 size={15} /> Delete</>}
                </button>
                <button onClick={() => setDeleteTeam(null)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-colors text-sm">
                  Cancel
                </button>
              </div>
            </div>
          </Modal>
        )}

        {/* Add Member Modal */}
        {showAddMember && selectedTeam && (
          <Modal title="Add Team Member" onClose={() => { setShowAddMember(false); setSelectedUserId(''); setMemberRole('member'); }}>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Select User</label>
                <select value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Choose a member...</option>
                  {availableUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.full_name}{u.barangay ? ` (${u.barangay})` : ''}
                    </option>
                  ))}
                </select>
                {availableUsers.length === 0 && (
                  <p className="text-xs text-slate-400 mt-1">No available users (all are already assigned to teams)</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Team Role</label>
                <select value={memberRole} onChange={(e) => setMemberRole(e.target.value as 'leader' | 'member')}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="member">Member</option>
                  <option value="leader">Leader</option>
                </select>
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={handleAddMember} disabled={!selectedUserId || saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 disabled:opacity-50 transition-colors text-sm">
                {saving ? <><Loader2 size={15} className="animate-spin" /> Adding...</> : <><UserPlus size={15} /> Add Member</>}
              </button>
              <button onClick={() => { setShowAddMember(false); setSelectedUserId(''); setMemberRole('member'); }}
                className="px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-colors text-sm">
                Cancel
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
