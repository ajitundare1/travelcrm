import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import {
  Phone,
  MessageSquare,
  Mail,
  Video,
  Clock,
  CheckCircle,
  Calendar,
  ArrowRight,
  AlertCircle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Users
} from 'lucide-react';

const TABS = ['Today', 'Upcoming', 'Overdue'];

const typeIcons = {
  CALL: Phone,
  WHATSAPP: MessageSquare,
  EMAIL: Mail,
  MEETING: Video
};

const typeBg = {
  CALL: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400',
  WHATSAPP: 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400',
  EMAIL: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
  MEETING: 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400',
};

export default function RemindersPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Today');
  const [followups, setFollowups] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFollowups = useCallback(async () => {
    setLoading(true);
    try {
      const leadsResponse = await API.get('/leads');
      const leads = leadsResponse.data;
      let allFollowups = [];
      for (const lead of leads) {
        try {
          const response = await API.get(`/followups/lead/${lead.id}`);
          allFollowups = [...allFollowups, ...response.data.map(f => ({ ...f, lead }))];
        } catch (err) {
          console.error('Followup fetch error for lead:', lead.id, err);
        }
      }
      // Filter out completed ones and sort by date
      setFollowups(allFollowups.filter(f => !f.reminderSent).sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate)));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFollowups();
  }, [fetchFollowups]);

  const categorized = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const todayStart = new Date(todayStr);
    const todayEnd = new Date(todayStr);
    todayEnd.setHours(23, 59, 59, 999);

    return {
      Today: followups.filter(f => {
        const d = new Date(f.followUpDate);
        return d >= todayStart && d <= todayEnd;
      }),
      Upcoming: followups.filter(f => {
        const d = new Date(f.followUpDate);
        return d > todayEnd;
      }),
      Overdue: followups.filter(f => {
        const d = new Date(f.followUpDate);
        return d < todayStart;
      }),
    };
  }, [followups]);

  const handleMarkDone = async (followup) => {
    try {
      const payload = { ...followup, reminderSent: true };
      await API.put(`/followups/${followup.id}`, payload);
      setFollowups(prev => prev.filter(f => f.id !== followup.id));
    } catch (err) {
      console.error(err);
      alert('Failed to update task');
    }
  };

  const list = categorized[activeTab] || [];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 font-medium italic">Preparing your schedule...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 max-w-4xl mx-auto animate-in fade-in duration-700">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-lg text-[10px] font-black  tracking-wider">
              Priority Tasks
            </span>
          </div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">Task Reminders</h2>
          <p className="text-sm text-gray-400 font-medium">Never miss a follow-up with your potential clients</p>
        </div>

        <div className="flex items-center gap-4 bg-white dark:bg-gray-900 p-2 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600">
            <Bell size={24} className="animate-bounce" />
          </div>
          <div className="pr-4">
            <p className="text-lg font-black text-gray-900 dark:text-white leading-none">{followups.length}</p>
            <p className="text-[10px] font-bold text-gray-400  tracking-widest">Active Reminders</p>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="flex bg-white dark:bg-gray-900 rounded-2xl p-1.5 border border-gray-100 dark:border-gray-800 shadow-sm gap-2">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 flex items-center justify-center gap-3 py-3 rounded-xl text-sm font-black transition-all duration-300 ${activeTab === tab
              ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 dark:shadow-none'
              : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-600'
              }`}
          >
            {tab}
            <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-black ${activeTab === tab ? 'bg-white/20' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
              {categorized[tab]?.length || 0}
            </span>
          </button>
        ))}
      </div>

      {/* LIST */}
      <div className="space-y-4">
        {list.length === 0 ? (
          <div className="text-center py-32 bg-white dark:bg-gray-900 rounded-[3rem] border border-gray-100 dark:border-gray-800 shadow-sm animate-in zoom-in-95 duration-500">
            <div className="w-24 h-24 bg-emerald-50 dark:bg-emerald-900/20 rounded-full flex items-center justify-center mx-auto mb-8 text-emerald-400">
              <CheckCircle2 size={48} />
            </div>
            <h4 className="text-2xl font-black text-gray-900 dark:text-white mb-2">All Caught Up!</h4>
            <p className="text-gray-400 font-medium">No pending tasks found for <span className="text-indigo-600 font-bold">"{activeTab}"</span>.</p>
            <button
              onClick={() => navigate('/leads')}
              className="mt-10 px-8 py-3 bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-2xl font-bold text-sm hover:bg-gray-100 transition-all border border-transparent hover:border-gray-200"
            >
              Explore Leads
            </button>
          </div>
        ) : list.map((r, idx) => {
          const Icon = typeIcons[r.followUpType] || Phone;
          return (
            <div
              key={r.id}
              className="group bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all flex flex-col md:flex-row items-center gap-6 animate-in slide-in-from-bottom-4 duration-500"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center flex-shrink-0 ${typeBg[r.followUpType]} shadow-sm`}>
                <Icon size={28} />
              </div>

              <div className="flex-1 min-w-0 text-center md:text-left">
                <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                  <h4 className="font-black text-gray-900 dark:text-white text-lg truncate">{r.lead?.customerName}</h4>
                  <span className={`inline-flex self-center md:self-auto px-3 py-1 rounded-full text-[9px] font-black  tracking-widest ${typeBg[r.followUpType]}`}>
                    {r.followUpType}
                  </span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium line-clamp-2 italic">
                  "{r.discussionNotes}"
                </p>
                <div className="flex items-center justify-center md:justify-start gap-4 mt-4">
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-indigo-600 dark:text-indigo-400  tracking-widest">
                    <Clock size={14} /> {new Date(r.followUpDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-gray-400  tracking-widest">
                    <Calendar size={14} /> {new Date(r.followUpDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-indigo-400  tracking-widest">
                    <Users size={14} /> {r.lead?.assignedExecutive?.name || 'Unassigned'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                <button
                  onClick={() => handleMarkDone(r)}
                  className="flex-1 md:flex-none p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all shadow-sm border border-emerald-100/50 dark:border-emerald-900/30 flex items-center justify-center gap-2"
                  title="Mark as Completed"
                >
                  <CheckCircle size={22} />
                  <span className="md:hidden font-bold">Done</span>
                </button>
                <button
                  onClick={() => navigate(`/leads/${r.lead?.id}`)}
                  className="flex-1 md:flex-none p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-indigo-600 hover:bg-white dark:hover:bg-gray-700 transition-all shadow-sm border border-transparent hover:border-indigo-100 flex items-center justify-center gap-2"
                  title="View Profile"
                >
                  <ArrowRight size={22} />
                  <span className="md:hidden font-bold">Details</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}