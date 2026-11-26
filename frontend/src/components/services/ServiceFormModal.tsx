import React, { useState, useEffect } from 'react';
import { Layers, Plus, Trash2 } from 'lucide-react';
import { Service, BillingType } from '../../types';
import { Modal } from '../common/Modal';
import { useToast } from '../../context/ToastContext';

interface ServiceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceToEdit: Service | null;
  onSaveService: (data: Partial<Service>) => Promise<void>;
}

export const ServiceFormModal: React.FC<ServiceFormModalProps> = ({
  isOpen,
  onClose,
  serviceToEdit,
  onSaveService,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number>(3500);
  const [billingType, setBillingType] = useState<BillingType>('fixed');
  const [category, setCategory] = useState('Web Development');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [deliveryDays, setDeliveryDays] = useState<number>(14);
  const [features, setFeatures] = useState<string[]>(['Responsive Interface', 'API Integration']);
  const [newFeatureText, setNewFeatureText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { success, error } = useToast();

  useEffect(() => {
    if (serviceToEdit) {
      setTitle(serviceToEdit.title);
      setDescription(serviceToEdit.description);
      setPrice(serviceToEdit.price);
      setBillingType(serviceToEdit.billing_type);
      setCategory(serviceToEdit.category);
      setStatus(serviceToEdit.status);
      setDeliveryDays(serviceToEdit.delivery_days);
      setFeatures(serviceToEdit.features || []);
    } else {
      setTitle('');
      setDescription('');
      setPrice(4500);
      setBillingType('fixed');
      setCategory('Web Development');
      setStatus('active');
      setDeliveryDays(14);
      setFeatures(['Design Sprints', 'Full Architecture', 'QA Testing']);
    }
  }, [serviceToEdit, isOpen]);

  const handleAddFeature = () => {
    if (!newFeatureText.trim()) return;
    setFeatures([...features, newFeatureText.trim()]);
    setNewFeatureText('');
  };

  const handleRemoveFeature = (index: number) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      error('Validation', 'Please provide a service title.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSaveService({
        title: title.trim(),
        description: description.trim(),
        price: Number(price) || 0,
        billing_type: billingType,
        category,
        status,
        delivery_days: Number(deliveryDays) || 14,
        features,
      });

      success(
        serviceToEdit ? 'Service Updated' : 'Service Created',
        `Successfully saved ${title}.`
      );
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error saving service';
      error('Save Failed', msg);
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
          <Layers className="w-5 h-5 text-indigo-600" />
          <span>{serviceToEdit ? 'Edit Service Offering' : 'Add New Service Offering'}</span>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Service Title <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Modern Full-Stack Headless Next.js / WordPress"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Category & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Web Development">Web Development</option>
              <option value="UI/UX Design">UI/UX Design</option>
              <option value="E-Commerce">E-Commerce</option>
              <option value="Cloud & DevOps">Cloud &amp; DevOps</option>
              <option value="SEO & Marketing">SEO &amp; Marketing</option>
              <option value="AI Integration">AI Integration</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="active">Active (Available for Leads)</option>
              <option value="inactive">Inactive (Archived)</option>
            </select>
          </div>
        </div>

        {/* Pricing & Billing */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Price ($ USD)</label>
            <input
              type="number"
              min="0"
              step="50"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Billing Structure</label>
            <select
              value={billingType}
              onChange={(e) => setBillingType(e.target.value as BillingType)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="fixed">Fixed Price</option>
              <option value="one_time">One-Time Project</option>
              <option value="monthly">Monthly Retainer</option>
              <option value="hourly">Hourly Rate</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Est. Delivery (Days)</label>
            <input
              type="number"
              min="1"
              value={deliveryDays}
              onChange={(e) => setDeliveryDays(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Overview &amp; Scope</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the scope, tech stack, and strategic value of this service..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Feature Deliverables Checklist */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Included Deliverables</label>
          <div className="space-y-2 mb-2 max-h-36 overflow-y-auto">
            {features.map((feat, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
              >
                <span>{feat}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveFeature(idx)}
                  className="text-slate-400 hover:text-rose-500 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newFeatureText}
              onChange={(e) => setNewFeatureText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddFeature();
                }
              }}
              placeholder="Add key deliverable (e.g. SEO Audit)..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={handleAddFeature}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>

        {/* Actions */}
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
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition shadow-md shadow-indigo-100"
          >
            {isSubmitting ? 'Saving...' : 'Save Service'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
