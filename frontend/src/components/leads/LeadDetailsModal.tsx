import React, { useState } from 'react';
import {
  Mail,
  Phone,
  Building,
  DollarSign,
  Calendar,
  Layers,
  Send,
  MessageSquare,
  Trash2,
  ExternalLink,
  Tag,
} from 'lucide-react';
import { Lead, LeadStatus, Service } from '../../types';
import { formatCurrency, formatDateTime, STATUS_CONFIG } from '../../utils/formatters';
import { StatusBadge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { useToast } from '../../context/ToastContext';

interface LeadDetailsModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (id: number, newStatus: LeadStatus) => Promise<void>;
  onAddNote: (id: number, noteContent: string) => Promise<void>;
  onDeleteLead: (id: number) => Promise<void>;
  services: Service[];
}

export const LeadDetailsModal: React.FC<LeadDetailsModalProps> = ({
  lead,
  isOpen,
  onClose,
  onUpdateStatus,
  onAddNote,
  onDeleteLead,
}) => {
  const [newNote, setNewNote] = useState('');
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { success, error } = useToast();

  if (!lead) return null;

  const handleStatusChange = async (status: LeadStatus) => {
    if (status === lead.status) return;
    try {
      setIsUpdatingStatus(true);
      await onUpdateStatus(lead.id, status);
      success('Status Updated', `Lead status changed to ${STATUS_CONFIG[status]?.label}`);
    } catch {
      error('Failed', 'Could not update status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    try {
      setIsSubmittingNote(true);
      await onAddNote(lead.id, newNote.trim());
      setNewNote('');
      success('Note Added', 'Internal note recorded successfully.');
    } catch {
      error('Error', 'Failed to append note.');
    } finally {
      setIsSubmittingNote(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to permanently delete "${lead.name}"?`)) return;
    try {
      setIsDeleting(true);
      await onDeleteLead(lead.id);
      success('Deleted', 'Lead removed successfully.');
      onClose();
    } catch {
      error('Error', 'Failed to delete lead.');
    } finally {
      setIsDeleting(false);
    }
  };

  const statuses: LeadStatus[] = ['new', 'contacted', 'in_progress', 'qualified', 'converted', 'lost'];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      title={
        <div className="flex items-center justify-between w-full pr-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-sm border border-indigo-100">
              {lead.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 leading-tight">{lead.name}</h2>
              <p className="text-xs text-slate-500">{lead.company || 'Direct Client'}</p>
            </div>
          </div>
          <StatusBadge status={lead.status} size="md" />
        </div>
      }
    >
      <div className="space-y-6">
        {/* Status Lifecycle Stepper / Selector */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" /> Pipeline Lifecycle Stage
            </span>
            {isUpdatingStatus && <span className="text-xs text-indigo-600 animate-pulse">Updating...</span>}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
            {statuses.map((st) => {
              const active = lead.status === st;
              const meta = STATUS_CONFIG[st];
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(st)}
                  disabled={isUpdatingStatus}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition border text-center ${
                    active
                      ? `${meta.badgeClass} ring-2 ring-indigo-500 shadow-sm`
                      : 'bg-white text-slate-600 hover:bg-slate-100 border-slate-200'
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Contact & Deal Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-200 text-sm">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contact Information</h4>

            <div className="flex items-center gap-2.5 text-slate-700">
              <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <a href={`mailto:${lead.email}`} className="text-indigo-600 hover:underline truncate">
                {lead.email}
              </a>
            </div>

            <div className="flex items-center gap-2.5 text-slate-700">
              <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
              {lead.phone ? (
                <a href={`tel:${lead.phone}`} className="text-slate-700 hover:underline">
                  {lead.phone}
                </a>
              ) : (
                <span className="text-slate-400">Not provided</span>
              )}
            </div>

            <div className="flex items-center gap-2.5 text-slate-700">
              <Building className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <span>{lead.company || 'Independent'}</span>
            </div>
          </div>

          <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-200 text-sm">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Project &amp; Pipeline</h4>

            <div className="flex items-center gap-2.5 text-slate-700">
              <Layers className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <span className="font-semibold text-slate-900 truncate">{lead.service_name}</span>
            </div>

            <div className="flex items-center gap-2.5 text-slate-700">
              <DollarSign className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <span>
                Estimated Deal: <strong className="text-emerald-700">{formatCurrency(lead.estimated_value)}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2.5 text-slate-700">
              <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <span>Inbound: {formatDateTime(lead.created_at)}</span>
            </div>
          </div>
        </div>

        {/* Activity & Notes Timeline */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" /> Activity History &amp; Notes ({lead.notes?.length || 0})
          </h4>

          <div className="max-h-52 overflow-y-auto space-y-2.5 pr-1">
            {lead.notes && lead.notes.length > 0 ? (
              [...lead.notes].reverse().map((note) => (
                <div key={note.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div className="flex items-center justify-between text-slate-500 mb-1">
                    <span className="font-bold text-slate-700">{note.author}</span>
                    <span>{note.date}</span>
                  </div>
                  <p className="text-slate-800 leading-relaxed whitespace-pre-wrap">{note.content}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic">No notes recorded yet.</p>
            )}
          </div>

          {/* Add Note Input Form */}
          <form onSubmit={handleNoteSubmit} className="flex gap-2 pt-2">
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Add an internal follow-up note..."
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={isSubmittingNote || !newNote.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition shadow-sm"
            >
              <Send className="w-3 h-3" />
              Post Note
            </button>
          </form>
        </div>

        {/* Modal Footer Actions */}
        <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-1.5 rounded-lg transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Lead
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
          >
            Close Details
          </button>
        </div>
      </div>
    </Modal>
  );
};
