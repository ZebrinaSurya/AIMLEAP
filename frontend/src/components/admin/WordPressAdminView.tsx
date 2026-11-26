import React, { useState } from 'react';
import {
  FileText,
  Users,
  Layers,
  Settings,
  Database,
  ExternalLink,
  ChevronRight,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Briefcase,
  ArrowLeft,
  Server,
  HelpCircle,
  Trash2,
} from 'lucide-react';
import { Lead, Service, AnalyticsData, LeadStatus } from '../../types';
import { formatCurrency, formatDate, STATUS_CONFIG } from '../../utils/formatters';
import { StatusBadge } from '../common/Badge';
import { useConfig } from '../../context/ConfigContext';
import { useToast } from '../../context/ToastContext';

interface WordPressAdminViewProps {
  leads: Lead[];
  services: Service[];
  analytics: AnalyticsData | null;
  onUpdateLeadStatus: (id: number, status: LeadStatus) => Promise<void>;
  onAddLeadNote: (id: number, note: string) => Promise<void>;
  onSaveService: (data: Partial<Service>) => Promise<void>;
  onDeleteService: (id: number) => Promise<void>;
  onDeleteLead: (id: number) => Promise<void>;
  onRefreshData: () => void;
  onClose: () => void;
}

export const WordPressAdminView: React.FC<WordPressAdminViewProps> = ({
  leads,
  services,
  analytics,
  onUpdateLeadStatus,
  onAddLeadNote,
  onSaveService,
  onDeleteService,
  onDeleteLead,
  onRefreshData,
  onClose,
}) => {
  const [currentSubmenu, setCurrentSubmenu] = useState<'overview' | 'leads' | 'services' | 'settings'>('overview');
  const [selectedLeadForEdit, setSelectedLeadForEdit] = useState<Lead | null>(null);
  const [leadStatusEdit, setLeadStatusEdit] = useState<LeadStatus>('new');
  const [leadValueEdit, setLeadValueEdit] = useState<number>(0);
  const [newNoteText, setNewNoteText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Service CRUD state
  const [selectedServiceForEdit, setSelectedServiceForEdit] = useState<Service | null>(null);
  const [isCreatingService, setIsCreatingService] = useState(false);
  const [serviceTitleEdit, setServiceTitleEdit] = useState('');
  const [servicePriceEdit, setServicePriceEdit] = useState<number>(4500);
  const [serviceBillingEdit, setServiceBillingEdit] = useState<'one_time' | 'monthly' | 'hourly' | 'fixed'>('fixed');
  const [serviceCategoryEdit, setServiceCategoryEdit] = useState('Web Development');
  const [serviceStatusEdit, setServiceStatusEdit] = useState<'active' | 'inactive'>('active');
  const [serviceDeliveryEdit, setServiceDeliveryEdit] = useState<number>(14);
  const [serviceDescriptionEdit, setServiceDescriptionEdit] = useState('');
  const [serviceFeaturesEdit, setServiceFeaturesEdit] = useState<string[]>([]);
  const [newFeatureInput, setNewFeatureInput] = useState('');
  const [isSavingService, setIsSavingService] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Settings screen state
  const [adminEmail, setAdminEmail] = useState('admin@leadsystem.local');
  const [defaultCurrency, setDefaultCurrency] = useState('USD ($)');
  const [defaultStatus, setDefaultStatus] = useState<LeadStatus>('new');
  const [enablePublicApi, setEnablePublicApi] = useState(true);
  const [enableHoneypot, setEnableHoneypot] = useState(true);
  const [corsOrigins, setCorsOrigins] = useState('http://localhost:5173, http://localhost:3000');
  const [emailSubject, setEmailSubject] = useState('New Inbound Lead Received - [Lead Name]');
  const [settingsSavedNotice, setSettingsSavedNotice] = useState(false);

  const { apiUrl, isMockMode, resetToDefaults } = useConfig();
  const { success, error, info } = useToast();

  const handleEditLeadClick = (lead: Lead) => {
    setSelectedLeadForEdit(lead);
    setLeadStatusEdit(lead.status);
    setLeadValueEdit(lead.estimated_value);
    setNewNoteText('');
  };

  const handleDeleteLeadClick = async (lead: Lead) => {
    if (!window.confirm(`Are you sure you want to move lead "${lead.name}" to Trash?`)) {
      return;
    }
    try {
      await onDeleteLead(lead.id);
      success('Lead Deleted', `Lead "${lead.name}" moved to Trash.`);
      if (selectedLeadForEdit?.id === lead.id) {
        setSelectedLeadForEdit(null);
      }
      onRefreshData();
    } catch {
      error('Delete Failed', 'Could not delete lead.');
    }
  };

  const handleSaveLeadMetabox = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeadForEdit) return;

    try {
      setIsSaving(true);
      if (leadStatusEdit !== selectedLeadForEdit.status) {
        await onUpdateLeadStatus(selectedLeadForEdit.id, leadStatusEdit);
      }
      if (newNoteText.trim()) {
        await onAddLeadNote(selectedLeadForEdit.id, newNoteText.trim());
        setNewNoteText('');
      }
      success('Post Updated', 'Lead metadata saved to WordPress custom fields.');
      onRefreshData();
    } catch {
      error('Error', 'Failed to save meta fields.');
    } finally {
      setIsSaving(false);
    }
  };

  // Service CRUD handlers
  const handleCreateServiceClick = () => {
    setSelectedServiceForEdit(null);
    setIsCreatingService(true);
    setServiceTitleEdit('');
    setServicePriceEdit(4500);
    setServiceBillingEdit('fixed');
    setServiceCategoryEdit('Web Development');
    setServiceStatusEdit('active');
    setServiceDeliveryEdit(14);
    setServiceDescriptionEdit('');
    setServiceFeaturesEdit(['Responsive Web Design', 'REST API Integration', 'Quality Assurance & Testing']);
    setNewFeatureInput('');
  };

  const handleEditServiceClick = (svc: Service) => {
    setSelectedServiceForEdit(svc);
    setIsCreatingService(false);
    setServiceTitleEdit(svc.title);
    setServicePriceEdit(svc.price);
    setServiceBillingEdit(svc.billing_type);
    setServiceCategoryEdit(svc.category);
    setServiceStatusEdit(svc.status);
    setServiceDeliveryEdit(svc.delivery_days);
    setServiceDescriptionEdit(svc.description || '');
    setServiceFeaturesEdit(svc.features || []);
    setNewFeatureInput('');
  };

  const handleDeleteServiceClick = async (svc: Service) => {
    if (!window.confirm(`Are you sure you want to delete service "${svc.title}"?`)) {
      return;
    }
    try {
      await onDeleteService(svc.id);
      success('Service Deleted', `Service "${svc.title}" removed.`);
      if (selectedServiceForEdit?.id === svc.id) {
        setSelectedServiceForEdit(null);
        setIsCreatingService(false);
      }
      onRefreshData();
    } catch {
      error('Delete Failed', 'Could not delete service.');
    }
  };

  const handleSaveServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceTitleEdit.trim()) {
      error('Validation', 'Please provide a service title.');
      return;
    }

    try {
      setIsSavingService(true);
      await onSaveService({
        id: selectedServiceForEdit ? selectedServiceForEdit.id : undefined,
        title: serviceTitleEdit.trim(),
        description: serviceDescriptionEdit.trim(),
        price: Number(servicePriceEdit) || 0,
        billing_type: serviceBillingEdit,
        category: serviceCategoryEdit,
        status: serviceStatusEdit,
        delivery_days: Number(serviceDeliveryEdit) || 14,
        features: serviceFeaturesEdit,
      });

      success(
        selectedServiceForEdit ? 'Service Updated' : 'Service Published',
        `Service "${serviceTitleEdit}" saved to WordPress.`
      );
      setSelectedServiceForEdit(null);
      setIsCreatingService(false);
      onRefreshData();
    } catch {
      error('Save Failed', 'Failed to save service.');
    } finally {
      setIsSavingService(false);
    }
  };

  const handleAddFeatureItem = () => {
    if (!newFeatureInput.trim()) return;
    setServiceFeaturesEdit([...serviceFeaturesEdit, newFeatureInput.trim()]);
    setNewFeatureInput('');
  };

  const handleRemoveFeatureItem = (idx: number) => {
    setServiceFeaturesEdit(serviceFeaturesEdit.filter((_, i) => i !== idx));
  };

  const filteredLeads = leads.filter((l) => {
    const matchStatus = statusFilter === 'all' || l.status === statusFilter;
    const matchSearch =
      !searchQuery ||
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.company.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="fixed inset-0 z-50 bg-[#f0f0f1] text-[#2c3338] font-sans flex flex-col overflow-hidden animate-fade-in">
      {/* WordPress Top Admin Bar */}
      <div className="bg-[#1d2327] text-[#c3c4c7] h-8 flex items-center justify-between px-3 text-xs select-none border-b border-[#2c3338] flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 font-bold text-white hover:text-[#72aee6] cursor-pointer">
            <span className="w-4 h-4 rounded-full bg-[#2271b1] text-white flex items-center justify-center text-[10px] font-black">
              W
            </span>
            <span>WordPress Admin</span>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <span className="text-[#a7aaad]">Lead Management System v1.0.0</span>
            <span className="text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded text-[10px] font-mono border border-emerald-800/40">
              REST API Active (/lead-management/v1)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 bg-[#2271b1] hover:bg-[#135e96] text-white px-2.5 py-1 rounded text-xs font-semibold transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to React Dashboard</span>
          </button>
        </div>
      </div>

      {/* Main WordPress Layout (Sidebar + Content) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left WP-Admin Sidebar */}
        <aside className="w-52 bg-[#1d2327] text-[#a7aaad] flex-shrink-0 flex flex-col justify-between overflow-y-auto select-none border-r border-[#2c3338]">
          <div className="py-2">
            <div className="px-4 py-2 text-[11px] font-bold text-[#c3c4c7] uppercase tracking-wider">
              Administration
            </div>

            <div className="space-y-0.5">
              <div
                onClick={() => {
                  setSelectedLeadForEdit(null);
                  setSelectedServiceForEdit(null);
                  setIsCreatingService(false);
                  setCurrentSubmenu('overview');
                }}
                className={`flex items-center gap-3 px-4 py-2.5 text-xs font-semibold cursor-pointer transition ${
                  currentSubmenu === 'overview' && !selectedLeadForEdit && !selectedServiceForEdit && !isCreatingService
                    ? 'bg-[#2271b1] text-white'
                    : 'text-[#c3c4c7] hover:bg-[#135e96]/30 hover:text-white'
                }`}
              >
                <Database className="w-4 h-4 text-[#72aee6]" />
                <span>LMS Overview</span>
              </div>

              <div
                onClick={() => {
                  setSelectedLeadForEdit(null);
                  setSelectedServiceForEdit(null);
                  setIsCreatingService(false);
                  setCurrentSubmenu('leads');
                }}
                className={`flex items-center gap-3 px-4 py-2.5 text-xs font-semibold cursor-pointer transition ${
                  currentSubmenu === 'leads' || selectedLeadForEdit
                    ? 'bg-[#2271b1] text-white'
                    : 'text-[#c3c4c7] hover:bg-[#135e96]/30 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4 text-[#72aee6]" />
                <span>All Leads ({leads.length})</span>
              </div>

              <div
                onClick={() => {
                  setSelectedLeadForEdit(null);
                  setSelectedServiceForEdit(null);
                  setIsCreatingService(false);
                  setCurrentSubmenu('services');
                }}
                className={`flex items-center gap-3 px-4 py-2.5 text-xs font-semibold cursor-pointer transition ${
                  currentSubmenu === 'services' || selectedServiceForEdit || isCreatingService
                    ? 'bg-[#2271b1] text-white'
                    : 'text-[#c3c4c7] hover:bg-[#135e96]/30 hover:text-white'
                }`}
              >
                <Layers className="w-4 h-4 text-[#72aee6]" />
                <span>All Services ({services.length})</span>
              </div>

              <div
                onClick={() => {
                  setSelectedLeadForEdit(null);
                  setSelectedServiceForEdit(null);
                  setIsCreatingService(false);
                  setCurrentSubmenu('settings');
                }}
                className={`flex items-center gap-3 px-4 py-2.5 text-xs font-semibold cursor-pointer transition ${
                  currentSubmenu === 'settings' && !selectedLeadForEdit && !selectedServiceForEdit && !isCreatingService
                    ? 'bg-[#2271b1] text-white'
                    : 'text-[#c3c4c7] hover:bg-[#135e96]/30 hover:text-white'
                }`}
              >
                <Settings className="w-4 h-4 text-[#72aee6]" />
                <span>API &amp; Settings</span>
              </div>
            </div>

            {/* Standard WP Dummy Menus for Realism */}
            <div className="mt-4 pt-4 border-t border-[#2c3338] px-4 space-y-2 text-[11px] text-[#8c8f94]">
              <div className="flex items-center gap-2 opacity-60">
                <FileText className="w-3.5 h-3.5" /> Posts
              </div>
              <div className="flex items-center gap-2 opacity-60">
                <Briefcase className="w-3.5 h-3.5" /> Media
              </div>
              <div className="flex items-center gap-2 opacity-60">
                <Users className="w-3.5 h-3.5" /> Users
              </div>
              <div className="flex items-center gap-2 opacity-60">
                <Settings className="w-3.5 h-3.5" /> Plugins
              </div>
            </div>
          </div>

          <div className="p-3 border-t border-[#2c3338] text-[10px] text-[#8c8f94] text-center">
            WP 6.4 + Headless React
          </div>
        </aside>

        {/* Right Content Area */}
        <main className="flex-1 bg-[#f0f0f1] p-6 overflow-y-auto">
          {/* 1. OVERVIEW SCREEN */}
          {currentSubmenu === 'overview' && !selectedLeadForEdit && (
            <div className="space-y-6 max-w-5xl">
              <div>
                <h1 className="text-2xl font-normal text-[#1d2327]">
                  Lead Management System — Backend Console
                </h1>
                <p className="text-xs text-[#50575e] mt-1">
                  WordPress Administration interface for Custom Post Types (<code>lms_lead</code>, <code>lms_service</code>) and custom REST API endpoints.
                </p>
              </div>

              {/* Status Alert */}
              <div className="bg-white border-l-4 border-[#2271b1] p-4 shadow-sm flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-bold text-sm text-[#1d2327]">Headless WordPress Integration Active</h3>
                  <p className="text-xs text-[#50575e] mt-1">
                    Your companion React dashboard communicates with this WordPress engine via REST routes under{' '}
                    <code>/wp-json/lead-management/v1/</code>.
                  </p>
                </div>
                <button
                  onClick={async () => {
                    await resetToDefaults();
                    onRefreshData();
                    success('Seeded', 'Sample leads and services refreshed.');
                  }}
                  className="px-3 py-1.5 bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-semibold rounded shadow-sm flex-shrink-0"
                >
                  Seed Demo Data
                </button>
              </div>

              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-white p-4 border border-[#c3c4c7] shadow-sm">
                  <span className="text-[11px] uppercase font-bold text-[#646970]">Total Inbound Leads</span>
                  <div className="text-2xl font-bold text-[#1d2327] mt-1">{leads.length}</div>
                </div>
                <div className="bg-white p-4 border border-[#c3c4c7] shadow-sm">
                  <span className="text-[11px] uppercase font-bold text-[#646970]">New / Uncontacted</span>
                  <div className="text-2xl font-bold text-[#2271b1] mt-1">
                    {leads.filter((l) => l.status === 'new').length}
                  </div>
                </div>
                <div className="bg-white p-4 border border-[#c3c4c7] shadow-sm">
                  <span className="text-[11px] uppercase font-bold text-[#646970]">Converted / Won</span>
                  <div className="text-2xl font-bold text-emerald-600 mt-1">
                    {leads.filter((l) => l.status === 'converted').length}
                  </div>
                </div>
                <div className="bg-white p-4 border border-[#c3c4c7] shadow-sm">
                  <span className="text-[11px] uppercase font-bold text-[#646970]">Pipeline Value</span>
                  <div className="text-2xl font-bold text-[#1d2327] mt-1">
                    {formatCurrency(leads.reduce((acc, l) => acc + (l.estimated_value || 0), 0))}
                  </div>
                </div>
              </div>

              {/* Quick Jump Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white p-5 border border-[#c3c4c7] shadow-sm">
                  <h3 className="font-bold text-sm text-[#1d2327] flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#2271b1]" />
                    <span>Manage Leads (Custom Post Type)</span>
                  </h3>
                  <p className="text-xs text-[#50575e] mt-1">
                    View list table with custom columns, status color tags, deal values, and meta box editor.
                  </p>
                  <button
                    onClick={() => setCurrentSubmenu('leads')}
                    className="mt-4 px-3 py-1.5 bg-[#f6f7f7] hover:bg-[#f0f0f1] text-[#2271b1] border border-[#2271b1] text-xs font-semibold rounded"
                  >
                    View All Leads &rarr;
                  </button>
                </div>

                <div className="bg-white p-5 border border-[#c3c4c7] shadow-sm">
                  <h3 className="font-bold text-sm text-[#1d2327] flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#2271b1]" />
                    <span>Manage Services (Custom Post Type)</span>
                  </h3>
                  <p className="text-xs text-[#50575e] mt-1">
                    Configure service offerings, base pricing, billing cycles, and feature deliverables.
                  </p>
                  <button
                    onClick={() => setCurrentSubmenu('services')}
                    className="mt-4 px-3 py-1.5 bg-[#f6f7f7] hover:bg-[#f0f0f1] text-[#2271b1] border border-[#2271b1] text-xs font-semibold rounded"
                  >
                    View All Services &rarr;
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. LEADS TABLE (edit.php?post_type=lms_lead) */}
          {currentSubmenu === 'leads' && !selectedLeadForEdit && (
            <div className="space-y-4 max-w-6xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-normal text-[#1d2327]">Leads</h1>
                  <span className="text-xs bg-white border border-[#c3c4c7] px-2 py-0.5 rounded text-[#50575e]">
                    Post Type: <code>lms_lead</code>
                  </span>
                </div>
              </div>

              {/* Filter and Search Bar in WP Style */}
              <div className="bg-white p-3 border border-[#c3c4c7] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border border-[#8c8f94] rounded px-2.5 py-1 text-xs bg-white text-[#2c3338] focus:border-[#2271b1]"
                  >
                    <option value="all">All Statuses ({leads.length})</option>
                    <option value="new">New ({leads.filter((l) => l.status === 'new').length})</option>
                    <option value="contacted">Contacted ({leads.filter((l) => l.status === 'contacted').length})</option>
                    <option value="in_progress">In Progress ({leads.filter((l) => l.status === 'in_progress').length})</option>
                    <option value="qualified">Qualified ({leads.filter((l) => l.status === 'qualified').length})</option>
                    <option value="converted">Converted ({leads.filter((l) => l.status === 'converted').length})</option>
                    <option value="lost">Lost ({leads.filter((l) => l.status === 'lost').length})</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <input
                    type="search"
                    placeholder="Search leads..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="border border-[#8c8f94] rounded px-3 py-1 text-xs text-[#2c3338] w-full sm:w-56 focus:border-[#2271b1]"
                  />
                </div>
              </div>

              {/* WP Post List Table */}
              <div className="bg-white border border-[#c3c4c7] shadow-sm overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#c3c4c7] bg-[#f6f7f7] text-[#2c3338] font-bold">
                      <th className="py-2.5 px-3">Lead Name (Title)</th>
                      <th className="py-2.5 px-3">Contact Details</th>
                      <th className="py-2.5 px-3">Company</th>
                      <th className="py-2.5 px-3">Service Requested</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Pipeline Value</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f0f1]">
                    {filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-[#f6f7f7] transition group">
                        <td className="py-2.5 px-3">
                          <button
                            onClick={() => handleEditLeadClick(lead)}
                            className="font-bold text-[#2271b1] hover:underline text-left block"
                          >
                            {lead.name}
                          </button>
                          <div className="flex items-center gap-1.5 text-[10px] text-[#8c8f94] mt-0.5">
                            <span>ID: {lead.id}</span>
                            <span>•</span>
                            <button
                              onClick={() => handleDeleteLeadClick(lead)}
                              className="text-[#b32d2e] hover:underline"
                            >
                              Trash
                            </button>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-[#50575e]">
                          <a href={`mailto:${lead.email}`} className="text-[#2271b1] hover:underline">
                            {lead.email}
                          </a>
                          {lead.phone && <div className="text-[11px] text-[#8c8f94]">{lead.phone}</div>}
                        </td>
                        <td className="py-2.5 px-3 text-[#2c3338]">{lead.company || '—'}</td>
                        <td className="py-2.5 px-3 font-semibold text-[#1d2327]">{lead.service_name}</td>
                        <td className="py-2.5 px-3">
                          <StatusBadge status={lead.status} />
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[#1d2327]">
                          {formatCurrency(lead.estimated_value)}
                        </td>
                        <td className="py-2.5 px-3 text-[#50575e]">{formatDate(lead.created_at)}</td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleEditLeadClick(lead)}
                              className="px-2.5 py-1 bg-[#f6f7f7] hover:bg-[#2271b1] hover:text-white border border-[#c3c4c7] rounded text-[11px] font-semibold transition"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteLeadClick(lead)}
                              className="px-2.5 py-1 bg-[#f6f7f7] hover:bg-[#b32d2e] hover:text-white text-[#b32d2e] border border-[#c3c4c7] hover:border-[#b32d2e] rounded text-[11px] font-semibold transition flex items-center gap-1"
                              title="Delete / Move to Trash"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. EDIT LEAD METABOX VIEW (post.php?post=X&action=edit) */}
          {selectedLeadForEdit && (
            <div className="space-y-4 max-w-5xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedLeadForEdit(null)}
                    className="p-1.5 rounded hover:bg-[#dcdcde] text-[#50575e]"
                    title="Back to list"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <h1 className="text-2xl font-normal text-[#1d2327]">
                    Edit Lead: <strong>{selectedLeadForEdit.name}</strong>
                  </h1>
                </div>
              </div>

              <form onSubmit={handleSaveLeadMetabox} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Left Meta Box */}
                <div className="lg:col-span-2 space-y-4">
                  {/* Lead Information Meta Box */}
                  <div className="bg-white border border-[#c3c4c7] shadow-sm">
                    <div className="px-4 py-3 border-b border-[#c3c4c7] bg-[#f6f7f7] font-bold text-sm text-[#1d2327]">
                      Lead Information &amp; Contact Details
                    </div>
                    <div className="p-4 space-y-3 text-xs">
                      <div>
                        <label className="block font-bold text-[#2c3338] mb-1">Email Address</label>
                        <input
                          type="email"
                          disabled
                          value={selectedLeadForEdit.email}
                          className="w-full border border-[#8c8f94] rounded px-3 py-1.5 bg-[#f6f7f7] text-[#50575e]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-[#2c3338] mb-1">Phone</label>
                          <input
                            type="text"
                            disabled
                            value={selectedLeadForEdit.phone || '—'}
                            className="w-full border border-[#8c8f94] rounded px-3 py-1.5 bg-[#f6f7f7] text-[#50575e]"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-[#2c3338] mb-1">Company</label>
                          <input
                            type="text"
                            disabled
                            value={selectedLeadForEdit.company || '—'}
                            className="w-full border border-[#8c8f94] rounded px-3 py-1.5 bg-[#f6f7f7] text-[#50575e]"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block font-bold text-[#2c3338] mb-1">Service Requested</label>
                        <input
                          type="text"
                          disabled
                          value={selectedLeadForEdit.service_name}
                          className="w-full border border-[#8c8f94] rounded px-3 py-1.5 bg-[#f6f7f7] text-[#50575e]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Notes & Activity History Meta Box */}
                  <div className="bg-white border border-[#c3c4c7] shadow-sm">
                    <div className="px-4 py-3 border-b border-[#c3c4c7] bg-[#f6f7f7] font-bold text-sm text-[#1d2327]">
                      Activity &amp; Internal Notes Log (<code>_lead_notes</code>)
                    </div>
                    <div className="p-4 space-y-3 text-xs">
                      <div className="max-h-48 overflow-y-auto space-y-2 border border-[#dcdcde] p-3 bg-[#f6f7f7] rounded">
                        {selectedLeadForEdit.notes && selectedLeadForEdit.notes.length > 0 ? (
                          selectedLeadForEdit.notes.map((n) => (
                            <div key={n.id} className="border-b border-[#dcdcde] pb-1.5 text-xs">
                              <span className="font-bold text-[#1d2327]">{n.author}</span>{' '}
                              <span className="text-[#8c8f94] text-[10px]">({n.date}):</span>
                              <p className="text-[#2c3338] mt-0.5">{n.content}</p>
                            </div>
                          ))
                        ) : (
                          <span className="text-[#8c8f94] italic">No notes logged yet.</span>
                        )}
                      </div>

                      <div>
                        <label className="block font-bold text-[#2c3338] mb-1">Add New Activity Note:</label>
                        <textarea
                          rows={2}
                          value={newNoteText}
                          onChange={(e) => setNewNoteText(e.target.value)}
                          placeholder="Type note to append to post meta..."
                          className="w-full border border-[#8c8f94] rounded p-2 text-xs text-[#2c3338] focus:border-[#2271b1]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Sidebar Meta Box (Status & Publish) */}
                <div className="space-y-4">
                  <div className="bg-white border border-[#c3c4c7] shadow-sm">
                    <div className="px-4 py-3 border-b border-[#c3c4c7] bg-[#f6f7f7] font-bold text-sm text-[#1d2327]">
                      Lead Status &amp; Value (Meta)
                    </div>
                    <div className="p-4 space-y-3 text-xs">
                      <div>
                        <label className="block font-bold text-[#2c3338] mb-1">Pipeline Status:</label>
                        <select
                          value={leadStatusEdit}
                          onChange={(e) => setLeadStatusEdit(e.target.value as LeadStatus)}
                          className="w-full border border-[#8c8f94] rounded px-2.5 py-1.5 bg-white text-xs font-semibold"
                        >
                          <option value="new">New Lead</option>
                          <option value="contacted">Contacted</option>
                          <option value="in_progress">In Progress</option>
                          <option value="qualified">Qualified</option>
                          <option value="converted">Converted / Won</option>
                          <option value="lost">Lost / Closed</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-[#2c3338] mb-1">Estimated Deal Value ($):</label>
                        <input
                          type="number"
                          value={leadValueEdit}
                          onChange={(e) => setLeadValueEdit(Number(e.target.value))}
                          className="w-full border border-[#8c8f94] rounded px-3 py-1.5 text-xs text-[#2c3338]"
                        />
                      </div>

                      <div className="pt-3 border-t border-[#dcdcde] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeleteLeadClick(selectedLeadForEdit)}
                          className="text-[#b32d2e] hover:underline text-xs font-semibold flex items-center gap-1"
                          title="Move to Trash"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Move to Trash</span>
                        </button>
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="px-3.5 py-1.5 bg-[#2271b1] hover:bg-[#135e96] disabled:opacity-50 text-white font-bold rounded text-xs transition shadow-sm"
                        >
                          {isSaving ? 'Updating...' : 'Update Lead Meta'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* 4. SERVICES LIST & CRUD (edit.php?post_type=lms_service) */}
          {currentSubmenu === 'services' && !selectedLeadForEdit && (
            <>
              {/* Form View: Add New or Edit Service */}
              {(isCreatingService || selectedServiceForEdit) ? (
                <div className="space-y-4 max-w-5xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          setSelectedServiceForEdit(null);
                          setIsCreatingService(false);
                        }}
                        className="p-1.5 rounded hover:bg-[#dcdcde] text-[#50575e]"
                        title="Back to services list"
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </button>
                      <h1 className="text-2xl font-normal text-[#1d2327]">
                        {selectedServiceForEdit ? (
                          <>Edit Service: <strong>{selectedServiceForEdit.title}</strong></>
                        ) : (
                          <>Add New Service</>
                        )}
                      </h1>
                    </div>
                  </div>

                  <form onSubmit={handleSaveServiceSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Left Meta Box */}
                    <div className="lg:col-span-2 space-y-4">
                      {/* Service Title & Scope */}
                      <div className="bg-white border border-[#c3c4c7] shadow-sm">
                        <div className="px-4 py-3 border-b border-[#c3c4c7] bg-[#f6f7f7] font-bold text-sm text-[#1d2327]">
                          Service Title &amp; Description (Post Content)
                        </div>
                        <div className="p-4 space-y-3 text-xs">
                          <div>
                            <label className="block font-bold text-[#2c3338] mb-1">
                              Service Title <span className="text-[#b32d2e]">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={serviceTitleEdit}
                              onChange={(e) => setServiceTitleEdit(e.target.value)}
                              placeholder="e.g. Modern Full-Stack Headless Next.js / WordPress"
                              className="w-full border border-[#8c8f94] rounded px-3 py-1.5 text-xs text-[#2c3338] focus:border-[#2271b1]"
                            />
                          </div>

                          <div>
                            <label className="block font-bold text-[#2c3338] mb-1">Scope &amp; Overview Description</label>
                            <textarea
                              rows={4}
                              value={serviceDescriptionEdit}
                              onChange={(e) => setServiceDescriptionEdit(e.target.value)}
                              placeholder="Describe the service scope, technologies used, and client deliverables..."
                              className="w-full border border-[#8c8f94] rounded p-2 text-xs text-[#2c3338] focus:border-[#2271b1]"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Pricing & Deliverables Meta Box */}
                      <div className="bg-white border border-[#c3c4c7] shadow-sm">
                        <div className="px-4 py-3 border-b border-[#c3c4c7] bg-[#f6f7f7] font-bold text-sm text-[#1d2327]">
                          Service Pricing &amp; Deliverables Specifications (Meta)
                        </div>
                        <div className="p-4 space-y-3 text-xs">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block font-bold text-[#2c3338] mb-1">Base Price ($ USD)</label>
                              <input
                                type="number"
                                min="0"
                                step="50"
                                value={servicePriceEdit}
                                onChange={(e) => setServicePriceEdit(Number(e.target.value))}
                                className="w-full border border-[#8c8f94] rounded px-3 py-1.5 text-xs text-[#2c3338]"
                              />
                            </div>

                            <div>
                              <label className="block font-bold text-[#2c3338] mb-1">Billing Structure</label>
                              <select
                                value={serviceBillingEdit}
                                onChange={(e) => setServiceBillingEdit(e.target.value as any)}
                                className="w-full border border-[#8c8f94] rounded px-2.5 py-1.5 text-xs bg-white text-[#2c3338]"
                              >
                                <option value="fixed">Fixed Price</option>
                                <option value="one_time">One-Time Project</option>
                                <option value="monthly">Monthly Retainer</option>
                                <option value="hourly">Hourly Rate</option>
                              </select>
                            </div>

                            <div>
                              <label className="block font-bold text-[#2c3338] mb-1">Category</label>
                              <select
                                value={serviceCategoryEdit}
                                onChange={(e) => setServiceCategoryEdit(e.target.value)}
                                className="w-full border border-[#8c8f94] rounded px-2.5 py-1.5 text-xs bg-white text-[#2c3338]"
                              >
                                <option value="Web Development">Web Development</option>
                                <option value="UI/UX Design">UI/UX Design</option>
                                <option value="E-Commerce">E-Commerce</option>
                                <option value="Cloud & DevOps">Cloud &amp; DevOps</option>
                                <option value="SEO & Marketing">SEO &amp; Marketing</option>
                                <option value="AI Integration">AI Integration</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block font-bold text-[#2c3338] mb-1">Estimated Delivery Timeline (Days)</label>
                            <input
                              type="number"
                              min="1"
                              value={serviceDeliveryEdit}
                              onChange={(e) => setServiceDeliveryEdit(Number(e.target.value))}
                              className="w-full sm:w-48 border border-[#8c8f94] rounded px-3 py-1.5 text-xs text-[#2c3338]"
                            />
                          </div>

                          {/* Key Deliverables Checklist */}
                          <div className="pt-2 border-t border-[#dcdcde]">
                            <label className="block font-bold text-[#2c3338] mb-1">Included Deliverables &amp; Features</label>
                            <div className="space-y-1.5 mb-2 max-h-36 overflow-y-auto">
                              {serviceFeaturesEdit.map((feat, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between gap-2 px-3 py-1.5 rounded bg-[#f6f7f7] border border-[#dcdcde] text-xs"
                                >
                                  <span>{feat}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveFeatureItem(idx)}
                                    className="text-[#8c8f94] hover:text-[#b32d2e]"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={newFeatureInput}
                                onChange={(e) => setNewFeatureInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddFeatureItem();
                                  }
                                }}
                                placeholder="Add key deliverable (e.g. REST API, Responsive Design)..."
                                className="flex-1 border border-[#8c8f94] rounded px-3 py-1.5 text-xs text-[#2c3338]"
                              />
                              <button
                                type="button"
                                onClick={handleAddFeatureItem}
                                className="px-3 py-1.5 bg-[#f6f7f7] hover:bg-[#dcdcde] border border-[#c3c4c7] rounded text-xs font-semibold text-[#2c3338]"
                              >
                                Add Deliverable
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Sidebar Meta Box (Publish & Actions) */}
                    <div className="space-y-4">
                      <div className="bg-white border border-[#c3c4c7] shadow-sm">
                        <div className="px-4 py-3 border-b border-[#c3c4c7] bg-[#f6f7f7] font-bold text-sm text-[#1d2327]">
                          Publish Status
                        </div>
                        <div className="p-4 space-y-3 text-xs">
                          <div>
                            <label className="block font-bold text-[#2c3338] mb-1">Service Status:</label>
                            <select
                              value={serviceStatusEdit}
                              onChange={(e) => setServiceStatusEdit(e.target.value as 'active' | 'inactive')}
                              className="w-full border border-[#8c8f94] rounded px-2.5 py-1.5 bg-white text-xs font-semibold"
                            >
                              <option value="active">Active (Available for Inquiries)</option>
                              <option value="inactive">Inactive (Archived)</option>
                            </select>
                          </div>

                          <div className="pt-3 border-t border-[#dcdcde] flex items-center justify-between gap-2">
                            {selectedServiceForEdit && (
                              <button
                                type="button"
                                onClick={() => handleDeleteServiceClick(selectedServiceForEdit)}
                                className="text-[#b32d2e] hover:underline text-xs font-semibold flex items-center gap-1"
                                title="Delete service"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            )}

                            <button
                              type="submit"
                              disabled={isSavingService}
                              className={`px-4 py-2 bg-[#2271b1] hover:bg-[#135e96] disabled:opacity-50 text-white font-bold rounded text-xs transition shadow-sm ${
                                !selectedServiceForEdit ? 'w-full' : ''
                              }`}
                            >
                              {isSavingService ? 'Saving...' : selectedServiceForEdit ? 'Update Service' : 'Publish Service'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              ) : (
                /* Table View: All Services with Add, Edit, Delete */
                <div className="space-y-4 max-w-5xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <h1 className="text-2xl font-normal text-[#1d2327]">Services</h1>
                      <button
                        onClick={handleCreateServiceClick}
                        className="px-2.5 py-1 bg-white hover:bg-[#2271b1] hover:text-white text-[#2271b1] border border-[#2271b1] rounded text-xs font-semibold transition flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add New Service</span>
                      </button>
                      <span className="text-xs bg-white border border-[#c3c4c7] px-2 py-0.5 rounded text-[#50575e]">
                        Post Type: <code>lms_service</code>
                      </span>
                    </div>
                  </div>

                  <div className="bg-white border border-[#c3c4c7] shadow-sm overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#c3c4c7] bg-[#f6f7f7] text-[#2c3338] font-bold">
                          <th className="py-2.5 px-3">Service Name</th>
                          <th className="py-2.5 px-3">Base Price</th>
                          <th className="py-2.5 px-3">Billing Model</th>
                          <th className="py-2.5 px-3">Category</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3">Total Leads</th>
                          <th className="py-2.5 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0f0f1]">
                        {services.map((svc) => (
                          <tr key={svc.id} className="hover:bg-[#f6f7f7] transition group">
                            <td className="py-3 px-3">
                              <button
                                onClick={() => handleEditServiceClick(svc)}
                                className="font-bold text-[#2271b1] hover:underline text-left block"
                              >
                                {svc.title}
                              </button>
                              <div className="flex items-center gap-1.5 text-[10px] text-[#8c8f94] mt-0.5">
                                <span>ID: {svc.id}</span>
                                <span>•</span>
                                <button
                                  onClick={() => handleEditServiceClick(svc)}
                                  className="text-[#2271b1] hover:underline"
                                >
                                  Edit
                                </button>
                                <span>•</span>
                                <button
                                  onClick={() => handleDeleteServiceClick(svc)}
                                  className="text-[#b32d2e] hover:underline"
                                >
                                  Trash
                                </button>
                              </div>
                            </td>
                            <td className="py-3 px-3 font-semibold text-[#1d2327]">{formatCurrency(svc.price)}</td>
                            <td className="py-3 px-3 text-[#50575e]">{svc.billing_type}</td>
                            <td className="py-3 px-3">{svc.category}</td>
                            <td className="py-3 px-3">
                              <span
                                className={`font-semibold ${
                                  svc.status === 'active' ? 'text-emerald-700' : 'text-[#8c8f94]'
                                }`}
                              >
                                ● {svc.status}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-bold text-[#1d2327]">{svc.leads_count || 0}</td>
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleEditServiceClick(svc)}
                                  className="px-2.5 py-1 bg-[#f6f7f7] hover:bg-[#2271b1] hover:text-white border border-[#c3c4c7] rounded text-[11px] font-semibold transition"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteServiceClick(svc)}
                                  className="px-2.5 py-1 bg-[#f6f7f7] hover:bg-[#b32d2e] hover:text-white text-[#b32d2e] border border-[#c3c4c7] hover:border-[#b32d2e] rounded text-[11px] font-semibold transition flex items-center gap-1"
                                  title="Delete Service"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {/* 5. WORDPRESS PLUGIN SETTINGS SCREEN */}
          {currentSubmenu === 'settings' && !selectedLeadForEdit && (
            <div className="space-y-6 max-w-4xl">
              <div>
                <h1 className="text-2xl font-normal text-[#1d2327]">
                  Lead Management System — Settings
                </h1>
                <p className="text-xs text-[#50575e] mt-1">
                  Configure default lead assignment, REST API access controls, and notification preferences.
                </p>
              </div>

              {settingsSavedNotice && (
                <div className="bg-[#f0f6fc] border-l-4 border-[#00a32a] p-3 shadow-sm text-xs text-[#1d2327] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00a32a]" />
                    <span><strong>Settings saved.</strong> Your WordPress configuration options have been updated.</span>
                  </div>
                  <button onClick={() => setSettingsSavedNotice(false)} className="text-[#50575e] hover:text-[#1d2327] text-xs font-bold">×</button>
                </div>
              )}

              <form onSubmit={(e) => {
                e.preventDefault();
                setSettingsSavedNotice(true);
                success('Settings Saved', 'WordPress options updated successfully.');
              }} className="space-y-6">

                {/* General Lead Preferences */}
                <div className="bg-white p-5 border border-[#c3c4c7] shadow-sm space-y-4">
                  <h3 className="font-bold text-sm text-[#1d2327] border-b border-[#f0f0f1] pb-2">
                    General Lead Preferences
                  </h3>
                  
                  <table className="w-full text-xs text-[#2c3338] border-separate border-spacing-y-3">
                    <tbody>
                      <tr>
                        <td className="w-48 font-bold align-top pt-2">Notification Email</td>
                        <td>
                          <input
                            type="email"
                            value={adminEmail}
                            onChange={(e) => setAdminEmail(e.target.value)}
                            className="w-full sm:w-80 border border-[#8c8f94] rounded px-3 py-1.5 text-xs text-[#2c3338] focus:border-[#2271b1]"
                          />
                          <p className="text-[#646970] text-[11px] mt-1">Primary email destination where instant lead notifications are dispatched.</p>
                        </td>
                      </tr>

                      <tr>
                        <td className="font-bold align-top pt-2">Default Currency</td>
                        <td>
                          <select
                            value={defaultCurrency}
                            onChange={(e) => setDefaultCurrency(e.target.value)}
                            className="border border-[#8c8f94] rounded px-3 py-1.5 text-xs bg-white text-[#2c3338]"
                          >
                            <option value="USD ($)">USD ($) - United States Dollar</option>
                            <option value="EUR (€)">EUR (€) - Euro</option>
                            <option value="GBP (£)">GBP (£) - British Pound</option>
                            <option value="CAD ($)">CAD ($) - Canadian Dollar</option>
                          </select>
                          <p className="text-[#646970] text-[11px] mt-1">Used for estimated pipeline valuations and service listings.</p>
                        </td>
                      </tr>

                      <tr>
                        <td className="font-bold align-top pt-2">Default Initial Status</td>
                        <td>
                          <select
                            value={defaultStatus}
                            onChange={(e) => setDefaultStatus(e.target.value as LeadStatus)}
                            className="border border-[#8c8f94] rounded px-3 py-1.5 text-xs bg-white text-[#2c3338]"
                          >
                            <option value="new">New Lead</option>
                            <option value="contacted">Contacted</option>
                            <option value="in_progress">In Progress</option>
                            <option value="qualified">Qualified</option>
                          </select>
                          <p className="text-[#646970] text-[11px] mt-1">Status assigned to newly created inquiries upon submission.</p>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* REST API & Security */}
                <div className="bg-white p-5 border border-[#c3c4c7] shadow-sm space-y-4">
                  <h3 className="font-bold text-sm text-[#1d2327] border-b border-[#f0f0f1] pb-2">
                    REST API &amp; Security Controls
                  </h3>

                  <table className="w-full text-xs text-[#2c3338] border-separate border-spacing-y-3">
                    <tbody>
                      <tr>
                        <td className="w-48 font-bold align-top pt-1">Public Inbound Submissions</td>
                        <td>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={enablePublicApi}
                              onChange={(e) => setEnablePublicApi(e.target.checked)}
                              className="rounded border-[#8c8f94] text-[#2271b1]"
                            />
                            <span>Allow external applications and quote forms to submit to <code>/wp-json/lead-management/v1/leads</code></span>
                          </label>
                        </td>
                      </tr>

                      <tr>
                        <td className="font-bold align-top pt-1">Anti-Spam Honeypot</td>
                        <td>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={enableHoneypot}
                              onChange={(e) => setEnableHoneypot(e.target.checked)}
                              className="rounded border-[#8c8f94] text-[#2271b1]"
                            />
                            <span>Automatically discard bot submissions with hidden honeypot validation field (<code>website_hp</code>)</span>
                          </label>
                        </td>
                      </tr>

                      <tr>
                        <td className="font-bold align-top pt-2">Allowed CORS Origins</td>
                        <td>
                          <input
                            type="text"
                            value={corsOrigins}
                            onChange={(e) => setCorsOrigins(e.target.value)}
                            className="w-full sm:w-96 border border-[#8c8f94] rounded px-3 py-1.5 text-xs text-[#2c3338] font-mono focus:border-[#2271b1]"
                          />
                          <p className="text-[#646970] text-[11px] mt-1">Comma-separated frontend origins permitted for cross-origin headless requests.</p>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Email Template */}
                <div className="bg-white p-5 border border-[#c3c4c7] shadow-sm space-y-4">
                  <h3 className="font-bold text-sm text-[#1d2327] border-b border-[#f0f0f1] pb-2">
                    Notification Template
                  </h3>

                  <table className="w-full text-xs text-[#2c3338] border-separate border-spacing-y-3">
                    <tbody>
                      <tr>
                        <td className="w-48 font-bold align-top pt-2">Email Subject Line</td>
                        <td>
                          <input
                            type="text"
                            value={emailSubject}
                            onChange={(e) => setEmailSubject(e.target.value)}
                            className="w-full sm:w-96 border border-[#8c8f94] rounded px-3 py-1.5 text-xs text-[#2c3338] focus:border-[#2271b1]"
                          />
                          <p className="text-[#646970] text-[11px] mt-1">Available tags: <code>[Lead Name]</code>, <code>[Service]</code>, <code>[Company]</code>.</p>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Save Changes Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold rounded shadow-sm transition"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
