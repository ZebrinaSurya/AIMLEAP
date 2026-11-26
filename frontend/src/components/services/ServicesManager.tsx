import React, { useState } from 'react';
import {
  Layers,
  Plus,
  CheckCircle2,
  Clock,
  Edit2,
  Trash2,
  DollarSign,
  Tag,
  Briefcase,
  Users,
} from 'lucide-react';
import { Service } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { ServiceFormModal } from './ServiceFormModal';
import { EmptyState } from '../common/EmptyState';
import { useToast } from '../../context/ToastContext';

interface ServicesManagerProps {
  services: Service[];
  loading: boolean;
  onSaveService: (data: Partial<Service>) => Promise<void>;
  onDeleteService: (id: number) => Promise<void>;
  onToggleStatus: (id: number, currentStatus: 'active' | 'inactive') => Promise<void>;
}

export const ServicesManager: React.FC<ServicesManagerProps> = ({
  services,
  loading,
  onSaveService,
  onDeleteService,
  onToggleStatus,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const { success, error } = useToast();

  const handleOpenAdd = () => {
    setEditingService(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (svc: Service) => {
    setEditingService(svc);
    setIsModalOpen(true);
  };

  const handleDelete = async (svc: Service) => {
    if (!window.confirm(`Are you sure you want to delete "${svc.title}"?`)) return;
    try {
      await onDeleteService(svc.id);
      success('Deleted', `Service "${svc.title}" removed.`);
    } catch {
      error('Delete Failed', 'Could not remove service.');
    }
  };

  const handleToggle = async (svc: Service) => {
    try {
      await onToggleStatus(svc.id, svc.status);
      success(
        'Status Changed',
        `${svc.title} is now ${svc.status === 'active' ? 'inactive' : 'active'}.`
      );
    } catch {
      error('Error', 'Failed to toggle status.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Services &amp; Offerings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your service catalog, pricing models, and lead assignment rules.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition shadow-md shadow-indigo-100"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {/* Services Grid */}
      {services.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No Services Configured"
          description="Create your first agency service or consult offering to accept leads."
          actionLabel="Add Service"
          onAction={handleOpenAdd}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((svc) => (
            <div
              key={svc.id}
              className={`bg-white rounded-2xl border p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between ${
                svc.status === 'inactive' ? 'border-slate-200/60 opacity-75' : 'border-slate-200/90'
              }`}
            >
              <div>
                {/* Top Badge & Category */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                    {svc.category}
                  </span>

                  <button
                    onClick={() => handleToggle(svc)}
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold transition ${
                      svc.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border border-slate-200'
                    }`}
                    title="Click to toggle active state"
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        svc.status === 'active' ? 'bg-emerald-500' : 'bg-slate-400'
                      }`}
                    />
                    {svc.status === 'active' ? 'Active' : 'Inactive'}
                  </button>
                </div>

                {/* Title & Price */}
                <h3 className="font-bold text-slate-900 text-lg leading-snug">{svc.title}</h3>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-slate-900">
                    {formatCurrency(svc.price)}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    /{svc.billing_type.replace('_', ' ')}
                  </span>
                </div>

                {/* Description */}
                <p className="mt-2.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {svc.description || 'No detailed scope provided.'}
                </p>

                {/* Delivery Time & Leads */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    ~{svc.delivery_days} days delivery
                  </span>

                  <span className="flex items-center gap-1 font-semibold text-slate-700">
                    <Users className="w-3.5 h-3.5 text-indigo-500" />
                    {svc.leads_count || 0} leads
                  </span>
                </div>

                {/* Features Checklist */}
                {svc.features && svc.features.length > 0 && (
                  <div className="mt-4 space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Key Deliverables
                    </span>
                    <ul className="space-y-1">
                      {svc.features.slice(0, 3).map((feat, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="truncate">{feat}</span>
                        </li>
                      ))}
                      {svc.features.length > 3 && (
                        <li className="text-[11px] text-slate-400 italic pl-5">
                          + {svc.features.length - 3} more deliverables
                        </li>
                      )}
                    </ul>
                  </div>
                )}
              </div>

              {/* Bottom Card Actions */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => handleOpenEdit(svc)}
                  className="p-2 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition border border-slate-200 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                <button
                  onClick={() => handleDelete(svc)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition border border-slate-200 text-xs"
                  title="Delete Service"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Service Modal Form */}
      <ServiceFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        serviceToEdit={editingService}
        onSaveService={async (data) => {
          if (editingService) {
            await onSaveService({ id: editingService.id, ...data });
          } else {
            await onSaveService(data);
          }
        }}
      />
    </div>
  );
};
