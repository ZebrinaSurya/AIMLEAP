import React, { useState } from 'react';
import {
  Server,
  RefreshCw,
  Database,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Code,
} from 'lucide-react';
import { useConfig } from '../../context/ConfigContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../common/Modal';

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshData: () => void;
}

export const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({
  isOpen,
  onClose,
  onRefreshData,
}) => {
  const {
    apiUrl,
    setApiUrl,
    isMockMode,
    setIsMockMode,
    connectionStatus,
    recheckConnection,
    resetToDefaults,
  } = useConfig();
  const [tempUrl, setTempUrl] = useState(apiUrl);
  const [isResetting, setIsResetting] = useState(false);
  const { success, error, info } = useToast();

  const handleSaveUrl = async () => {
    setApiUrl(tempUrl);
    await recheckConnection();
    onRefreshData();
    success('API Configuration Saved', 'Target endpoint updated.');
  };

  const handleToggleMock = async (val: boolean) => {
    setIsMockMode(val);
    await recheckConnection();
    onRefreshData();
    info(
      val ? 'Mock Mode Enabled' : 'Live API Mode Enabled',
      val ? 'Using simulated local database storage.' : 'Connecting to backend REST server.'
    );
  };

  const handleResetData = async () => {
    if (!window.confirm('Reset all leads and services to initial sample dataset?')) return;
    try {
      setIsResetting(true);
      await resetToDefaults();
      onRefreshData();
      success('Database Reset', 'Sample services and leads reseeded.');
    } catch {
      error('Reset Error', 'Failed to seed sample data.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      title={
        <div className="flex items-center gap-2 text-slate-900">
          <Server className="w-5 h-5 text-indigo-600" />
          <span>API Connection &amp; Diagnostics</span>
        </div>
      }
    >
      <div className="space-y-6 text-sm">
        {/* Connection Status Banner */}
        <div
          className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
            isMockMode
              ? 'bg-amber-50/80 border-amber-200 text-amber-900'
              : connectionStatus.online
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
              : 'bg-rose-50/80 border-rose-200 text-rose-900'
          }`}
        >
          {isMockMode ? (
            <Server className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          ) : connectionStatus.online ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          )}

          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-sm">
              {isMockMode
                ? 'Running in Standalone Mock Storage Mode'
                : connectionStatus.online
                ? 'Connected to WordPress REST API'
                : 'Unable to Reach WordPress REST API'}
            </h4>
            <p className="text-xs mt-0.5 opacity-90">{connectionStatus.message}</p>
          </div>

          <button
            onClick={recheckConnection}
            disabled={connectionStatus.checking}
            className="p-1.5 rounded-lg bg-white/80 hover:bg-white text-slate-700 text-xs font-semibold shadow-sm border border-slate-200/60 transition flex items-center gap-1"
            title="Test Connection"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${connectionStatus.checking ? 'animate-spin' : ''}`} />
            <span>Test</span>
          </button>
        </div>

        {/* Mode Selector Toggle */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-900 text-xs uppercase tracking-wider">Backend Data Engine</p>
              <p className="text-xs text-slate-500">
                Switch between live WordPress REST API or local simulated storage.
              </p>
            </div>

            <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
              <button
                type="button"
                onClick={() => handleToggleMock(false)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                  !isMockMode
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Live WP API
              </button>
              <button
                type="button"
                onClick={() => handleToggleMock(true)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                  isMockMode
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Mock Storage
              </button>
            </div>
          </div>
        </div>

        {/* REST API URL Config */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700">
            WordPress REST API Endpoint Route
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={tempUrl}
              onChange={(e) => setTempUrl(e.target.value)}
              placeholder="http://localhost:8000/wp-json/lead-management/v1"
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={handleSaveUrl}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition shadow-sm"
            >
              Apply
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            Default local PHP test server runs on <code className="text-indigo-600">http://localhost:8000/wp-json/lead-management/v1</code>.
          </p>
        </div>

        {/* Endpoints Reference Guide */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 uppercase tracking-wider text-[11px]">
            <Code className="w-3.5 h-3.5 text-indigo-600" />
            <span>Active Custom REST Routes</span>
          </div>

          <div className="space-y-1 font-mono text-[11px] text-slate-600">
            <div className="flex justify-between py-0.5">
              <span>GET /analytics</span>
              <span className="text-slate-400">KPIs &amp; trend aggregation</span>
            </div>
            <div className="flex justify-between py-0.5">
              <span>GET, POST /leads</span>
              <span className="text-slate-400">Pagination, search, filtering</span>
            </div>
            <div className="flex justify-between py-0.5">
              <span>GET, PUT, DELETE /leads/{'{id}'}</span>
              <span className="text-slate-400">Lifecycle status &amp; notes</span>
            </div>
            <div className="flex justify-between py-0.5">
              <span>GET, POST, PUT, DELETE /services</span>
              <span className="text-slate-400">Catalog management</span>
            </div>
          </div>
        </div>

        {/* Database Re-seeder & Close */}
        <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={handleResetData}
            disabled={isResetting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
          >
            <Database className="w-3.5 h-3.5 text-indigo-500" />
            <span>{isResetting ? 'Reseeding...' : 'Reset & Re-seed Sample Data'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};
