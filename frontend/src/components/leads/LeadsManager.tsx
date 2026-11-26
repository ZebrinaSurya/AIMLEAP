import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Filter,
  Plus,
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Mail,
  Building,
  Calendar,
  X,
  ExternalLink,
} from 'lucide-react';
import { Lead, LeadFilterParams, LeadStatus, Service } from '../../types';
import { formatCurrency, formatDate, exportLeadsToCSV } from '../../utils/formatters';
import { StatusBadge } from '../common/Badge';
import { TableSkeleton } from '../common/Spinner';
import { EmptyState } from '../common/EmptyState';

interface LeadsManagerProps {
  leads: Lead[];
  total: number;
  totalPages: number;
  loading: boolean;
  filters: LeadFilterParams;
  onFilterChange: (newFilters: Partial<LeadFilterParams>) => void;
  services: Service[];
  onSelectLead: (lead: Lead) => void;
  onOpenCreateModal: () => void;
}

export const LeadsManager: React.FC<LeadsManagerProps> = ({
  leads,
  total,
  totalPages,
  loading,
  filters,
  onFilterChange,
  services,
  onSelectLead,
  onOpenCreateModal,
}) => {
  const [searchInput, setSearchInput] = useState(filters.search || '');

  // Debounced search
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchInput !== (filters.search || '')) {
        onFilterChange({ search: searchInput, page: 1 });
      }
    }, 350);
    return () => clearTimeout(handler);
  }, [searchInput, filters.search, onFilterChange]);

  const statusTabs: { key: string; label: string }[] = [
    { key: 'all', label: 'All Leads' },
    { key: 'new', label: 'New' },
    { key: 'contacted', label: 'Contacted' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'qualified', label: 'Qualified' },
    { key: 'converted', label: 'Converted' },
    { key: 'lost', label: 'Lost' },
  ];

  const handleStatusTab = (st: string) => {
    onFilterChange({ status: st, page: 1 });
  };

  const handleServiceFilter = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ service_id: e.target.value, page: 1 });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    const [orderby, order] = val.split(':') as [LeadFilterParams['orderby'], LeadFilterParams['order']];
    onFilterChange({ orderby, order, page: 1 });
  };

  const currentPage = filters.page || 1;
  const perPage = filters.per_page || 10;
  const startItem = total === 0 ? 0 : (currentPage - 1) * perPage + 1;
  const endItem = Math.min(currentPage * perPage, total);

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Leads Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse, filter, and advance prospective clients through the sales funnel.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => exportLeadsToCSV(leads as unknown as Array<Record<string, unknown>>)}
            disabled={leads.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition shadow-sm disabled:opacity-50"
            title="Download CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          <button
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition shadow-md shadow-indigo-100"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* Filter Chips / Status Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {statusTabs.map((tab) => {
          const isActive = (filters.status || 'all') === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => handleStatusTab(tab.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search & Filter Controls Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search leads by name, email, company..."
            className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-400"
          />
          {searchInput && (
            <button
              onClick={() => setSearchInput('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dropdown Filters & Sorting */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          {/* Service Filter */}
          <select
            value={filters.service_id || 'all'}
            onChange={handleServiceFilter}
            className="flex-1 md:flex-none text-xs rounded-xl border border-slate-300 px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Services</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>

          {/* Sort By */}
          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            <select
              value={`${filters.orderby || 'date'}:${filters.order || 'desc'}`}
              onChange={handleSortChange}
              className="text-xs rounded-xl border border-slate-300 px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="date:desc">Newest First</option>
              <option value="date:asc">Oldest First</option>
              <option value="value:desc">Value: High to Low</option>
              <option value="value:asc">Value: Low to High</option>
              <option value="name:asc">Name: A to Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Leads Table Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <TableSkeleton rows={perPage} />
        ) : leads.length === 0 ? (
          <EmptyState
            title="No Leads Found"
            description={
              searchInput || filters.status || filters.service_id
                ? 'Try broadening your search criteria or resetting filters.'
                : 'There are currently no leads in the system.'
            }
            actionLabel={searchInput || filters.status ? 'Clear Filters' : 'Add First Lead'}
            onAction={
              searchInput || filters.status
                ? () => {
                    setSearchInput('');
                    onFilterChange({ search: '', status: 'all', service_id: 'all', page: 1 });
                  }
                : onOpenCreateModal
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6">Lead / Contact</th>
                  <th className="py-3.5 px-6 hidden sm:table-cell">Company</th>
                  <th className="py-3.5 px-6 hidden md:table-cell">Service Requested</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6">Est. Value</th>
                  <th className="py-3.5 px-6 hidden lg:table-cell">Date</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {leads.map((lead) => (
                  <tr
                    key={lead.id}
                    onClick={() => onSelectLead(lead)}
                    className="hover:bg-slate-50/80 transition cursor-pointer group"
                  >
                    {/* Name & Contact */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-100 to-indigo-50 border border-indigo-200 text-indigo-700 font-bold flex items-center justify-center text-xs flex-shrink-0">
                          {lead.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 group-hover:text-indigo-600 transition truncate">
                            {lead.name}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{lead.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Company */}
                    <td className="py-4 px-6 hidden sm:table-cell text-slate-600 text-xs">
                      {lead.company || <span className="text-slate-400 italic">—</span>}
                    </td>

                    {/* Service */}
                    <td className="py-4 px-6 hidden md:table-cell">
                      <span className="text-xs font-medium text-slate-800 line-clamp-1 max-w-[180px]">
                        {lead.service_name}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-6">
                      <StatusBadge status={lead.status} />
                    </td>

                    {/* Value */}
                    <td className="py-4 px-6 font-bold text-slate-900 text-xs">
                      {formatCurrency(lead.estimated_value)}
                    </td>

                    {/* Inbound Date */}
                    <td className="py-4 px-6 hidden lg:table-cell text-xs text-slate-500">
                      {formatDate(lead.created_at)}
                    </td>

                    {/* Action */}
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectLead(lead);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition"
                        title="View Details"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!loading && total > 0 && (
          <div className="border-t border-slate-100 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div>
              Showing <strong className="text-slate-800">{startItem}</strong> to{' '}
              <strong className="text-slate-800">{endItem}</strong> of{' '}
              <strong className="text-slate-800">{total}</strong> leads
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onFilterChange({ page: currentPage - 1 })}
                disabled={currentPage <= 1}
                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white transition"
                aria-label="Previous Page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="font-semibold text-slate-700 px-2">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => onFilterChange({ page: currentPage + 1 })}
                disabled={currentPage >= totalPages}
                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white transition"
                aria-label="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
