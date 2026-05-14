import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BarChart2,
  TrendingUp,
  Users,
  MapPin,
  Calendar,
  Clock,
  Download,
  FileText,
  PieChart,
  ArrowUpRight,
  TrendingDown,
  Layers,
  Activity
} from 'lucide-react';

import API from '../api/axios';

const REPORT_TABS = [
  { id: 'conversion', label: 'Conversion', icon: TrendingUp },
  { id: 'executive', label: 'Executives', icon: Users },
  { id: 'source', label: 'Lead Source', icon: PieChart },
  { id: 'destination', label: 'Destination', icon: MapPin },
  { id: 'monthly', label: 'Trends', icon: Activity },
];

const statusColorsMap = {
  NEW: 'bg-blue-500',
  CONTACTED: 'bg-amber-500',
  FOLLOW_UP_PENDING: 'bg-orange-500',
  QUOTATION_SENT: 'bg-purple-500',
  NEGOTIATION: 'bg-pink-500',
  CONFIRMED: 'bg-emerald-500',
  LOST: 'bg-red-500',
};

function BarRow({ label, count, color, pct, subtext }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-[10px] font-black text-gray-400  tracking-widest">{label}</p>
          <p className="text-xs font-bold text-gray-500">{subtext}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-black text-gray-900 dark:text-white">{count}</p>
          <p className="text-[10px] font-bold text-indigo-600">{pct}%</p>
        </div>
      </div>
      <div className="bg-gray-50 dark:bg-gray-800 rounded-full h-3 overflow-hidden border border-gray-100 dark:border-gray-800">
        <div
          className={`h-full ${color} rounded-full transition-all duration-1000 ease-out`}
          style={{ width: `${Math.max(pct, 2)}%` }}
        />
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState('conversion');
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const response = await API.get('/leads');
      setLeads(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleExportCSV = () => {
    if (leads.length === 0) return;
    const headers = ["ID", "Customer", "Mobile", "Email", "Destination", "Type", "Travel Date", "Budget", "Status", "Executive", "Source", "Created At"];
    const rows = leads.map(l => [
      l.id, l.customerName, l.mobileNumber, l.email || '', l.destination, l.travelType, l.travelDate, l.budget, l.status, l.assignedExecutive?.name || '', l.leadSource, l.createdAt
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `TravelCRM_Report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const conversionData = useMemo(() => {
    const counts = {};
    leads.forEach(l => counts[l.status] = (counts[l.status] || 0) + 1);
    const total = leads.length || 1;
    return Object.keys(statusColorsMap).map(status => ({
      status,
      count: counts[status] || 0,
      color: statusColorsMap[status],
      pct: Math.round(((counts[status] || 0) / total) * 100)
    }));
  }, [leads]);

  const executiveData = useMemo(() => {
    const data = {};
    leads.forEach(l => {
      const exec = l.assignedExecutive?.name || 'Unassigned';
      if (!data[exec]) data[exec] = { total: 0, confirmed: 0, pending: 0 };
      data[exec].total++;
      if (l.status === 'CONFIRMED') data[exec].confirmed++;
      if (l.status === 'FOLLOW_UP_PENDING') data[exec].pending++;
    });
    return Object.entries(data).map(([name, d]) => ({
      name,
      ...d,
      rate: Math.round((d.confirmed / (d.total || 1)) * 100)
    })).sort((a, b) => b.confirmed - a.confirmed);
  }, [leads]);

  const sourceData = useMemo(() => {
    const counts = {};
    leads.forEach(l => counts[l.leadSource] = (counts[l.leadSource] || 0) + 1);
    const total = leads.length || 1;
    const colors = ['bg-indigo-500', 'bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-amber-500'];
    return Object.entries(counts).map(([source, count], i) => ({
      source,
      count,
      color: colors[i % colors.length],
      pct: Math.round((count / total) * 100)
    })).sort((a, b) => b.count - a.count);
  }, [leads]);

  const destinationData = useMemo(() => {
    const counts = {};
    leads.forEach(l => counts[l.destination] = (counts[l.destination] || 0) + 1);
    const total = leads.length || 1;
    return Object.entries(counts).map(([dest, count]) => ({
      dest,
      count,
      pct: Math.round((count / total) * 100)
    })).sort((a, b) => b.count - a.count).slice(0, 10);
  }, [leads]);

  const monthlyData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const trend = months.map(m => ({ month: m, leads: 0, confirmed: 0 }));
    leads.forEach(l => {
      const date = new Date(l.createdAt);
      const idx = date.getMonth();
      trend[idx].leads++;
      if (l.status === 'CONFIRMED') trend[idx].confirmed++;
    });
    return trend.slice(0, new Date().getMonth() + 1);
  }, [leads]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 font-medium italic">Generating insights...</p>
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
              Business Intelligence
            </span>
          </div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">Reports & Analytics</h2>
          <p className="text-sm text-gray-400 font-medium">Data-driven insights into your sales funnel</p>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-300 px-5 py-2.5 rounded-xl font-bold hover:bg-gray-50 transition-all shadow-sm"
          >
            <Download size={18} />
            Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-3 bg-gray-900 dark:bg-gray-800 text-white px-5 py-2.5 rounded-xl font-bold hover:opacity-90 transition-all"
          >
            <FileText size={18} />
            Print Report
          </button>
        </div>
      </div>

      {/* CORE METRICS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Conversion Rate', value: `${Math.round((leads.filter(l => l.status === 'CONFIRMED').length / (leads.length || 1)) * 100)}%`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
          { label: 'Avg Ticket Size', value: `₹${Math.round((leads.reduce((a, b) => a + Number(b.budget || 0), 0) / (leads.length || 1)) / 1000)}k`, icon: Layers, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
          { label: 'Funnel Velocity', value: '4.2d', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { label: 'Active Leads', value: leads.filter(l => l.status !== 'CONFIRMED' && l.status !== 'LOST').length, icon: Activity, color: 'text-rose-600', bg: 'bg-rose-50 dark:bg-rose-900/20' },
        ].map((s, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between gap-4">
            <div className={`w-12 h-12 rounded-xl ${s.bg} flex items-center justify-center ${s.color}`}>
              <s.icon size={22} />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{s.value}</p>
              <p className="text-[10px] font-black text-gray-400  tracking-widest">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ANALYTICS TABS */}
      <div className="flex bg-white dark:bg-gray-900 rounded-2xl p-1.5 border border-gray-100 dark:border-gray-800 shadow-sm gap-2 overflow-x-auto no-scrollbar">
        {REPORT_TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-black transition-all duration-300 whitespace-nowrap ${activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 dark:shadow-none'
                : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-600'
              }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm">
        {activeTab === 'conversion' && (
          <div className="space-y-10">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-gray-900 dark:text-white  tracking-tight">Lead Funnel Distribution</h3>
              <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">Status-wise Analysis</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10">
              {conversionData.map(d => (
                <BarRow key={d.status} label={d.status.replace(/_/g, ' ')} count={d.count} color={d.color} pct={d.pct} subtext="Global leads count" />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'executive' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-gray-900 dark:text-white  tracking-tight">Executive Performance</h3>
              <p className="text-xs font-bold text-gray-400">Conversion Leaderboard</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-50 dark:border-gray-800">
                    <th className="pb-4 text-[10px] font-black text-gray-400  tracking-widest">Executive</th>
                    <th className="pb-4 text-[10px] font-black text-gray-400  tracking-widest text-center">Total</th>
                    <th className="pb-4 text-[10px] font-black text-gray-400  tracking-widest text-center">Confirmed</th>
                    <th className="pb-4 text-[10px] font-black text-gray-400  tracking-widest text-center">Pending</th>
                    <th className="pb-4 text-[10px] font-black text-gray-400  tracking-widest text-right">Conversion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                  {executiveData.map((e, idx) => (
                    <tr key={idx} className="group hover:bg-gray-50/50 transition-colors">
                      <td className="py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 font-bold text-xs">{e.name[0]}</div>
                          <span className="font-bold text-gray-700 dark:text-gray-300">{e.name}</span>
                        </div>
                      </td>
                      <td className="py-5 text-center font-bold text-gray-500">{e.total}</td>
                      <td className="py-5 text-center font-black text-emerald-600">{e.confirmed}</td>
                      <td className="py-5 text-center font-bold text-amber-600">{e.pending}</td>
                      <td className="py-5 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <div className="w-24 bg-gray-100 dark:bg-gray-800 h-2 rounded-full overflow-hidden">
                            <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${e.rate}%` }} />
                          </div>
                          <span className="font-black text-indigo-600 text-sm">{e.rate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'source' && (
          <div className="space-y-10">
            <h3 className="text-xl font-black text-gray-900 dark:text-white  tracking-tight">Inbound Channels</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10">
              {sourceData.map((s, i) => (
                <BarRow key={i} label={s.source} count={s.count} color={s.color} pct={s.pct} subtext="Lead acquisition source" />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'destination' && (
          <div className="space-y-10">
            <h3 className="text-xl font-black text-gray-900 dark:text-white  tracking-tight">Top Trending Destinations</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10">
              {destinationData.map((d, i) => (
                <BarRow key={i} label={d.dest} count={d.count} color="bg-indigo-600" pct={d.pct} subtext="Market demand" />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'monthly' && (
          <div className="space-y-10">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-gray-900 dark:text-white  tracking-tight">Monthly Growth Trends</h3>
              <p className="text-xs font-bold text-gray-400">Last 12 Months</p>
            </div>
            <div className="flex items-end justify-between h-64 gap-2 pt-10">
              {monthlyData.map((m, i) => {
                const max = Math.max(...monthlyData.map(x => x.leads), 1);
                const leadsPct = (m.leads / max) * 100;
                const confirmedPct = (m.confirmed / max) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-4 group">
                    <div className="w-full flex justify-center gap-1 h-full items-end">
                      <div className="w-4 bg-indigo-100 dark:bg-indigo-900/30 rounded-t-lg group-hover:bg-indigo-200 transition-all relative" style={{ height: `${leadsPct}%` }}>
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 text-[10px] font-black text-gray-400 transition-opacity">{m.leads}</div>
                      </div>
                      <div className="w-4 bg-indigo-600 rounded-t-lg relative" style={{ height: `${confirmedPct}%` }}>
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 text-[10px] font-black text-indigo-600 transition-opacity">{m.confirmed}</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-black text-gray-400  tracking-widest">{m.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
