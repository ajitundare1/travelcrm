import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import {
  Users,
  UserPlus,
  Clock,
  TrendingUp,
  XCircle,
  CalendarCheck,
  ArrowRight,
  ArrowUpRight,
  Phone,
  Mail,
  MessageSquare,
  Video,
  Activity,
  Calendar,
  Layers,
  CheckCircle2,
} from 'lucide-react';

const statusColors = {
  NEW: 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
  CONTACTED: 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800',
  FOLLOW_UP_PENDING: 'bg-orange-50 text-orange-600 border-orange-100 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800',
  QUOTATION_SENT: 'bg-purple-50 text-purple-600 border-purple-100 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800',
  NEGOTIATION: 'bg-pink-50 text-pink-600 border-pink-100 dark:bg-pink-900/20 dark:text-pink-400 dark:border-pink-800',
  CONFIRMED: 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800',
  LOST: 'bg-red-50 text-red-600 border-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
};

const followupIcons = {
  CALL: Phone,
  WHATSAPP: MessageSquare,
  EMAIL: Mail,
  MEETING: Video,
};

const followupColors = {
  CALL: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
  WHATSAPP: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
  EMAIL: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  MEETING: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [followups, setFollowups] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = useMemo(() => {
    const userString = localStorage.getItem('user');
    return (userString && userString !== 'undefined') ? JSON.parse(userString) : { name: 'Admin User' };
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const leadsRes = await API.get('/leads');
      const leadsData = leadsRes.data;
      setLeads(leadsData);

      let allFollowups = [];
      const today = new Date().toISOString().split('T')[0];
      const activeLeads = leadsData.filter(l => l.status !== 'CONFIRMED' && l.status !== 'LOST').slice(0, 20);

      const followupPromises = activeLeads.map(l => API.get(`/followups/lead/${l.id}`).catch(() => ({ data: [] })));
      const followupResults = await Promise.all(followupPromises);

      followupResults.forEach((res, index) => {
        const lead = activeLeads[index];
        const leadFollowups = res.data.map(f => ({ ...f, lead }));
        allFollowups = [...allFollowups, ...leadFollowups];
      });

      const todayList = allFollowups.filter(f => f.followUpDate?.startsWith(today) && !f.reminderSent);
      setFollowups(todayList.sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate)));

    } catch (err) {
      console.error('Dashboard Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    const total = leads.length;
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const newCount = leads.filter(l => new Date(l.createdAt) >= weekAgo).length;
    const pending = leads.filter(l => l.status === 'FOLLOW_UP_PENDING').length;
    const confirmed = leads.filter(l => l.status === 'CONFIRMED').length;
    const lost = leads.filter(l => l.status === 'LOST').length;
    const tasks = followups.length;

    return [
      { label: 'Total Leads', value: total, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
      { label: 'New (7d)', value: newCount, icon: UserPlus, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
      { label: 'Pending F/U', value: pending, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
      { label: 'Confirmed', value: confirmed, icon: CheckCircle2, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
      { label: 'Lost', value: lost, icon: XCircle, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20' },
      { label: "Today's Tasks", value: tasks, icon: CalendarCheck, color: 'text-sky-600', bg: 'bg-sky-50 dark:bg-sky-900/20' },
    ];
  }, [leads, followups]);

  const recentLeads = useMemo(() => {
    return [...leads]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
  }, [leads]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 font-medium animate-pulse">Synchronizing your business...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-700">

      {/* Welcome Banner */}
      <div className="relative group overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-800 rounded-[1.5rem] transform group-hover:scale-[1.01] transition-transform duration-500 shadow-2xl shadow-indigo-100 dark:shadow-none" />

        <div className="absolute top-0 right-0 w-1/3 h-full overflow-hidden opacity-30 pointer-events-none">
          <div className="absolute top-[-20%] right-[-10%] w-[400px] h-[400px] rounded-full bg-white/20 blur-[80px] animate-pulse" />
          <div className="absolute bottom-[-20%] left-[-10%] w-[300px] h-[300px] rounded-full bg-indigo-400/30 blur-[60px]" />
        </div>

        <div className="relative z-10 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8 text-white">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[10px] font-bold tracking-widest mb-4 border border-white/10">
              <Activity size={12} className="text-emerald-400" />
              Real-time Performance
            </div>

            <h2 className="text-4xl md:text-2xl font-black tracking-tight mb-4 leading-tight">
              Hello, {user?.name?.split(' ')[0]}!
              <span className="inline-block animate-bounce ml-2">👋</span>
            </h2>

            <p className="text-indigo-100 text-lg max-w-xl font-medium">
              You have <span className="text-white font-black underline decoration-emerald-400 decoration-4 underline-offset-4">{followups.length} priority tasks</span> for today. Let's close some deals!
            </p>
          </div>

          <button
            onClick={() => navigate('/leads/add')}
            className="group flex items-center gap-3 bg-white text-indigo-700 px-8 py-4 rounded-2xl font-bold hover:bg-indigo-50 transition-all shadow-xl hover:-translate-y-1 active:translate-y-0"
          >
            <div className="w-6 h-6 bg-indigo-100 rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform">
              <UserPlus size={18} />
            </div>
            Add New Lead
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="group bg-white dark:bg-gray-900 rounded-[1.25rem] p-4 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all duration-300 animate-in slide-in-from-bottom-4 flex flex-col items-center text-center"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <p className="text-[11px] font-black text-indigo-600 dark:text-indigo-400  tracking-widest mb-3">
                {stat.label}
              </p>

              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
                <Icon size={18} className={stat.color} />
              </div>

              <p className="text-2xl font-black text-gray-900 dark:text-white tabular-nums">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

        {/* Recent Activity */}
        <div className="xl:col-span-2 bg-white dark:bg-gray-900 rounded-[1.5rem] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-gray-50 dark:border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600">
                <Layers size={22} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Recent Activity</h3>
                <p className="text-xs text-gray-400 font-medium">Monitoring your latest client interactions</p>
              </div>
            </div>

            <button
              onClick={() => navigate('/leads')}
              className="flex items-center gap-2 px-5 py-2.5 bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-xl text-sm font-bold hover:bg-indigo-600 hover:text-white transition-all duration-300"
            >
              View All
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 dark:bg-gray-800/30">
                  {['Customer', 'Destination', 'Budget', 'Status'].map(h => (
                    <th key={h} className="px-10 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500  tracking-[0.2em]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {recentLeads.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-10 py-20 text-center text-gray-400 font-medium italic">
                      No leads found. Start by adding a new one!
                    </td>
                  </tr>
                ) : recentLeads.map(lead => (
                  <tr
                    key={lead.id}
                    onClick={() => navigate(`/leads/${lead.id}`)}
                    className="group hover:bg-gray-50/80 dark:hover:bg-gray-800/20 cursor-pointer transition-colors"
                  >
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/40 dark:to-purple-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-black text-lg">
                          {lead.customerName[0]}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 transition-colors">{lead.customerName}</p>
                          <p className="text-[10px] text-gray-400 font-bold  tracking-tighter">{lead.leadSource}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-400" />
                        <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">{lead.destination}</p>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <p className="text-sm font-black text-gray-900 dark:text-white tabular-nums">
                        ₹{Number(lead.budget || 0).toLocaleString()}
                      </p>
                    </td>
                    <td className="px-10 py-6">
                      <span className={`inline-flex px-4 py-1.5 rounded-full text-[10px] font-black border tracking-wider  ${statusColors[lead.status]}`}>
                        {lead.status?.replace(/_/g, ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="bg-white dark:bg-gray-900 rounded-[1.5rem] border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col">
          <div className="px-6 py-6 border-b border-gray-50 dark:border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-rose-50 dark:bg-rose-900/30 rounded-xl flex items-center justify-center text-rose-600">
                <Calendar size={20} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Today's Tasks</h3>
            </div>
            <span className="px-3 py-1 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-lg text-[10px] font-black ">
              {followups.length} Items
            </span>
          </div>

          <div className="flex-1 p-6 space-y-4 overflow-y-auto custom-scrollbar max-h-[500px]">
            {followups.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="text-gray-300" size={32} />
                </div>
                <p className="text-gray-400 font-medium italic">No tasks scheduled for today</p>
              </div>
            ) : followups.map(f => {
              const Icon = followupIcons[f.followUpType] || Phone;
              return (
                <div
                  key={f.id}
                  onClick={() => navigate(`/leads/${f.lead?.id}`)}
                  className="group p-5 bg-gray-50/50 dark:bg-gray-800/30 rounded-3xl border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900/50 hover:bg-white dark:hover:bg-gray-800 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform ${followupColors[f.followUpType]}`}>
                      <Icon size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 transition-colors">
                        {f.lead?.customerName || 'Unknown Lead'}
                      </p>
                      <p className="text-[10px] text-gray-400 font-bold  tracking-wider">
                        {f.followUpType} Interaction
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-black text-indigo-600 dark:text-indigo-400">
                        {new Date(f.followUpDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-8 border-t border-gray-50 dark:border-gray-800">
            <button
              onClick={() => navigate('/followups')}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-indigo-700 shadow-lg shadow-indigo-100 dark:shadow-none transition-all group"
            >
              View Full Schedule
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}