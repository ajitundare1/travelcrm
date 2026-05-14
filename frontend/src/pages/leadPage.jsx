import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Globe,
  FileText,
  AlertCircle,
  Info,
  Sparkles,
  ChevronRight
} from 'lucide-react';

import API from '../api/axios';
import { Field } from '../components/FormFields';

const STATUSES = [
  'NEW',
  'CONTACTED',
  'FOLLOW_UP_PENDING',
  'QUOTATION_SENT',
  'NEGOTIATION',
  'CONFIRMED',
  'LOST',
  'CLOSED'
];

const SOURCES = [
  'WEBSITE',
  'WHATSAPP',
  'WALK_IN',
  'REFERENCE',
  'SOCIAL_MEDIA'
];

const initialForm = {
  name: '',
  mobile: '',
  email: '',
  destination: '',
  travelType: 'DOMESTIC',
  travelDate: '',
  travelers: 1,
  budget: '',
  source: 'WEBSITE',
  executive: '',
  status: 'NEW',
  notes: '',
  bookingAmount: '',
  failureReason: ''
};

export default function LeadPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [executives, setExecutives] = useState([]);

  const fetchExecutives = useCallback(async () => {
    try {
      const response = await API.get('/users');
      setExecutives(response.data);
    } catch (err) {
      console.error('Executive Fetch Error:', err);
    }
  }, []);

  const fetchLead = useCallback(async () => {
    try {
      const response = await API.get(`/leads/${id}`);
      const lead = response.data;
      setForm({
        name: lead.customerName || '',
        mobile: lead.mobileNumber || '',
        email: lead.email || '',
        destination: lead.destination || '',
        travelType: lead.travelType || 'DOMESTIC',
        travelDate: lead.travelDate || '',
        travelers: lead.numberOfTravelers || 1,
        budget: lead.budget || '',
        source: lead.leadSource || 'WEBSITE',
        executive: lead.assignedExecutive?.id || '',
        status: lead.status || 'NEW',
        notes: lead.notes || '',
        bookingAmount: lead.bookingAmount || '',
        failureReason: lead.failureReason || ''
      });
    } catch (err) {
      console.error('Lead Fetch Error:', err);
      alert('Failed to fetch lead details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchExecutives();
    if (isEdit) {
      fetchLead();
    }
  }, [id, fetchExecutives, fetchLead, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Customer name is required';
    if (!form.mobile.trim() || !/^\d{10}$/.test(form.mobile)) errs.mobile = 'Valid 10-digit mobile required';
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email address';
    if (!form.destination.trim()) errs.destination = 'Destination is required';
    if (!form.travelDate) errs.travelDate = 'Travel date is required';
    if (!form.budget || isNaN(form.budget)) errs.budget = 'Valid budget is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstError = document.getElementById(Object.keys(errs)[0]);
      firstError?.focus();
      return;
    }

    setSaving(true);
    const payload = {
      customerName: form.name,
      mobileNumber: form.mobile,
      email: form.email,
      destination: form.destination,
      travelType: form.travelType,
      travelDate: form.travelDate,
      numberOfTravelers: Number(form.travelers),
      budget: Number(form.budget),
      leadSource: form.source,
      assignedExecutive: form.executive ? { id: Number(form.executive) } : null,
      status: form.status,
      notes: form.notes,
      bookingAmount: form.bookingAmount ? Number(form.bookingAmount) : null,
      failureReason: form.failureReason || null
    };

    try {
      if (isEdit) {
        await API.put(`/leads/${id}`, payload);
      } else {
        await API.post('/leads', payload);
      }
      navigate('/leads');
    } catch (err) {
      console.error('Save Error:', err);
      alert(err.response?.data?.message || 'Failed to save lead. Please try again.');
    } finally {
      setSaving(true); // Keep disabled until nav
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 font-medium">Fetching enquiry details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-in fade-in duration-500">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate(-1)}
            className="p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-gray-500 hover:text-indigo-600 hover:border-indigo-100 dark:hover:border-indigo-900 shadow-sm transition-all group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          </button>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg text-[10px] font-black  tracking-wider">
                {isEdit ? 'Update Entry' : 'New Entry'}
              </span>
              {isEdit && <span className="text-gray-300 dark:text-gray-700">/</span>}
              {isEdit && <span className="text-xs font-bold text-gray-400">ID: #{id}</span>}
            </div>
            <h2 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-3">
              {isEdit ? 'Edit Enquiry' : 'Create New Enquiry'}
              {!isEdit && <Sparkles className="text-amber-400" size={20} />}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/leads')}
            className="px-6 py-3 text-sm font-bold text-gray-500 hover:text-gray-700 dark:text-gray-400"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 dark:shadow-none hover:scale-[1.02] active:scale-100 transition-all disabled:opacity-50 disabled:pointer-events-none"
          >
            <Save size={18} />
            {saving ? 'Saving...' : isEdit ? 'Update' : 'Save Enquiry'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* MAIN FORM AREA */}
        <div className="lg:col-span-8 space-y-8">

          {/* CUSTOMER INFO */}
          <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 p-10 space-y-8 shadow-sm">
            <div className="flex items-center gap-4 border-b border-gray-50 dark:border-gray-800 pb-6 mb-2">
              <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600">
                <User size={20} />
              </div>
              <h3 className="font-black text-lg text-gray-900 dark:text-white  tracking-tight">
                Customer Information
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Field
                label="Full Name"
                name="name"
                icon={User}
                value={form.name}
                onChange={handleChange}
                error={errors.name}
                placeholder="e.g. John Doe"
              />

              <Field
                label="Mobile Number"
                name="mobile"
                icon={Phone}
                value={form.mobile}
                onChange={handleChange}
                error={errors.mobile}
                placeholder="10-digit number"
              />

              <div className="md:col-span-2">
                <Field
                  label="Email Address"
                  name="email"
                  icon={Mail}
                  value={form.email}
                  onChange={handleChange}
                  error={errors.email}
                  placeholder="name@example.com"
                />
              </div>
            </div>
          </div>

          {/* TRAVEL DETAILS */}
          <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 p-10 space-y-8 shadow-sm">
            <div className="flex items-center gap-4 border-b border-gray-50 dark:border-gray-800 pb-6 mb-2">
              <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600">
                <Globe size={20} />
              </div>
              <h3 className="font-black text-lg text-gray-900 dark:text-white  tracking-tight">
                Travel & Booking Details
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="md:col-span-2">
                <Field
                  label="Destination"
                  name="destination"
                  icon={MapPin}
                  value={form.destination}
                  onChange={handleChange}
                  error={errors.destination}
                  placeholder="Where do they want to go?"
                  autoComplete="off"
                />
              </div>

              <Field
                label="Travel Type"
                name="travelType"
                icon={Globe}
              >
                <select>
                  <option value="DOMESTIC">Domestic</option>
                  <option value="INTERNATIONAL">International</option>
                </select>
              </Field>

              <Field
                label="Departure Date"
                name="travelDate"
                type="date"
                icon={Calendar}
                value={form.travelDate}
                onChange={handleChange}
                error={errors.travelDate}
              />

              <Field
                label="No. of Travelers"
                name="travelers"
                type="number"
                icon={Users}
                value={form.travelers}
                onChange={handleChange}
                min="1"
              />

              <Field
                label="Planned Budget (₹)"
                name="budget"
                type="number"
                icon={DollarSign}
                value={form.budget}
                onChange={handleChange}
                error={errors.budget}
                placeholder="Approx. budget"
              />
            </div>
          </div>

          {/* ADDITIONAL NOTES */}
          <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 p-10 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-10 h-10 bg-gray-50 dark:bg-gray-800 rounded-xl flex items-center justify-center text-gray-600">
                <FileText size={20} />
              </div>
              <h3 className="font-black text-lg text-gray-900 dark:text-white  tracking-tight">
                Special Requirements / Notes
              </h3>
            </div>

            <textarea
              name="notes"
              rows={6}
              value={form.notes}
              onChange={handleChange}
              placeholder="Enter any additional requirements, preferences, or notes from the customer..."
              className="w-full px-6 py-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all duration-200 resize-none"
            />
          </div>
        </div>

        {/* SIDEBAR STATUS AREA */}
        <div className="lg:col-span-4 space-y-6">

          {/* ASSIGNMENT & STATUS */}
          <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 p-6 space-y-8 shadow-sm">
            <h4 className="font-black text-xs text-gray-400  tracking-widest border-b border-gray-50 dark:border-gray-800 pb-2">
              Lead Control
            </h4>

            <Field
              label="Current Status"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <select>
                {STATUSES.map(s => (
                  <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </Field>

            <Field
              label="Lead Source"
              name="source"
              value={form.source}
              onChange={handleChange}
            >
              <select>
                {SOURCES.map(s => (
                  <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </Field>

            <Field
              label="Assigned Executive"
              name="executive"
              value={form.executive}
              onChange={handleChange}
            >
              <select>
                <option value="">Unassigned</option>
                {executives.map(e => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </Field>
          </div>

          {/* DYNAMIC CLOSURE DETAILS */}
          {(form.status === 'CONFIRMED' || form.status === 'LOST') && (
            <div className="bg-white dark:bg-gray-900 rounded-[2rem] border-2 border-indigo-100 dark:border-indigo-900/50 p-8 space-y-6 shadow-xl animate-in zoom-in-95 duration-300">
              <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400">
                <Info size={18} />
                <h4 className="font-black text-sm  tracking-tight">
                  Closure Information
                </h4>
              </div>

              {form.status === 'CONFIRMED' ? (
                <Field
                  label="Final Booking Amount (₹)"
                  name="bookingAmount"
                  type="number"
                  icon={DollarSign}
                  value={form.bookingAmount}
                  onChange={handleChange}
                  placeholder="Total amount collected"
                />
              ) : (
                <Field
                  label="Reason for Loss"
                  name="failureReason"
                  icon={AlertCircle}
                  value={form.failureReason}
                  onChange={handleChange}
                  placeholder="Why was the lead lost?"
                />
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
