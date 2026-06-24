import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/axios';
import { BloodGroup, UrgencyLevel } from '../types';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Send, Loader2 } from 'lucide-react';

export const AddRequest: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields State
  const [patientName, setPatientName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>('');
  const [hospitalName, setHospitalName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [urgencyLevel, setUrgencyLevel] = useState<UrgencyLevel | ''>('');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const urgencies: { value: UrgencyLevel; label: string }[] = [
    { value: 'low', label: 'Low (General planning)' },
    { value: 'medium', label: 'Medium (Next 48 Hours)' },
    { value: 'high', label: 'High (Next 12 Hours)' },
    { value: 'critical', label: 'Critical (Immediate transfusion needed)' }
  ];

  const validate = () => {
    const tempErrors: Record<string, string> = {};
    if (!patientName.trim()) tempErrors.patientName = 'Patient Name is required';
    if (!bloodGroup) tempErrors.bloodGroup = 'Blood Group is required';
    if (!hospitalName.trim()) tempErrors.hospitalName = 'Hospital Name is required';
    
    if (!contactNumber.trim()) {
      tempErrors.contactNumber = 'Contact number is required';
    } else if (contactNumber.length < 7) {
      tempErrors.contactNumber = 'Please provide a valid contact number';
    }

    if (!urgencyLevel) tempErrors.urgencyLevel = 'Urgency Level is required';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await api.post('/requests', {
        patient_name: patientName,
        blood_group: bloodGroup,
        hospital_name: hospitalName,
        contact_number: contactNumber,
        urgency_level: urgencyLevel,
        notes
      });
      toast.success('Urgent blood request raised successfully!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit blood request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="add-request-container" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-slate-50 min-h-screen">
      {/* Back link */}
      <Link
        id="btn-add-request-back"
        to="/requests"
        className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-slate-800 transition mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to Requests
      </Link>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        {/* Title Panel */}
        <div className="px-6 py-5 bg-slate-50 border-b border-slate-100">
          <h1 className="text-xl font-bold text-slate-900">Create Blood Request</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">Submit an urgent blood request to alert available local donors.</p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Patient Name */}
            <div className="sm:col-span-2">
              <label htmlFor="patientName" className="block text-sm font-semibold text-slate-700">
                Patient Name <span className="text-red-500">*</span>
              </label>
              <input
                id="patientName"
                type="text"
                value={patientName}
                onChange={(e) => {
                  setPatientName(e.target.value);
                  if (errors.patientName) setErrors(prev => ({ ...prev, patientName: '' }));
                }}
                className={`mt-1.5 block w-full px-3 py-2.5 border rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm ${
                  errors.patientName ? 'border-red-300 focus:ring-red-300/20' : 'border-slate-200'
                }`}
                placeholder="Robert Stark"
              />
              {errors.patientName && <p id="error-patient-name" className="mt-1 text-xs text-red-600 font-semibold">{errors.patientName}</p>}
            </div>

            {/* Blood Group Select */}
            <div>
              <label htmlFor="bloodGroup" className="block text-sm font-semibold text-slate-700">
                Requested Blood Group <span className="text-red-500">*</span>
              </label>
              <select
                id="bloodGroup"
                value={bloodGroup}
                onChange={(e) => {
                  setBloodGroup(e.target.value as BloodGroup);
                  if (errors.bloodGroup) setErrors(prev => ({ ...prev, bloodGroup: '' }));
                }}
                className={`mt-1.5 block w-full px-3 py-2.5 border rounded-lg text-slate-700 bg-white focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm cursor-pointer ${
                  errors.bloodGroup ? 'border-red-300 focus:ring-red-300/20' : 'border-slate-200'
                }`}
              >
                <option value="">Select Blood Group</option>
                {bloodGroups.map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
              {errors.bloodGroup && <p id="error-bloodgroup" className="mt-1 text-xs text-red-600 font-semibold">{errors.bloodGroup}</p>}
            </div>

            {/* Urgency Level Select */}
            <div>
              <label htmlFor="urgencyLevel" className="block text-sm font-semibold text-slate-700">
                Urgency Level <span className="text-red-500">*</span>
              </label>
              <select
                id="urgencyLevel"
                value={urgencyLevel}
                onChange={(e) => {
                  setUrgencyLevel(e.target.value as UrgencyLevel);
                  if (errors.urgencyLevel) setErrors(prev => ({ ...prev, urgencyLevel: '' }));
                }}
                className={`mt-1.5 block w-full px-3 py-2.5 border rounded-lg text-slate-700 bg-white focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm cursor-pointer ${
                  errors.urgencyLevel ? 'border-red-300 focus:ring-red-300/20' : 'border-slate-200'
                }`}
              >
                <option value="">Select Urgency</option>
                {urgencies.map(u => (
                  <option key={u.value} value={u.value}>{u.label}</option>
                ))}
              </select>
              {errors.urgencyLevel && <p id="error-urgency" className="mt-1 text-xs text-red-600 font-semibold">{errors.urgencyLevel}</p>}
            </div>

            {/* Hospital Name */}
            <div className="sm:col-span-2">
              <label htmlFor="hospitalName" className="block text-sm font-semibold text-slate-700">
                Hospital Name & Address <span className="text-red-500">*</span>
              </label>
              <input
                id="hospitalName"
                type="text"
                value={hospitalName}
                onChange={(e) => {
                  setHospitalName(e.target.value);
                  if (errors.hospitalName) setErrors(prev => ({ ...prev, hospitalName: '' }));
                }}
                className={`mt-1.5 block w-full px-3 py-2.5 border rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm ${
                  errors.hospitalName ? 'border-red-300 focus:ring-red-300/20' : 'border-slate-200'
                }`}
                placeholder="Mercy General Hospital, Block C"
              />
              {errors.hospitalName && <p id="error-hospital" className="mt-1 text-xs text-red-600 font-semibold">{errors.hospitalName}</p>}
            </div>

            {/* Contact Number */}
            <div>
              <label htmlFor="contactNumber" className="block text-sm font-semibold text-slate-700">
                Contact Number <span className="text-red-500">*</span>
              </label>
              <input
                id="contactNumber"
                type="text"
                value={contactNumber}
                onChange={(e) => {
                  setContactNumber(e.target.value);
                  if (errors.contactNumber) setErrors(prev => ({ ...prev, contactNumber: '' }));
                }}
                className={`mt-1.5 block w-full px-3 py-2.5 border rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm ${
                  errors.contactNumber ? 'border-red-300 focus:ring-red-300/20' : 'border-slate-200'
                }`}
                placeholder="555-0921"
              />
              {errors.contactNumber && <p id="error-contact" className="mt-1 text-xs text-red-600 font-semibold">{errors.contactNumber}</p>}
            </div>

            {/* Notes / Clinical Requirements */}
            <div className="sm:col-span-2">
              <label htmlFor="notes" className="block text-sm font-semibold text-slate-700">
                Notes / Additional Instructions <span className="text-xs text-slate-400 font-mono">(Optional)</span>
              </label>
              <textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1.5 block w-full px-3 py-2.5 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm"
                placeholder="Please state units required, specific medical preconditions, or donor reporting windows."
              />
            </div>
          </div>

          {/* Form Action buttons */}
          <div className="flex justify-end space-x-3 border-t border-slate-100 pt-6">
            <Link
              id="btn-add-request-cancel"
              to="/requests"
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
            <button
              id="btn-add-request-submit"
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-sm font-semibold rounded-lg text-white shadow transition disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4.5 h-4.5 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4.5 h-4.5 mr-2" />
                  Raise Request
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddRequest;
