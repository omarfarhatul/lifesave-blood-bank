import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/axios';
import { BloodGroup } from '../types';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Save, Loader2, Info } from 'lucide-react';

export const AddDonor: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields State
  const [name, setName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [lastDonationDate, setLastDonationDate] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const validate = () => {
    const tempErrors: Record<string, string> = {};
    if (!name.trim()) tempErrors.name = 'Full Name is required';
    if (!bloodGroup) tempErrors.bloodGroup = 'Blood Group is required';
    
    if (!age) {
      tempErrors.age = 'Age is required';
    } else {
      const ageNum = parseInt(age, 10);
      if (isNaN(ageNum) || ageNum < 18 || ageNum > 65) {
        tempErrors.age = 'Donor must be between 18 and 65 years old';
      }
    }

    if (!phone.trim()) {
      tempErrors.phone = 'Phone number is required';
    } else if (phone.length < 7) {
      tempErrors.phone = 'Please provide a valid phone number';
    }

    if (!email.trim()) {
      tempErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Please provide a valid email';
    }

    if (!address.trim()) tempErrors.address = 'Full address is required';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await api.post('/donors', {
        name,
        blood_group: bloodGroup,
        age,
        phone,
        email,
        address,
        last_donation_date: lastDonationDate || null,
        is_available: isAvailable
      });
      toast.success('Donor profile registered successfully!');
      navigate('/donors');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add donor profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="add-donor-container" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-slate-50 min-h-screen">
      {/* Back to List link */}
      <Link
        id="btn-add-donor-back"
        to="/donors"
        className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-slate-800 transition mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to Directory
      </Link>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        {/* Title Block */}
        <div className="px-6 py-5 bg-slate-50 border-b border-slate-100">
          <h1 className="text-xl font-bold text-slate-900">Add Donor Profile</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">Register a person as an active donor on our secure network.</p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Full Name */}
            <div className="sm:col-span-2">
              <label htmlFor="name" className="block text-sm font-semibold text-slate-700">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors(prev => ({ ...prev, name: '' }));
                }}
                className={`mt-1.5 block w-full px-3 py-2.5 border rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm ${
                  errors.name ? 'border-red-300 focus:ring-red-300/20' : 'border-slate-200'
                }`}
                placeholder="John Doe"
              />
              {errors.name && <p id="error-name" className="mt-1 text-xs text-red-600 font-semibold">{errors.name}</p>}
            </div>

            {/* Blood Group Select */}
            <div>
              <label htmlFor="bloodGroup" className="block text-sm font-semibold text-slate-700">
                Blood Group <span className="text-red-500">*</span>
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

            {/* Age */}
            <div>
              <label htmlFor="age" className="block text-sm font-semibold text-slate-700">
                Age <span className="text-red-500">*</span>
              </label>
              <input
                id="age"
                type="number"
                min="18"
                max="65"
                value={age}
                onChange={(e) => {
                  setAge(e.target.value);
                  if (errors.age) setErrors(prev => ({ ...prev, age: '' }));
                }}
                className={`mt-1.5 block w-full px-3 py-2.5 border rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm ${
                  errors.age ? 'border-red-300 focus:ring-red-300/20' : 'border-slate-200'
                }`}
                placeholder="28"
              />
              {errors.age && <p id="error-age" className="mt-1 text-xs text-red-600 font-semibold">{errors.age}</p>}
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-sm font-semibold text-slate-700">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                id="phone"
                type="text"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }));
                }}
                className={`mt-1.5 block w-full px-3 py-2.5 border rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm ${
                  errors.phone ? 'border-red-300 focus:ring-red-300/20' : 'border-slate-200'
                }`}
                placeholder="555-0199"
              />
              {errors.phone && <p id="error-phone" className="mt-1 text-xs text-red-600 font-semibold">{errors.phone}</p>}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
                }}
                className={`mt-1.5 block w-full px-3 py-2.5 border rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm ${
                  errors.email ? 'border-red-300 focus:ring-red-300/20' : 'border-slate-200'
                }`}
                placeholder="john.doe@example.com"
              />
              {errors.email && <p id="error-email" className="mt-1 text-xs text-red-600 font-semibold">{errors.email}</p>}
            </div>

            {/* Full Address */}
            <div className="sm:col-span-2">
              <label htmlFor="address" className="block text-sm font-semibold text-slate-700">
                Full Address / Area <span className="text-red-500">*</span>
              </label>
              <textarea
                id="address"
                rows={3}
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (errors.address) setErrors(prev => ({ ...prev, address: '' }));
                }}
                className={`mt-1.5 block w-full px-3 py-2.5 border rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm ${
                  errors.address ? 'border-red-300 focus:ring-red-300/20' : 'border-slate-200'
                }`}
                placeholder="123 Main Street, Suite 4B, Metropolis"
              />
              {errors.address && <p id="error-address" className="mt-1 text-xs text-red-600 font-semibold">{errors.address}</p>}
            </div>

            {/* Last Donation Date */}
            <div>
              <label htmlFor="lastDonationDate" className="block text-sm font-semibold text-slate-700">
                Last Donation Date <span className="text-xs text-slate-400 font-mono">(Optional)</span>
              </label>
              <input
                id="lastDonationDate"
                type="date"
                value={lastDonationDate}
                onChange={(e) => setLastDonationDate(e.target.value)}
                className="mt-1.5 block w-full px-3 py-2.5 border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm cursor-pointer"
              />
            </div>

            {/* Is Available Toggle */}
            <div className="flex items-center justify-between sm:pt-6">
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-slate-700">Available to Donate?</span>
                <span className="text-xs text-slate-400">Toggle whether this donor is currently ready to receive requests.</span>
              </div>
              <button
                id="btn-toggle-availability"
                type="button"
                onClick={() => setIsAvailable(!isAvailable)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                  isAvailable ? 'bg-red-600' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    isAvailable ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Form Actions footer */}
          <div className="flex justify-end space-x-3 border-t border-slate-100 pt-6">
            <Link
              id="btn-add-donor-cancel"
              to="/donors"
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
            <button
              id="btn-add-donor-submit"
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-sm font-semibold rounded-lg text-white shadow transition disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4.5 h-4.5 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4.5 h-4.5 mr-2" />
                  Save Donor
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDonor;
