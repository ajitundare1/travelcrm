import { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Modal from '../components/Modal';
import {
  Plus,
  Search,
  Phone,
  MessageSquare,
  Mail,
  Video,
  Calendar,
  Clock,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  X,
  ChevronDown,
  Filter,
  User,
  ArrowRight
} from 'lucide-react';

const FOLLOWUP_TYPES = [
  { id: 'CALL', icon: Phone, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
  { id: 'WHATSAPP', icon: MessageSquare, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
  { id: 'EMAIL', icon: Mail, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  { id: 'MEETING', icon: Video, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
];

const initialFormState = {
  id: null,
  leadId: '',
  type: 'CALL',
  date: new Date().toISOString().split('T')[0],
  time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
  notes: '',
  response: '',
  nextAction: '',
  nextFollowup: '',
  status: 'PENDING'
};

export default function FollowupsPage() {
  const navigate = useNavigate();
  const [followups, setFollowups] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [form, setForm] = useState(initialFormState);
  const [isEditing, setIsEditing] = useState(false);

  const fetchLeads = useCallback(async () => {
    try {
      const response = await API.get('/leads');
      setLeads(response.data.map(l => ({ id: l.id, name: l.customerName })));
    } catch (err) {
      console.error('Leads Fetch Error:', err);
    }
  }, []);

  const fetchFollowups = useCallback(async () => {
    setLoading(true);
    try {
      const leadsResponse = await API.get('/leads');
      let allFollowups = [];
      for (const lead of leadsResponse.data) {
        const response = await API.get(`/followups/lead/${lead.id}`);
        allFollowups = [
          ...allFollowups,
          ...response.data.map(f => ({
            id: f.id,
            leadId: lead.id,
            leadName: lead.customerName,
            type: f.followUpType,
            date: f.followUpDate?.split('T')[0],
            time: f.followUpDate?.split('T')[1]?.substring(0, 5),
            notes: f.discussionNotes,
            response: f.customerResponse,
            nextAction: f.nextAction,
            nextFollowup: f.nextFollowUp,
            status: f.reminderSent ? 'COMPLETED' : 'PENDING',
            executiveName: lead.assignedExecutive?.name || 'Unassigned'
          }))
        ];
      }
      setFollowups(allFollowups.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time)));
    } catch (err) {
      console.error('Followup Fetch Error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
    fetchFollowups();
  }, [fetchLeads, fetchFollowups]);

  const filteredFollowups = useMemo(() => {
    return followups.filter(f => {
      const matchesSearch = (
        f.leadName?.toLowerCase().includes(search.toLowerCase()) ||
        f.notes?.toLowerCase().includes(search.toLowerCase())
      );
      const matchesType = filterType === 'All' || f.type === filterType;
      return matchesSearch && matchesType;
    });
  }, [followups, search, filterType]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this follow-up?')) return;
    try {
      await API.delete(`/followups/${id}`);
      setFollowups(prev => prev.filter(f => f.id !== id));
    } catch (err) {
      console.error('Delete Error:', err);
    }
  };

  const handleEdit = (f) => {
    setForm({ ...f });
    setIsEditing(true);
    setShowAddModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.leadId || !form.notes) {
      alert('Please fill required fields');
      return;
    }

    try {
      const payload = {
        lead: { id: Number(form.leadId) },
        followUpDate: `${form.date}T${form.time}`,
        followUpType: form.type,
        discussionNotes: form.notes,
        customerResponse: form.response,
        nextAction: form.nextAction,
        nextFollowUp: form.nextFollowup || null,
        reminderSent: form.status === 'COMPLETED'
      };

      if (isEditing) {
        await API.put(`/followups/${form.id}`, payload);
      } else {
        await API.post('/followups', payload);
      }
      fetchFollowups();
      setShowAddModal(false);
      setForm(initialFormState);
    } catch (err) {
      console.error('Save Error:', err);
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all";

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 font-medium italic">Syncing interactions...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-700">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg text-[10px] font-black  tracking-wider">
              Communication Log
            </span>
          </div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">Interaction History</h2>
          <p className="text-sm text-gray-400 font-medium">Track all customer touchpoints and responses</p>
        </div>

        <button
          onClick={() => { setForm(initialFormState); setIsEditing(false); setShowAddModal(true); }}
          className="flex items-center gap-3 bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 dark:shadow-none hover:scale-[1.02] active:scale-100"
        >
          <Plus size={20} />
          Log Interaction
        </button>
      </div>

      {/* QUICK STATS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Today', value: followups.filter(f => f.date === new Date().toISOString().split('T')[0]).length, icon: Calendar, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
          { label: 'Pending', value: followups.filter(f => f.status === 'PENDING').length, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { label: 'Completed', value: followups.filter(f => f.status === 'COMPLETED').length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
          { label: 'Total Logs', value: followups.length, icon: MessageSquare, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
        ].map((s, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center gap-4 shadow-sm">
            <div className={`w-14 h-14 rounded-2xl ${s.bg} flex items-center justify-center ${s.color}`}>
              <s.icon size={26} />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{s.value}</p>
              <p className="text-[10px] font-black text-gray-400 dark:text-gray-500  tracking-widest">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* SEARCH & FILTERS */}
      <div className="bg-white dark:bg-gray-900 p-4 rounded-[1.5rem] border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by customer or notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-14 pr-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm outline-none dark:text-white"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 no-scrollbar w-full md:w-auto">
          <button
            onClick={() => setFilterType('All')}
            className={`px-6 py-3 rounded-xl text-xs font-black  tracking-widest transition-all ${filterType === 'All' ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-50 dark:bg-gray-800 text-gray-500 hover:bg-gray-100'}`}
          >
            All
          </button>
          {FOLLOWUP_TYPES.map(t => (
            <button
              key={t.id}
              onClick={() => setFilterType(t.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black  tracking-widest transition-all ${filterType === t.id ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-50 dark:bg-gray-800 text-gray-500 hover:bg-gray-100'}`}
            >
              <t.icon size={14} /> {t.id}
            </button>
          ))}
        </div>
      </div>

      {/* TIMELINE LIST */}
      <div className="space-y-6 relative before:absolute before:left-[2.2rem] before:top-4 before:bottom-4 before:w-[2px] before:bg-gray-50 dark:before:bg-gray-800">
        {filteredFollowups.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 p-24 text-center shadow-sm relative z-10">
            <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
              <Search size={32} />
            </div>
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No interactions found</h4>
            <p className="text-sm text-gray-400">Try adjusting your search or filters to see more results.</p>
          </div>
        ) : filteredFollowups.map((f, idx) => {
          const type = FOLLOWUP_TYPES.find(t => t.id === f.type) || FOLLOWUP_TYPES[0];
          return (
            <div key={f.id} className="relative pl-20 animate-in slide-in-from-left-4 duration-500" style={{ animationDelay: `${idx * 50}ms` }}>
              <div className={`absolute left-0 top-1 w-14 h-14 rounded-2xl ${type.bg} flex items-center justify-center ${type.color} z-10 border-4 border-white dark:border-gray-900 shadow-sm`}>
                <type.icon size={22} />
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 p-8 shadow-sm group hover:border-indigo-100 transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 font-black text-sm">
                      {f.leadName[0]}
                    </div>
                    <div>
                      <h4 className="text-base font-black text-gray-900 dark:text-white group-hover:text-indigo-600 transition-colors">{f.leadName}</h4>
                      <div className="flex items-center gap-2 text-[10px] font-black text-gray-400  tracking-widest mt-0.5">
                        <Calendar size={12} />
                        {new Date(f.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        <span className="text-gray-200 mx-1">|</span>
                        <Clock size={12} />
                        {f.time}
                        <span className="text-gray-200 mx-1">|</span>
                        <User size={12} />
                        {f.executiveName}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest  border ${f.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                      {f.status}
                    </span>
                    <div className="flex items-center gap-1 ml-4">
                      {/* <button onClick={() => navigate(`/leads/${f.leadId}`)} className="p-2 text-gray-400 hover:text-indigo-600 transition-colors" title="View Profile"><ArrowRight size={18} /></button> */}
                      <button onClick={() => handleEdit(f)} className="p-2 text-gray-400 hover:text-blue-600 transition-colors" title="Edit Log"><Edit2 size={18} /></button>
                      <button onClick={() => handleDelete(f.id)} className="p-2 text-gray-400 hover:text-rose-600 transition-colors" title="Delete Log"><Trash2 size={18} /></button>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-5 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-800/50">
                    <p className="text-sm text-gray-700 dark:text-gray-300 font-medium leading-relaxed italic">
                      "{f.notes}"
                    </p>
                  </div>

                  {(f.response || f.nextAction) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {f.response && (
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-gray-400  tracking-widest ml-1">Customer Response</p>
                          <p className="text-xs font-bold text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/30 px-4 py-2 rounded-xl border border-gray-100 dark:border-gray-800/50">{f.response}</p>
                        </div>
                      )}
                      {f.nextAction && (
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-gray-400  tracking-widest ml-1">Next Action Items</p>
                          <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 px-4 py-2 rounded-xl border border-indigo-100/20">{f.nextAction}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD/EDIT MODAL */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={isEditing ? 'Edit Interaction' : 'Log New Interaction'}
        description="Record and track customer communications"
        icon={isEditing ? Edit2 : Plus}
        maxWidth="max-w-2xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-8 space-y-1.5">
            <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1 uppercase">Select Customer</label>
            <select
              value={form.leadId}
              onChange={(e) => setForm({ ...form, leadId: e.target.value })}
              className={inputClass}
              disabled={isEditing}
            >
              <option value="">Choose a customer...</option>
              {leads.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>

          <div className="md:col-span-4 space-y-1.5">
            <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1 uppercase">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className={inputClass}
            >
              {FOLLOWUP_TYPES.map(t => <option key={t.id} value={t.id}>{t.id}</option>)}
            </select>
          </div>

          <div className="md:col-span-6 space-y-1.5">
            <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1 uppercase">Date</label>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />
          </div>

          <div className="md:col-span-6 space-y-1.5">
            <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1 uppercase">Time</label>
            <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className={inputClass} />
          </div>

          <div className="md:col-span-12 space-y-1.5">
            <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1 uppercase">Discussion Notes</label>
            <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={`${inputClass} resize-none`} placeholder="Summarize the conversation..." />
          </div>

          <div className="md:col-span-6 space-y-1.5">
            <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1 uppercase">Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}>
              <option value="PENDING">Pending</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>

          <div className="md:col-span-6 space-y-1.5">
            <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1 uppercase">Next Action Items</label>
            <input placeholder="e.g. Share quotation" value={form.nextAction} onChange={(e) => setForm({ ...form, nextAction: e.target.value })} className={inputClass} />
          </div>
        </div>

        <div className="flex gap-4 mt-8">
          <button onClick={() => setShowAddModal(false)} className="flex-1 py-3.5 bg-gray-50 dark:bg-gray-800 text-gray-500 rounded-2xl font-bold text-xs hover:bg-gray-100 transition-all">Cancel</button>
          <button onClick={handleSave} className="flex-1 py-3.5 bg-indigo-600 text-white rounded-2xl font-black text-xs hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">Save Interaction</button>
        </div>
      </Modal>
    </div>
  );
}