import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Modal from '../components/Modal';
import {
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  ChevronDown,
  Phone,
  MapPin,
  Calendar,
  Users,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  ArrowUpRight,
  Globe,
  MessageSquare,
  X,
  Save,
  Loader
} from 'lucide-react';

const STATUSES = [
  'All',
  'NEW',
  'CONTACTED',
  'FOLLOW_UP_PENDING',
  'QUOTATION_SENT',
  'NEGOTIATION',
  'CONFIRMED',
  'LOST'
];

const SOURCES = [
  'All',
  'WEBSITE',
  'WHATSAPP',
  'WALK_IN',
  'REFERENCE',
  'SOCIAL_MEDIA'
];

const statusColors = {
  NEW: 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
  CONTACTED: 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800',
  FOLLOW_UP_PENDING: 'bg-orange-50 text-orange-600 border-orange-100 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800',
  QUOTATION_SENT: 'bg-purple-50 text-purple-600 border-purple-100 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800',
  NEGOTIATION: 'bg-pink-50 text-pink-600 border-pink-100 dark:bg-pink-900/20 dark:text-pink-400 dark:border-pink-800',
  CONFIRMED: 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800',
  LOST: 'bg-red-50 text-red-600 border-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
};

export default function LeadsPage() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [executiveFilter, setExecutiveFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [deleteLead, setDeleteLead] = useState(null);
  const [followupLead, setFollowupLead] = useState(null);
  const [savingFollowup, setSavingFollowup] = useState(false);
  const [followupForm, setFollowupForm] = useState({
    followUpType: 'CALL',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    discussionNotes: '',
    nextAction: '',
    status: 'PENDING'
  });

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const response = await API.get('/leads');
      setLeads(response.data);
    } catch (err) {
      console.error('Fetch Leads Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/leads/${id}`);
      setLeads(prev => prev.filter(l => l.id !== id));
      setDeleteLead(null);
    } catch (err) {
      console.error('Delete Error:', err);
    }
  };

  const handleSaveFollowup = async (e) => {
    e.preventDefault();
    if (!followupForm.discussionNotes) return;
    setSavingFollowup(true);
    try {
      const payload = {
        lead: { id: followupLead.id },
        followUpType: followupForm.followUpType,
        followUpDate: `${followupForm.date}T${followupForm.time}:00`,
        discussionNotes: followupForm.discussionNotes,
        nextAction: followupForm.nextAction,
        reminderSent: followupForm.status === 'COMPLETED'
      };
      await API.post('/followups', payload);
      setFollowupLead(null);
      setFollowupForm({
        followUpType: 'CALL',
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        notes: '',
        nextAction: '',
        status: 'PENDING'
      });
    } catch (err) {
      console.error('Followup Save Error:', err);
      alert('Failed to log interaction');
    } finally {
      setSavingFollowup(false);
    }
  };

  const filtered = useMemo(() => {
    return leads.filter(l => {
      const matchSearch = (
        l.customerName?.toLowerCase().includes(search.toLowerCase()) ||
        l.destination?.toLowerCase().includes(search.toLowerCase()) ||
        l.mobileNumber?.includes(search)
      );

      const matchStatus = statusFilter === 'All' || l.status === statusFilter;
      const matchSource = sourceFilter === 'All' || l.leadSource === sourceFilter;
      const matchExecutive = executiveFilter === 'All' || l.assignedExecutive?.name === executiveFilter;

      return matchSearch && matchStatus && matchSource && matchExecutive;
    });
  }, [leads, search, statusFilter, sourceFilter, executiveFilter]);

  const executivesList = useMemo(() => [
    'All',
    ...new Set(leads.map(l => l.assignedExecutive?.name).filter(Boolean))
  ], [leads]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 font-medium animate-pulse">Exploring leads...</p>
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
              Enquiry Tracking
            </span>
          </div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">Leads Explorer</h2>
          <p className="text-sm text-gray-400 font-medium">Manage and monitor all customer enquiries</p>
        </div>

        <button
          onClick={() => navigate('/leads/add')}
          className="flex items-center gap-3 bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 dark:shadow-none hover:scale-[1.02] active:scale-100"
        >
          <Plus size={20} />
          New Enquiry
        </button>
      </div>

      {/* SEARCH & FILTERS */}
      <div className="bg-white dark:bg-gray-900 rounded-[1.5rem] border border-gray-100 dark:border-gray-800 p-5 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative group">
            <Search size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
            <input
              type="text"
              placeholder="Search by customer name, destination, mobile..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-14 pr-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none dark:text-white transition-all"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-3 px-8 py-4 rounded-2xl border font-bold text-sm transition-all ${showFilters ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-500 hover:bg-gray-50'}`}
          >
            <Filter size={18} />
            Filters
            <ChevronDown size={16} className={`transition-transform duration-300 ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-in slide-in-from-top-4 duration-300">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1">Status</label>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-xl text-sm outline-none dark:text-white"
              >
                {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1">Source</label>
              <select
                value={sourceFilter}
                onChange={e => setSourceFilter(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-xl text-sm outline-none dark:text-white"
              >
                {SOURCES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400  tracking-widest ml-1">Executive</label>
              <select
                value={executiveFilter}
                onChange={e => setExecutiveFilter(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-xl text-sm outline-none dark:text-white"
              >
                {executivesList.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearch('');
                  setStatusFilter('All');
                  setSourceFilter('All');
                  setExecutiveFilter('All');
                }}
                className="w-full py-3 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-xl font-bold text-sm hover:bg-rose-100 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TABLE */}
      <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-gray-800/30">
                {[
                  'Customer Info',
                  'Travel Details',
                  'Budget & Source',
                  'Assignment',
                  'Status',
                  'Actions'
                ].map(h => (
                  <th key={h} className="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500  tracking-[0.2em]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-24 text-center">
                    <div className="flex flex-col items-center gap-4 text-gray-400">
                      <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center">
                        <Search size={32} />
                      </div>
                      <p className="font-medium italic">No enquiries found</p>
                    </div>
                  </td>
                </tr>
              ) : filtered.map(lead => (
                <tr
                  key={lead.id}
                  onClick={() => navigate(`/leads/${lead.id}`)}
                  className="group hover:bg-gray-50/80 dark:hover:bg-gray-800/20 cursor-pointer transition-all duration-300"
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/40 dark:to-purple-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-black text-lg">
                        {lead.customerName[0]}
                      </div>
                      <div>
                        <p className="text-base font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 transition-colors">{lead.customerName}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Phone size={10} className="text-gray-400" />
                          <p className="text-[11px] font-bold text-gray-400  tracking-tighter">{lead.mobileNumber}</p>
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-8 py-6">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <MapPin size={12} className="text-indigo-500" />
                        <p className="text-sm font-bold text-gray-700 dark:text-gray-200">{lead.destination}</p>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-bold text-gray-400">
                        <Calendar size={12} />
                        {new Date(lead.travelDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        <span className="text-gray-200">|</span>
                        <Users size={12} />
                        {lead.numberOfTravelers} Guests
                      </div>
                    </div>
                  </td>

                  <td className="px-8 py-6">
                    <div className="space-y-1">
                      <p className="text-sm font-black text-gray-900 dark:text-white tabular-nums">
                        ₹{Number((lead.status === 'CONFIRMED' ? lead.bookingAmount : lead.budget) || 0).toLocaleString()}
                      </p>
                      <div className="inline-flex px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-[9px] font-black text-gray-500  tracking-widest">
                        {lead.leadSource}
                      </div>
                    </div>
                  </td>

                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                        <Users size={14} className="text-gray-400" />
                      </div>
                      <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
                        {lead.assignedExecutive?.name || 'Unassigned'}
                      </p>
                    </div>
                  </td>

                  <td className="px-8 py-6">
                    <span className={`inline-flex px-4 py-1.5 rounded-full text-[10px] font-black border tracking-wider  ${statusColors[lead.status]}`}>
                      {lead.status.replace(/_/g, ' ')}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setFollowupLead(lead)}
                        className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white rounded-xl transition-all shadow-sm"
                        title="Log Interaction"
                      >
                        <MessageSquare size={18} />
                      </button>
                      <button
                        onClick={() => navigate(`/leads/edit/${lead.id}`)}
                        className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white rounded-xl transition-all shadow-sm"
                        title="Edit Lead"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => setDeleteLead(lead)}
                        className="p-3 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white rounded-xl transition-all shadow-sm"
                        title="Delete Lead"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* DELETE MODAL */}
      <Modal
        isOpen={!!deleteLead}
        onClose={() => setDeleteLead(null)}
        title="Confirm Deletion"
        description="Destructive Action"
        icon={Trash2}
        maxWidth="max-w-md"
      >
        <div className="text-center">
          <p className="text-gray-500 dark:text-gray-400 mt-4 text-lg leading-relaxed">
            Are you sure you want to remove <br />
            <span className="font-black text-gray-900 dark:text-white">"{deleteLead?.customerName}"</span>?
          </p>

          <div className="flex flex-col gap-4 mt-10">
            <button
              onClick={() => handleDelete(deleteLead.id)}
              className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black hover:bg-rose-700 transition-all shadow-lg shadow-rose-100 dark:shadow-none"
            >
              Yes, Delete Enquiry
            </button>
            <button
              onClick={() => setDeleteLead(null)}
              className="w-full py-4 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-2xl font-bold hover:bg-gray-100 transition-all"
            >
              No, Keep it
            </button>
          </div>
        </div>
      </Modal>

      {/* QUICK FOLLOW-UP MODAL */}
      <Modal
        isOpen={!!followupLead}
        onClose={() => setFollowupLead(null)}
        title="Log Interaction"
        description={`FOR: ${followupLead?.customerName}`}
        icon={MessageSquare}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveFollowup} className="space-y-5">
          <div className="grid grid-cols-12 gap-5">
            <div className="col-span-8 space-y-1">
              <label className="text-[10px] font-black text-gray-400 tracking-widest ml-1 uppercase">Type</label>
              <select
                value={followupForm.followUpType}
                onChange={e => setFollowupForm({ ...followupForm, followUpType: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold text-xs"
              >
                <option value="CALL">Call</option>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="EMAIL">Email</option>
                <option value="MEETING">Meeting</option>
              </select>
            </div>
            <div className="col-span-4 space-y-1">
              <label className="text-[10px] font-black text-gray-400 tracking-widest ml-1 uppercase">Status</label>
              <select
                value={followupForm.status}
                onChange={e => setFollowupForm({ ...followupForm, status: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold text-xs"
              >
                <option value="PENDING">Pending</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>

            <div className="col-span-6 space-y-1">
              <label className="text-[10px] font-black text-gray-400 tracking-widest ml-1 uppercase">Date</label>
              <input
                type="date"
                value={followupForm.date}
                onChange={e => setFollowupForm({ ...followupForm, date: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold text-xs"
              />
            </div>
            <div className="col-span-6 space-y-1">
              <label className="text-[10px] font-black text-gray-400 tracking-widest ml-1 uppercase">Time</label>
              <input
                type="time"
                value={followupForm.time}
                onChange={e => setFollowupForm({ ...followupForm, time: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold text-xs"
              />
            </div>

            <div className="col-span-12 space-y-1">
              <label className="text-[10px] font-black text-gray-400 tracking-widest ml-1 uppercase">Discussion Notes</label>
              <textarea
                required
                rows={5}
                value={followupForm.discussionNotes}
                onChange={e => setFollowupForm({ ...followupForm, discussionNotes: e.target.value })}
                placeholder="What was discussed?"
                className="text-gray-700 dark:text-white w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold text-xs resize-none"
              />
            </div>

            <div className="col-span-12 space-y-1">
              <label className="text-[10px] font-black text-gray-400 tracking-widest ml-1 uppercase">Next Action</label>
              <input
                type="text"
                value={followupForm.nextAction}
                onChange={e => setFollowupForm({ ...followupForm, nextAction: e.target.value })}
                placeholder="e.g. Send quotation"
                className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingFollowup}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50 mt-4"
          >
            {savingFollowup ? <Loader className="animate-spin" size={20} /> : <Save size={20} />}
            {savingFollowup ? 'Saving...' : 'Log Interaction'}
          </button>
        </form>
      </Modal>
    </div>
  );
}