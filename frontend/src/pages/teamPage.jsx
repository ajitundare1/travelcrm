import { useState, useEffect, useCallback } from 'react';
import {
  Users, UserPlus, Mail, ShieldCheck, Trash2,
  Search, Plus, X, Loader, Shield, User as UserIcon
} from 'lucide-react';
import API from '../api/axios';
import Modal from '../components/Modal';

export default function TeamPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'SALES_EXECUTIVE'
  });

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await API.get('/users');
      setMembers(response.data);
    } catch (err) {
      console.error('Fetch Team Error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      setError('Please fill all fields');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await API.post('/auth/register', form);
      setShowModal(false);
      setForm({ name: '', email: '', password: '', role: 'SALES_EXECUTIVE' });
      fetchMembers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add member');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/users/${id}`);
      setDeleteId(null);
      fetchMembers();
    } catch (err) {
      alert('Failed to delete user');
    }
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg text-[10px] font-black tracking-wider">
              Organization
            </span>
          </div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">Team Management</h2>
          <p className="text-gray-400 font-medium mt-1">Manage executives and access control</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 dark:shadow-none hover:translate-y-[-2px] active:translate-y-0"
        >
          <UserPlus size={18} />
          Add Executive
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600">
            <Users size={22} />
          </div>
          <div>
            <p className="text-2xl font-black text-gray-900 dark:text-white leading-none">{members.length}</p>
            <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">Total Members</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center text-emerald-600">
            <ShieldCheck size={22} />
          </div>
          <div>
            <p className="text-2xl font-black text-gray-900 dark:text-white leading-none">
              {members.filter(m => m.role === 'ADMIN').length}
            </p>
            <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">Admins</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center text-purple-600">
            <UserIcon size={22} />
          </div>
          <div>
            <p className="text-2xl font-black text-gray-900 dark:text-white leading-none">
              {members.filter(m => m.role === 'SALES_EXECUTIVE').length}
            </p>
            <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">Sales Executives</p>
          </div>
        </div>
      </div>

      {/* Members Table */}
      <div className="bg-white dark:bg-gray-900 rounded-[1.5rem] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-gray-800/30">
                {['Member', 'Email Address', 'Role', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-6 py-4 text-[10px] font-black text-gray-400 dark:text-gray-500 tracking-[0.2em]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center">
                    <Loader className="animate-spin text-indigo-600 mx-auto" />
                  </td>
                </tr>
              ) : members.map((member) => (
                <tr key={member.id} className="group hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 font-bold">
                        {member.name[0]}
                      </div>
                      <p className="text-base font-bold text-gray-900 dark:text-white">{member.name}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-500">{member.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {member.role === 'ADMIN' ? <Shield size={14} className="text-indigo-500" /> : <UserIcon size={14} className="text-purple-500" />}
                      <span className={`text-[10px] font-black tracking-widest ${member.role === 'ADMIN' ? 'text-indigo-600' : 'text-purple-600'}`}>
                        {member.role}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 text-[10px] font-black rounded-lg">
                      ACTIVE
                    </span>
                  </td>
                  <td className="px-10 py-6 text-right">
                    <button
                      onClick={() => setDeleteId(member.id)}
                      className="p-3 text-gray-400 hover:text-rose-600 transition-colors"
                      title="Remove Member"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Member Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="New Executive"
        description="Create a new team account"
        icon={UserPlus}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 tracking-widest ml-1 uppercase">Full Name</label>
            <div className="relative group">
              <UserIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
              <input
                type="text"
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold text-sm"
                placeholder="Enter executive name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 tracking-widest ml-1 uppercase">Email Address</label>
            <div className="relative group">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
              <input
                type="email"
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold text-sm"
                placeholder="email@example.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 tracking-widest ml-1 uppercase">Password</label>
            <input
              type="password"
              className="w-full px-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold text-sm"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 tracking-widest ml-1 uppercase">Access Role</label>
            <select
              className="w-full px-4 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold text-sm"
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}
            >
              <option value="SALES_EXECUTIVE">Sales Executive</option>
              <option value="ADMIN">Administrator</option>
            </select>
          </div>

          {error && (
            <p className="text-xs font-bold text-rose-500 bg-rose-50 p-4 rounded-xl border border-rose-100">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-5 bg-indigo-600 text-white rounded-[1.5rem] font-black shadow-xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 hover:scale-[1.02] active:scale-100 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {submitting ? <Loader className="animate-spin" size={20} /> : (
              <>
                <Plus size={20} />
                Create Member
              </>
            )}
          </button>
        </form>
      </Modal>

      {/* DELETE MODAL */}
      <Modal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Remove Member"
        description="Access Revocation"
        icon={Trash2}
        maxWidth="max-w-md"
      >
        <div className="text-center">
          <p className="text-gray-500 dark:text-gray-400 mt-4 text-lg leading-relaxed">
            Are you sure you want to remove <br />
            <span className="font-black text-gray-900 dark:text-white">
              "{members.find(m => m.id === deleteId)?.name}"
            </span>?
          </p>
          <div className="flex flex-col gap-3 mt-10">
            <button
              onClick={() => handleDelete(deleteId)}
              className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black hover:bg-rose-700 transition-all"
            >
              Confirm Delete
            </button>
            <button
              onClick={() => setDeleteId(null)}
              className="w-full py-4 bg-gray-50 dark:bg-gray-800 text-gray-500 rounded-2xl font-bold hover:bg-gray-100 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
