import React, { useState } from 'react';
import {
  Send,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Building,
  Mail,
  Phone,
  User,
  Layers,
  DollarSign,
  AlertCircle,
} from 'lucide-react';
import { Service, Lead } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

interface PublicLeadFormProps {
  services: Service[];
  onSubmitLead: (data: Partial<Lead> & { message?: string }) => Promise<Lead>;
  onViewInDashboard: (lead: Lead) => void;
}

export const PublicLeadForm: React.FC<PublicLeadFormProps> = ({
  services,
  onSubmitLead,
  onViewInDashboard,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState<number>(services[0]?.id || 1);
  const [message, setMessage] = useState('');
  const [websiteHp, setWebsiteHp] = useState(''); // Anti-spam honeypot
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedLead, setSubmittedLead] = useState<Lead | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { success, error } = useToast();

  const activeServices = services.filter((s) => s.status === 'active');
  const chosenService = activeServices.find((s) => s.id === selectedServiceId) || activeServices[0];

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) {
      errs.name = 'Please enter your full name (minimum 2 characters).';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Please provide a valid business email address.';
    }
    if (!message.trim() || message.trim().length < 5) {
      errs.message = 'Please provide brief details about your project needs.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      const newLead = await onSubmitLead({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        company: company.trim(),
        service_id: chosenService?.id || 1,
        service_name: chosenService?.title || 'Web Development',
        estimated_value: chosenService?.price || 5000,
        source: 'Website Form (Public API)',
        status: 'new',
        message: message.trim(),
        ...(websiteHp ? { website_hp: websiteHp } as any : {}),
      });

      setSubmittedLead(newLead);
      success('Inquiry Received!', 'Thank you! Your project proposal has been created.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Submission failed.';
      error('Error Submitting', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedLead(null);
    setName('');
    setEmail('');
    setPhone('');
    setCompany('');
    setMessage('');
    setErrors({});
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      {/* Intro Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
          <Sparkles className="w-3.5 h-3.5" /> Public Inbound Lead Capture
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Request a Project Consultation</h1>
        <p className="text-sm text-slate-500 max-w-lg mx-auto">
          This form demonstrates public REST API integration. Submissions trigger server-side validation and automatically appear in the dashboard.
        </p>
      </div>

      {submittedLead ? (
        /* Success State */
        <div className="bg-white rounded-3xl p-8 border border-emerald-200 shadow-xl text-center space-y-5 animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900">Inquiry Successfully Submitted!</h2>
            <p className="text-sm text-slate-500 mt-1">
              Lead <strong className="text-slate-800">#{submittedLead.id}</strong> has been logged to the WordPress REST API database.
            </p>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-left max-w-md mx-auto text-xs space-y-2">
            <div className="flex justify-between py-1 border-b border-slate-200/60">
              <span className="text-slate-500">Client Name:</span>
              <strong className="text-slate-900">{submittedLead.name}</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-200/60">
              <span className="text-slate-500">Email:</span>
              <span className="text-indigo-600">{submittedLead.email}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-200/60">
              <span className="text-slate-500">Selected Service:</span>
              <strong className="text-slate-900">{submittedLead.service_name}</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-200/60">
              <span className="text-slate-500">Estimated Pipeline:</span>
              <span className="text-emerald-700 font-bold">{formatCurrency(submittedLead.estimated_value)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Pipeline Status:</span>
              <span className="font-semibold text-blue-600 uppercase text-[10px] bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                {submittedLead.status}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => onViewInDashboard(submittedLead)}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition shadow-md shadow-indigo-100"
            >
              View in Lead Details &rarr;
            </button>
            <button
              onClick={handleReset}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm hover:bg-slate-200 transition"
            >
              Submit Another Inquiry
            </button>
          </div>
        </div>
      ) : (
        /* Form Card */
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Anti-spam hidden honeypot */}
            <input
              type="text"
              name="website_hp"
              value={websiteHp}
              onChange={(e) => setWebsiteHp(e.target.value)}
              style={{ display: 'none' }}
              tabIndex={-1}
              autoComplete="off"
            />

            {/* Service Selection Radio Cards */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-600" />
                Select Project Scope
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeServices.map((svc) => {
                  const isSelected = selectedServiceId === svc.id;
                  return (
                    <div
                      key={svc.id}
                      onClick={() => setSelectedServiceId(svc.id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-indigo-700 uppercase bg-indigo-100/70 px-2 py-0.5 rounded-md">
                            {svc.category}
                          </span>
                          <span className="text-xs font-extrabold text-slate-900">
                            {formatCurrency(svc.price)}
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm mt-2">{svc.title}</h4>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{svc.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Contact Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Your Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Liam Sterling"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.name ? 'border-rose-300 focus:ring-rose-500 bg-rose-50/30' : 'border-slate-300 focus:ring-indigo-500'
                    }`}
                  />
                </div>
                {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Business Email <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="liam@innovate.co"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.email ? 'border-rose-300 focus:ring-rose-500 bg-rose-50/30' : 'border-slate-300 focus:ring-indigo-500'
                    }`}
                  />
                </div>
                {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number (Optional)</label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 987-6543"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Company / Organization</label>
                <div className="relative">
                  <Building className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Innovate Tech Group"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* Message / Requirements */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Project Requirements &amp; Goals <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Briefly describe what you're looking to build, expected timelines, key features..."
                className={`w-full p-3.5 rounded-xl border text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.message ? 'border-rose-300 focus:ring-rose-500 bg-rose-50/30' : 'border-slate-300 focus:ring-indigo-500'
                }`}
              />
              {errors.message && <p className="text-xs text-rose-500 mt-1">{errors.message}</p>}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-base transition shadow-lg shadow-indigo-100 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <span>Sending inquiry to REST API...</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Project Inquiry</span>
                  </>
                )}
              </button>
              <p className="text-center text-[11px] text-slate-400 mt-3 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                Protected by server-side sanitization and honeypot validation
              </p>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
