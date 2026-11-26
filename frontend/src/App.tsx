import React, { useState, useEffect, useCallback } from 'react';
import { Lead, Service, AnalyticsData, LeadFilterParams, LeadStatus } from './types';
import { api } from './services/api';
import { ToastProvider } from './context/ToastContext';
import { ConfigProvider } from './context/ConfigContext';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/layout/Header';
import { AnalyticsDashboard } from './components/dashboard/AnalyticsDashboard';
import { LeadsManager } from './components/leads/LeadsManager';
import { LeadDetailsModal } from './components/leads/LeadDetailsModal';
import { LeadCreateModal } from './components/leads/LeadCreateModal';
import { ServicesManager } from './components/services/ServicesManager';
import { PublicLeadForm } from './components/public/PublicLeadForm';
import { ApiSettingsModal } from './components/settings/ApiSettingsModal';
import { WordPressAdminView } from './components/admin/WordPressAdminView';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'leads' | 'services' | 'public_form'>('dashboard');
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [totalLeads, setTotalLeads] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [services, setServices] = useState<Service[]>([]);
  
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [loadingServices, setLoadingServices] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isCreateLeadOpen, setIsCreateLeadOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isWpAdminOpen, setIsWpAdminOpen] = useState(false);

  const [filters, setFilters] = useState<LeadFilterParams>({
    page: 1,
    per_page: 10,
    search: '',
    status: 'all',
    service_id: 'all',
    orderby: 'date',
    order: 'desc',
  });

  // Load Services
  const fetchServices = useCallback(async () => {
    try {
      setLoadingServices(true);
      const data = await api.getServices();
      setServices(data);
    } catch {
      // Fallback handled in API
    } finally {
      setLoadingServices(false);
    }
  }, []);

  // Load Analytics
  const fetchAnalytics = useCallback(async () => {
    try {
      setLoadingAnalytics(true);
      const data = await api.getAnalytics();
      setAnalytics(data);
    } catch {
      // Fallback handled in API
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  // Load Leads with current filters
  const fetchLeads = useCallback(async (currentFilters: LeadFilterParams) => {
    try {
      setLoadingLeads(true);
      const res = await api.getLeads(currentFilters);
      setLeads(res.leads);
      setTotalLeads(res.total);
      setTotalPages(res.totalPages);
    } catch {
      // Fallback handled in API
    } finally {
      setLoadingLeads(false);
    }
  }, []);

  // Initial Load
  useEffect(() => {
    fetchServices();
    fetchAnalytics();
    fetchLeads(filters);
  }, [fetchServices, fetchAnalytics, fetchLeads]);

  // When filters change
  const handleFilterChange = (newFilters: Partial<LeadFilterParams>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    fetchLeads(updated);
  };

  // Global Refresh
  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    await Promise.all([fetchAnalytics(), fetchServices(), fetchLeads(filters)]);
    setIsRefreshing(false);
  };

  // Lead Lifecycle Actions
  const handleUpdateStatus = async (id: number, newStatus: LeadStatus) => {
    const updated = await api.updateLead(id, { status: newStatus });
    setSelectedLead(updated);
    setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
    fetchAnalytics();
  };

  const handleAddNote = async (id: number, noteContent: string) => {
    const updated = await api.updateLead(id, { new_note: noteContent });
    setSelectedLead(updated);
    setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
  };

  const handleDeleteLead = async (id: number) => {
    await api.deleteLead(id);
    setLeads((prev) => prev.filter((l) => l.id !== id));
    fetchAnalytics();
    fetchLeads(filters);
  };

  const handleCreateLead = async (leadData: Partial<Lead> & { message?: string }) => {
    const created = await api.createLead(leadData);
    fetchAnalytics();
    fetchLeads(filters);
    return created;
  };

  // Service Management Actions
  const handleSaveService = async (serviceData: Partial<Service>) => {
    if (serviceData.id) {
      await api.updateService(serviceData.id, serviceData);
    } else {
      await api.createService(serviceData);
    }
    await fetchServices();
    await fetchAnalytics();
  };

  const handleDeleteService = async (id: number) => {
    await api.deleteService(id);
    await fetchServices();
    await fetchAnalytics();
  };

  const handleToggleServiceStatus = async (id: number, currentStatus: 'active' | 'inactive') => {
    const nextStatus = currentStatus === 'active' ? 'inactive' : 'active';
    await api.updateService(id, { status: nextStatus });
    await fetchServices();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenWpAdmin={() => setIsWpAdminOpen(true)}
        onRefreshData={handleRefreshAll}
        isRefreshing={isRefreshing}
      />

      {/* Main App Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <AnalyticsDashboard
            analytics={analytics}
            loading={loadingAnalytics}
            onSelectLead={(lead) => setSelectedLead(lead)}
            onViewAllLeads={() => setActiveTab('leads')}
          />
        )}

        {activeTab === 'leads' && (
          <LeadsManager
            leads={leads}
            total={totalLeads}
            totalPages={totalPages}
            loading={loadingLeads}
            filters={filters}
            onFilterChange={handleFilterChange}
            services={services}
            onSelectLead={(lead) => setSelectedLead(lead)}
            onOpenCreateModal={() => setIsCreateLeadOpen(true)}
          />
        )}

        {activeTab === 'services' && (
          <ServicesManager
            services={services}
            loading={loadingServices}
            onSaveService={handleSaveService}
            onDeleteService={handleDeleteService}
            onToggleStatus={handleToggleServiceStatus}
          />
        )}

        {activeTab === 'public_form' && (
          <PublicLeadForm
            services={services}
            onSubmitLead={handleCreateLead}
            onViewInDashboard={(lead) => {
              setSelectedLead(lead);
              setActiveTab('leads');
            }}
          />
        )}
      </main>

      {/* Lead Details Modal */}
      <LeadDetailsModal
        lead={selectedLead}
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        onUpdateStatus={handleUpdateStatus}
        onAddNote={handleAddNote}
        onDeleteLead={handleDeleteLead}
        services={services}
      />

      {/* Create Lead Modal */}
      <LeadCreateModal
        isOpen={isCreateLeadOpen}
        onClose={() => setIsCreateLeadOpen(false)}
        onCreateLead={async (data) => {
          await handleCreateLead(data);
        }}
        services={services}
      />

      {/* API Settings & Diagnostics Modal */}
      <ApiSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onRefreshData={handleRefreshAll}
      />

      {/* WordPress Admin Simulation Console */}
      {isWpAdminOpen && (
        <WordPressAdminView
          leads={leads}
          services={services}
          analytics={analytics}
          onUpdateLeadStatus={handleUpdateStatus}
          onAddLeadNote={handleAddNote}
          onSaveService={handleSaveService}
          onDeleteService={handleDeleteService}
          onDeleteLead={handleDeleteLead}
          onRefreshData={handleRefreshAll}
          onClose={() => setIsWpAdminOpen(false)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 LeadFlow • Enterprise WordPress + React Lead Management System.</p>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="text-indigo-600 hover:underline font-semibold"
            >
              API Diagnostics &amp; Routes
            </button>
            <span>•</span>
            <span className="text-slate-400">Headless WP REST API v1.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <ConfigProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ConfigProvider>
    </ToastProvider>
  );
}
