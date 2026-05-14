import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Edit2,
  Plus,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Users,
  DollarSign,
  MessageSquare,
  Video,
  CheckCircle,
  Clock,
  X,
  Globe,
  User,
  Info,
  ChevronRight,
  MoreVertical,
  Trash2,
  FileText
} from 'lucide-react';

import API from '../api/axios';
import Modal from '../components/Modal';

const statusColors = {
  NEW: 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-900/20 dark:text-blue-400',
  CONTACTED: 'bg-yellow-50 text-yellow-600 border-yellow-100',
  FOLLOW_UP_PENDING: 'bg-orange-50 text-orange-600 border-orange-100',
  QUOTATION_SENT: 'bg-purple-50 text-purple-600 border-purple-100',
  NEGOTIATION: 'bg-pink-50 text-pink-600 border-pink-100',
  CONFIRMED: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  LOST: 'bg-red-50 text-red-600 border-red-100',
};

const followupIcons = {
  CALL: Phone,
  WHATSAPP: MessageSquare,
  EMAIL: Mail,
  MEETING: Video
};

const FOLLOWUP_TYPES = ['CALL', 'WHATSAPP', 'EMAIL', 'MEETING'];

export default function LeadDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [lead, setLead] = useState(null);
  const [followups, setFollowups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddFollowup, setShowAddFollowup] = useState(false);
  const [newFollowup, setNewFollowup] = useState({
    followUpDate: '',
    followUpType: 'CALL',
    discussionNotes: '',
    customerResponse: '',
    nextAction: '',
    nextFollowUp: ''
  });

  const fetchLead = useCallback(async () => {
    try {
      const response = await API.get(`/leads/${id}`);
      setLead(response.data);
    } catch (err) {
      console.error(err);
    }
  }, [id]);

  const fetchFollowups = useCallback(async () => {
    try {
      const response = await API.get(`/followups/lead/${id}`);
      setFollowups(response.data);
    } catch (err) {
      console.error(err);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchLead(), fetchFollowups()]).finally(() => setLoading(false));
  }, [fetchLead, fetchFollowups]);

  const handleAddFollowup = async () => {
    if (!newFollowup.followUpDate || !newFollowup.discussionNotes) return;
    try {
      const payload = {
        lead: { id: Number(id) },
        followUpDate: newFollowup.followUpDate ? (newFollowup.followUpDate.includes('T') ? newFollowup.followUpDate : `${newFollowup.followUpDate}T00:00:00`) : new Date().toISOString(),
        followUpType: newFollowup.followUpType,
        discussionNotes: newFollowup.discussionNotes,
        customerResponse: newFollowup.customerResponse,
        nextAction: newFollowup.nextAction,
        nextFollowUp: newFollowup.nextFollowUp || null,
        reminderSent: false
      };
      await API.post('/followups', payload);
      fetchFollowups();
      setShowAddFollowup(false);
      setNewFollowup({
        followUpDate: '',
        followUpType: 'CALL',
        discussionNotes: '',
        customerResponse: '',
        nextAction: '',
        nextFollowUp: ''
      });
    } catch (err) {
      console.error(err);
      alert('Failed to add followup');
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all";

  if (loading || !lead) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 font-medium italic">Fetching lead profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 animate-in fade-in duration-700">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate('/leads')}
            className="p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-500 hover:text-indigo-600 hover:border-indigo-100 shadow-sm transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg text-[10px] font-black  tracking-wider">
                Profile View
              </span>
              <span className="text-gray-300 dark:text-gray-700">/</span>
              <span className="text-xs font-bold text-gray-400">ID: #{id}</span>
            </div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
              {lead.customerName}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(`/leads/edit/${id}`)}
            className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-500 hover:text-indigo-600 hover:border-indigo-100 dark:hover:border-indigo-900 rounded-xl font-bold hover:bg-gray-50 transition-all text-sm"
          >
            <Edit2 size={16} />
            Edit Profile
          </button>
          <button
            onClick={() => setShowAddFollowup(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 dark:shadow-none text-sm"
          >
            <Plus size={16} />
            Log Interaction
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* LEFT - LEAD PROFILE */}
        <div className="lg:col-span-4 space-y-6">

          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm">
            <div className="w-20 h-20 rounded-[2rem] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-black shadow-xl shadow-indigo-100 dark:shadow-none mb-6 mx-auto">
              {lead.customerName[0]}
            </div>

            <div className="text-center mb-8">
              <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">{lead.customerName}</h3>
              <span className={`inline-flex px-4 py-1 rounded-full text-[10px] font-black border tracking-widest  ${statusColors[lead.status]}`}>
                {lead.status.replace(/_/g, ' ')}
              </span>
            </div>

            <div className="space-y-4 pt-6 border-t border-gray-50 dark:border-gray-800">
              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-gray-400 group-hover:text-indigo-600 transition-colors">
                  <Phone size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400  tracking-widest">Mobile</p>
                  <p className="text-sm font-bold text-gray-700 dark:text-gray-300">{lead.mobileNumber}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-gray-400 group-hover:text-indigo-600 transition-colors">
                  <Mail size={18} />
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="text-[10px] font-black text-gray-400  tracking-widest">Email</p>
                  <p className="text-sm font-bold text-gray-700 dark:text-gray-300 truncate">{lead.email || 'No email provided'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-gray-400 group-hover:text-indigo-600 transition-colors">
                  <User size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400  tracking-widest">Executive</p>
                  <p className="text-sm font-bold text-gray-700 dark:text-gray-300">{lead.assignedExecutive?.name || 'Unassigned'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm">
            <h4 className="text-[11px] font-black text-gray-400  tracking-[0.2em] mb-6 border-b border-gray-50 dark:border-gray-800 pb-4">
              Enquiry Details
            </h4>

            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <MapPin size={16} className="text-indigo-500" />
                  <span className="text-sm font-bold text-gray-500">Destination</span>
                </div>
                <span className="text-sm font-black text-gray-900 dark:text-white">{lead.destination}</span>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Calendar size={16} className="text-emerald-500" />
                  <span className="text-sm font-bold text-gray-500">Travel Date</span>
                </div>
                <span className="text-sm font-black text-gray-900 dark:text-white">
                  {new Date(lead.travelDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Users size={16} className="text-amber-500" />
                  <span className="text-sm font-bold text-gray-500">Travelers</span>
                </div>
                <span className="text-sm font-black text-gray-900 dark:text-white">{lead.numberOfTravelers} Adults</span>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <DollarSign size={16} className="text-rose-500" />
                  <span className="text-sm font-bold text-gray-500">Budget</span>
                </div>
                <span className="text-sm font-black text-gray-900 dark:text-white">₹{Number(lead.budget).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {lead.notes && (
            <div className="bg-amber-50 dark:bg-amber-900/10 rounded-[2.5rem] border border-amber-100 dark:border-amber-900/30 p-8">
              <div className="flex items-center gap-3 mb-4 text-amber-600">
                <Info size={18} />
                <h4 className="text-sm font-black  tracking-widest">Internal Notes</h4>
              </div>
              <p className="text-sm text-amber-900/70 dark:text-amber-200/60 leading-relaxed font-medium italic">
                "{lead.notes}"
              </p>
            </div>
          )}
        </div>

        {/* RIGHT - INTERACTION TIMELINE */}
        <div className="lg:col-span-8 space-y-6">

          <div className="flex items-center justify-between px-2">
            <h3 className="text-lg font-black text-gray-900 dark:text-white flex items-center gap-3  tracking-wider text-xs">
              Interaction History
              <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-lg text-[10px] font-black text-gray-400">
                {followups.length}
              </span>
            </h3>
          </div>

          {followups.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 p-16 text-center shadow-sm">
              <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
                <MessageSquare size={32} />
              </div>
              <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No interactions logged yet</h4>
              <p className="text-sm text-gray-400 max-w-xs mx-auto">Start logging customer interactions to track progress and set reminders.</p>
              <button
                onClick={() => setShowAddFollowup(true)}
                className="mt-8 px-8 py-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl font-bold text-sm hover:bg-indigo-100 transition-all"
              >
                Add First Interaction
              </button>
            </div>
          ) : (
            <div className="relative space-y-6 before:absolute before:left-[1.65rem] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-50 dark:before:bg-gray-800">
              {followups.map((f, idx) => {
                const Icon = followupIcons[f.followUpType] || MessageSquare;
                return (
                  <div key={f.id} className="relative pl-14 animate-in slide-in-from-left-4 duration-500" style={{ animationDelay: `${idx * 100}ms` }}>
                    <div className="absolute left-0 top-0 w-14 h-14 bg-white dark:bg-gray-900 border-4 border-gray-50 dark:border-gray-800 rounded-full flex items-center justify-center text-indigo-600 z-10 shadow-sm">
                      <Icon size={18} />
                    </div>

                    <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 p-8 shadow-sm group hover:border-indigo-100 transition-all">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-black text-gray-900 dark:text-white  tracking-widest">{f.followUpType}</span>
                          <span className="text-gray-300 dark:text-gray-700">•</span>
                          <div className="flex items-center gap-2 text-gray-400 text-xs font-bold">
                            <Calendar size={14} />
                            {new Date(f.followUpDate).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                        {f.nextFollowUp && (
                          <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-lg text-[10px] font-black  tracking-wider">
                            <Clock size={12} />
                            Next: {new Date(f.nextFollowUp).toLocaleDateString('en-GB')}
                          </div>
                        )}
                      </div>

                      <div className="space-y-4">
                        <div className="p-5 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-800/50">
                          <p className="text-sm text-gray-700 dark:text-gray-300 font-medium leading-relaxed">
                            {f.discussionNotes}
                          </p>
                        </div>

                        {(f.customerResponse || f.nextAction) && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {f.customerResponse && (
                              <div className="space-y-1">
                                <p className="text-[10px] font-black text-gray-400  tracking-widest ml-1">Response</p>
                                <p className="text-sm font-bold text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/30 px-4 py-2 rounded-xl">{f.customerResponse}</p>
                              </div>
                            )}
                            {f.nextAction && (
                              <div className="space-y-1">
                                <p className="text-[10px] font-black text-gray-400  tracking-widest ml-1">Next Action</p>
                                <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 px-4 py-2 rounded-xl">{f.nextAction}</p>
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
          )}
        </div>
      </div>

      {/* ADD FOLLOWUP MODAL */}
      <Modal
        isOpen={showAddFollowup}
        onClose={() => setShowAddFollowup(false)}
        title="Log New Interaction"
        description={`Record discussion with ${lead?.customerName}`}
        icon={Plus}
        maxWidth="max-w-2xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400  tracking-[0.2em] ml-1">Interaction Date</label>
            <input
              type="datetime-local"
              value={newFollowup.followUpDate}
              onChange={(e) => setNewFollowup({ ...newFollowup, followUpDate: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400  tracking-[0.2em] ml-1">Type</label>
            <select
              value={newFollowup.followUpType}
              onChange={(e) => setNewFollowup({ ...newFollowup, followUpType: e.target.value })}
              className={inputClass}
            >
              {FOLLOWUP_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-[10px] font-black text-gray-400  tracking-[0.2em] ml-1">Discussion Notes</label>
            <textarea
              rows={4}
              placeholder="What was discussed?"
              value={newFollowup.discussionNotes}
              onChange={(e) => setNewFollowup({ ...newFollowup, discussionNotes: e.target.value })}
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400  tracking-[0.2em] ml-1">Customer Response</label>
            <input
              placeholder="e.g. Interested, Negotiating..."
              value={newFollowup.customerResponse}
              onChange={(e) => setNewFollowup({ ...newFollowup, customerResponse: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400  tracking-[0.2em] ml-1">Next Action</label>
            <input
              placeholder="e.g. Send Quotation, Site Visit..."
              value={newFollowup.nextAction}
              onChange={(e) => setNewFollowup({ ...newFollowup, nextAction: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="text-[10px] font-black text-gray-400  tracking-[0.2em] ml-1">Next Follow-up Reminder</label>
            <input
              type="datetime-local"
              value={newFollowup.nextFollowUp}
              onChange={(e) => setNewFollowup({ ...newFollowup, nextFollowUp: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex gap-4 mt-12">
          <button
            onClick={() => setShowAddFollowup(false)}
            className="flex-1 py-4 bg-gray-50 dark:bg-gray-800 text-gray-500 rounded-2xl font-bold text-sm hover:bg-gray-100 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleAddFollowup}
            className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 dark:shadow-none"
          >
            Save Interaction
          </button>
        </div>
      </Modal>
    </div>
  );
}