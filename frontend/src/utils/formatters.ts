import { LeadStatus } from '../types';

export const formatCurrency = (val: number | string | undefined | null): string => {
  const num = typeof val === 'string' ? parseFloat(val) : Number(val);
  if (isNaN(num)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDate = (dateStr: string | undefined): string => {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateStr;
  }
};

export const formatDateTime = (dateStr: string | undefined): string => {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(d);
  } catch {
    return dateStr;
  }
};

export interface StatusMeta {
  label: string;
  badgeClass: string;
  dotColor: string;
  bgLight: string;
}

export const STATUS_CONFIG: Record<LeadStatus, StatusMeta> = {
  new: {
    label: 'New Lead',
    badgeClass: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
    dotColor: 'bg-blue-500',
    bgLight: '#eff6ff',
  },
  contacted: {
    label: 'Contacted',
    badgeClass: 'bg-purple-50 text-purple-700 ring-1 ring-inset ring-purple-600/20',
    dotColor: 'bg-purple-500',
    bgLight: '#faf5ff',
  },
  in_progress: {
    label: 'In Progress',
    badgeClass: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
    dotColor: 'bg-amber-500',
    bgLight: '#fffbeb',
  },
  qualified: {
    label: 'Qualified',
    badgeClass: 'bg-cyan-50 text-cyan-700 ring-1 ring-inset ring-cyan-600/20',
    dotColor: 'bg-cyan-500',
    bgLight: '#ecfeff',
  },
  converted: {
    label: 'Converted',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    dotColor: 'bg-emerald-500',
    bgLight: '#ecfdf5',
  },
  lost: {
    label: 'Lost',
    badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
    dotColor: 'bg-rose-500',
    bgLight: '#fff1f2',
  },
};

export const exportLeadsToCSV = (leads: Array<Record<string, unknown>>) => {
  if (!leads.length) return;
  const headers = ['ID', 'Name', 'Email', 'Phone', 'Company', 'Service', 'Status', 'Estimated Value', 'Source', 'Created At'];
  const rows = leads.map(l => [
    l.id,
    `"${(l.name as string || '').replace(/"/g, '""')}"`,
    `"${l.email || ''}"`,
    `"${l.phone || ''}"`,
    `"${(l.company as string || '').replace(/"/g, '""')}"`,
    `"${(l.service_name as string || '').replace(/"/g, '""')}"`,
    l.status,
    l.estimated_value,
    l.source,
    `"${l.created_at || ''}"`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `leads_export_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
