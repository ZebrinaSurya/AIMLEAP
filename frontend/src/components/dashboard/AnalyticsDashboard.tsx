import React from 'react';
import {
  Users,
  DollarSign,
  TrendingUp,
  Award,
  Clock,
  Briefcase,
  ArrowUpRight,
  Filter,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import { AnalyticsData, Lead } from '../../types';
import { formatCurrency, formatDate, STATUS_CONFIG } from '../../utils/formatters';
import { StatusBadge } from '../common/Badge';

interface DashboardProps {
  analytics: AnalyticsData | null;
  loading: boolean;
  onSelectLead: (lead: Lead) => void;
  onViewAllLeads: () => void;
}

export const AnalyticsDashboard: React.FC<DashboardProps> = ({
  analytics,
  loading,
  onSelectLead,
  onViewAllLeads,
}) => {
  if (loading || !analytics) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200 h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 h-80 lg:col-span-2" />
          <div className="bg-white rounded-2xl p-6 border border-slate-200 h-80" />
        </div>
      </div>
    );
  }

  // Format data for Status Distribution Chart
  const statusColors: Record<string, string> = {
    new: '#3b82f6',
    contacted: '#8b5cf6',
    in_progress: '#f59e0b',
    qualified: '#06b6d4',
    converted: '#10b981',
    lost: '#f43f5e',
  };

  const statusPieData = Object.entries(analytics.by_status)
    .filter(([_, count]) => count > 0)
    .map(([statusKey, count]) => ({
      name: STATUS_CONFIG[statusKey as keyof typeof STATUS_CONFIG]?.label || statusKey,
      rawKey: statusKey,
      value: count,
      color: statusColors[statusKey] || '#64748b',
    }));

  const activeInPipeline =
    (analytics.by_status.contacted || 0) +
    (analytics.by_status.in_progress || 0) +
    (analytics.by_status.qualified || 0);

  return (
    <div className="space-y-8">
      {/* Top Welcome & KPI Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Lead Performance &amp; Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">
          Real-time pipeline metrics aggregated directly from the WordPress REST API backend.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Leads */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Leads</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{analytics.total_leads}</span>
            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center">
              Active
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            <strong className="text-slate-700">{analytics.by_status.new || 0} new</strong> awaiting initial contact
          </p>
        </div>

        {/* Pipeline Value */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Pipeline Value</span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">
              {formatCurrency(analytics.total_pipeline_value)}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Weighted across {analytics.total_leads} client inquiries
          </p>
        </div>

        {/* Active In-Progress */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">In Negotiation</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{activeInPipeline}</span>
            <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
              In Pipeline
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Contacted, In Progress &amp; Qualified leads
          </p>
        </div>

        {/* Conversion Rate */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Win / Conversion Rate</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-600">{analytics.conversion_rate}%</span>
            <span className="text-xs font-semibold text-slate-700">
              ({analytics.by_status.converted || 0} won)
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            <strong className="text-emerald-700 font-semibold">{formatCurrency(analytics.converted_value)}</strong> closed revenue
          </p>
        </div>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Trend Chart */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Monthly Inbound Trend &amp; Conversions</h3>
              <p className="text-xs text-slate-500">Volume of new leads captured versus deals won</p>
            </div>
            <span className="text-xs text-indigo-700 bg-indigo-50 font-semibold px-2.5 py-1 rounded-lg border border-indigo-100 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> 30-Day Trend
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.monthly_trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="leads" name="Total Inbound Leads" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={26} />
                <Bar dataKey="converted" name="Converted / Won" fill="#10b981" radius={[6, 6, 0, 0]} barSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Status Distribution Pie */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Lead Status Distribution</h3>
            <p className="text-xs text-slate-500">Current allocation across lifecycle stages</p>
          </div>

          <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={88}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '12px',
                    border: 'none',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Total Count Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-extrabold text-slate-900">{analytics.total_leads}</span>
              <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Total</span>
            </div>
          </div>

          {/* Mini Legend */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            {statusPieData.slice(0, 4).map((item) => (
              <div key={item.rawKey} className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                <span className="truncate">{item.name}</span>
                <span className="font-bold text-slate-900 ml-auto">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Services Breakdown & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Services Demand Breakdown */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Service Inquiries</h3>
            </div>
            <span className="text-xs text-slate-500">{analytics.services_breakdown.length} offerings</span>
          </div>

          <div className="space-y-4">
            {analytics.services_breakdown.map((srv, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-800 truncate pr-2">{srv.name}</span>
                  <span className="text-slate-500 font-medium">
                    {srv.count} {srv.count === 1 ? 'lead' : 'leads'} ({srv.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                    style={{ width: `${Math.max(5, srv.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Inbound Leads Feed */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Recent Inbound Activity</h3>
              <p className="text-xs text-slate-500">Latest leads captured from the website and channels</p>
            </div>
            <button
              onClick={onViewAllLeads}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition"
            >
              View All Leads &rarr;
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {analytics.recent_leads.map((lead) => (
              <div
                key={lead.id}
                onClick={() => onSelectLead(lead)}
                className="py-3 px-3 -mx-3 rounded-xl hover:bg-slate-50/80 cursor-pointer transition flex items-center justify-between gap-4 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-100 to-indigo-50 border border-indigo-200 text-indigo-700 font-bold flex items-center justify-center flex-shrink-0 text-sm">
                    {lead.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900 group-hover:text-indigo-600 transition truncate">
                      {lead.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {lead.company ? `${lead.company} • ` : ''}
                      {lead.service_name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <StatusBadge status={lead.status} />
                  <span className="text-xs font-bold text-slate-800 hidden sm:inline">
                    {formatCurrency(lead.estimated_value)}
                  </span>
                  <span className="text-[11px] text-slate-400 hidden md:inline">
                    {formatDate(lead.created_at)}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
