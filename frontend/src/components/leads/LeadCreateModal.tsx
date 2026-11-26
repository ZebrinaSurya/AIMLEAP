import React, { useState } from 'react';
import { UserPlus, AlertCircle } from 'lucide-react';
import { Lead, LeadStatus, Service } from '../../types';
import { Modal } from '../common/Modal';
import { useToast } from '../../context/ToastContext';

interface LeadCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateLead: (leadData: Partial<Lead> & { message?: string }) => Promise<void>;
  services: Service[];
}

export const LeadCreateModal: React.FC<LeadCreateModalProps> = ({
  isOpen,
  onClose,
  onCreateLead,
  services,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [serviceId, setServiceId] = useState<number>(services[0]?.id || 1);
  const [status, setStatus] = useState<LeadStatus>('new');
  const [estimatedValue, setEstimatedValue] = useState<number>(services[0]?.price || 5000);
  const [source, setSource] = useState('Direct Outreach');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { success, error } = useToast();

  const handleServiceChange = (sid: number) => {
    setServiceId(sid);
    const chosen = services.find((s) => s.id === sid);
    if (chosen && (!estimatedValue || estimatedValue === 5000)) {
      setEstimatedValue(chosen.price);
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) {
      errs.name = 'Contact name must be at least 2 characters.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Please provide a valid email address.';
    }
    if (estimatedValue < 0) {
      errs.value = 'Value cannot be negative.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      const chosenService = services.find((s) => s.id === serviceId);

      await onCreateLead({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        company: company.trim(),
        service_id: serviceId,
        service_name: chosenService?.title || 'General Consultation',
        status,
        estimated_value: Number(estimatedValue) || 0,
        source,
        message: message.trim(),
      });

      success('Lead Created', `Added ${name} to pipeline.`);
      onClose();
      // Reset form
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setMessage('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create lead.';
      error('Creation Error', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="xl"
      title={
        <div className="flex items-center gap-2 text-slate-900">
          <UserPlus className="w-5 h-5 text-indigo-600" />
          <span>Add New Lead</span>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Contact Name & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rachel Adams"
              className={`w-full rounded-xl border px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                errors.name ? 'border-rose-300 focus:ring-rose-500 bg-rose-50/30' : 'border-slate-300 focus:ring-indigo-500'
              }`}
            />
            {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. rachel@enterprise.com"
              className={`w-full rounded-xl border px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                errors.email ? 'border-rose-300 focus:ring-rose-500 bg-rose-50/30' : 'border-slate-300 focus:ring-indigo-500'
              }`}
            />
            {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
          </div>
        </div>

        {/* Phone & Company */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Company / Organization</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Nexus Corp"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Service Requested & Deal Value */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Service Requested</label>
            <select
              value={serviceId}
              onChange={(e) => handleServiceChange(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} (${s.price})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Estimated Value ($ USD)</label>
            <input
              type="number"
              min="0"
              step="100"
              value={estimatedValue}
              onChange={(e) => setEstimatedValue(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Status & Source */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Initial Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as LeadStatus)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="new">New Lead</option>
              <option value="contacted">Contacted</option>
              <option value="in_progress">In Progress</option>
              <option value="qualified">Qualified</option>
              <option value="converted">Converted</option>
              <option value="lost">Lost</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Lead Source</label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Direct Outreach">Direct Outreach</option>
              <option value="Website Form">Website Form</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Referral">Client Referral</option>
              <option value="Google Ads">Paid Advertising</option>
            </select>
          </div>
        </div>

        {/* Message / Initial Notes */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Discovery Notes / Project Summary</label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Key requirements, budget constraints, timeline..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Submit Actions */}
        <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition shadow-md shadow-indigo-100 flex items-center gap-2"
          >
            {isSubmitting ? 'Saving...' : 'Save Lead'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
