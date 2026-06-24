import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import { Donation, Donor, BloodRequest, BloodGroup } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Plus, Calendar, MapPin, Heart, AlertCircle, FileText, Check, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const DonationList: React.FC = () => {
  const { user } = useAuth();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form State for Recording Donation
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [donorId, setDonorId] = useState('');
  const [requestId, setRequestId] = useState('');
  const [donationDate, setDonationDate] = useState(new Date().toISOString().split('T')[0]);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>('');
  const [units, setUnits] = useState('1.0');
  const [hospital, setHospital] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fetchDonationsData = async () => {
    try {
      setIsLoading(true);
      const [donationsRes, donorsRes, requestsRes] = await Promise.all([
        api.get('/donations'),
        api.get('/donors'),
        api.get('/requests')
      ]);
      setDonations(donationsRes.data);
      setDonors(donorsRes.data);
      setRequests(requestsRes.data);
    } catch (err: any) {
      console.error('[Fetch Donations Error]', err);
      toast.error('Could not load donation history records.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDonationsData();
  }, []);

  const handleSaveDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorId || !donationDate || !bloodGroup || !units || !hospital) {
      toast.error('Please fill in all mandatory fields');
      return;
    }

    setIsSaving(true);
    try {
      await api.post('/donations', {
        donor_id: donorId,
        request_id: requestId || null,
        donation_date: donationDate,
        blood_group: bloodGroup,
        units: parseFloat(units),
        hospital,
        notes
      });
      toast.success('Donation logged successfully!');
      setIsFormOpen(false);
      // Reset form
      setDonorId('');
      setRequestId('');
      setBloodGroup('');
      setHospital('');
      setNotes('');
      // Refresh
      fetchDonationsData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to record donation');
    } finally {
      setIsSaving(false);
    }
  };

  // Helper to resolve donor names
  const getDonorName = (id: number) => {
    const d = donors.find(x => x.id === id);
    return d ? d.name : `Donor #${id}`;
  };

  // Helper to resolve requests
  const getRequestText = (reqId: number | null) => {
    if (!reqId) return 'Routine Donation';
    const r = requests.find(x => x.id === reqId);
    return r ? `Patient: ${r.patient_name}` : `Request #${reqId}`;
  };

  if (isLoading) {
    return <LoadingSpinner fullPage={true} message="Reading historic donations..." />;
  }

  return (
    <div id="donations-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 bg-slate-50 min-h-screen">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Logged Blood Donations</h1>
          <p className="text-slate-500 text-sm sm:text-base">History logs of successful life-saving transfusions and routines.</p>
        </div>
        <button
          id="btn-log-donation"
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="inline-flex items-center px-4 py-2.5 bg-red-600 hover:bg-red-700 text-sm font-semibold rounded-xl text-white shadow-md transition self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4.5 h-4.5 mr-1.5" />
          Record Donation
        </button>
      </div>

      {/* Accordion Record Form */}
      {isFormOpen && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-100 shadow-lg max-w-3xl mx-auto space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-900">Record a Successful Donation</h2>
            <p className="text-xs text-slate-500 mt-1">Add historic coordinates to increment saves counters and update donation date trackers.</p>
          </div>
          <form onSubmit={handleSaveDonation} className="grid grid-cols-1 sm:grid-cols-2 gap-5" noValidate>
            {/* Select Donor */}
            <div>
              <label htmlFor="form-donor" className="block text-sm font-semibold text-slate-700">
                Select Donor Profile <span className="text-red-500">*</span>
              </label>
              <select
                id="form-donor"
                value={donorId}
                onChange={(e) => {
                  setDonorId(e.target.value);
                  // Auto fill blood group of donor if matches
                  const matched = donors.find(x => x.id === parseInt(e.target.value, 10));
                  if (matched) setBloodGroup(matched.blood_group);
                }}
                className="mt-1.5 block w-full px-3 py-2 border border-slate-200 bg-white rounded-lg text-slate-700 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 cursor-pointer"
              >
                <option value="">Select Donor</option>
                {donors.map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.blood_group})</option>
                ))}
              </select>
            </div>

            {/* Select Associated Request */}
            <div>
              <label htmlFor="form-request" className="block text-sm font-semibold text-slate-700">
                Associated Blood Request <span className="text-xs text-slate-400">(Optional)</span>
              </label>
              <select
                id="form-request"
                value={requestId}
                onChange={(e) => setRequestId(e.target.value)}
                className="mt-1.5 block w-full px-3 py-2 border border-slate-200 bg-white rounded-lg text-slate-700 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 cursor-pointer"
              >
                <option value="">None (Routine Donation)</option>
                {requests.map(r => (
                  <option key={r.id} value={r.id}>Patient: {r.patient_name} - {r.hospital_name} ({r.blood_group})</option>
                ))}
              </select>
            </div>

            {/* Blood group */}
            <div>
              <label htmlFor="form-blood-group" className="block text-sm font-semibold text-slate-700">
                Blood Group <span className="text-red-500">*</span>
              </label>
              <select
                id="form-blood-group"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                className="mt-1.5 block w-full px-3 py-2 border border-slate-200 bg-white rounded-lg text-slate-700 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 cursor-pointer"
              >
                <option value="">Select Blood Group</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            {/* Units */}
            <div>
              <label htmlFor="form-units" className="block text-sm font-semibold text-slate-700">
                Units Donated <span className="text-red-500">*</span>
              </label>
              <input
                id="form-units"
                type="number"
                step="0.1"
                min="0.1"
                max="5.0"
                value={units}
                onChange={(e) => setUnits(e.target.value)}
                className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              />
            </div>

            {/* Donation date */}
            <div>
              <label htmlFor="form-date" className="block text-sm font-semibold text-slate-700">
                Donation Date <span className="text-red-500">*</span>
              </label>
              <input
                id="form-date"
                type="date"
                value={donationDate}
                onChange={(e) => setDonationDate(e.target.value)}
                className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-700 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 cursor-pointer"
              />
            </div>

            {/* Hospital location */}
            <div>
              <label htmlFor="form-hospital" className="block text-sm font-semibold text-slate-700">
                Hospital / Blood Drive <span className="text-red-500">*</span>
              </label>
              <input
                id="form-hospital"
                type="text"
                value={hospital}
                onChange={(e) => setHospital(e.target.value)}
                className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-950 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                placeholder="Central Blood Bank"
              />
            </div>

            {/* Notes */}
            <div className="sm:col-span-2">
              <label htmlFor="form-notes" className="block text-sm font-semibold text-slate-700">
                Notes <span className="text-xs text-slate-400">(Optional)</span>
              </label>
              <textarea
                id="form-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1.5 block w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-950 text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                placeholder="Pre-checks completed, iron level stable, regular donor."
              />
            </div>

            <div className="sm:col-span-2 flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                id="btn-donation-form-cancel"
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                id="btn-donation-form-submit"
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-sm font-semibold rounded-lg text-white shadow transition disabled:opacity-50 cursor-pointer"
              >
                {isSaving ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : 'Log Record'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        {donations.length === 0 ? (
          <div className="p-16 text-center space-y-3 flex flex-col items-center justify-center">
            <Heart className="w-12 h-12 text-slate-300 animate-pulse" />
            <h3 className="font-bold text-slate-700">No donations registered</h3>
            <p className="text-slate-400 text-sm max-w-md">
              No historical saves or blood donations have been registered yet. Track successful blood draws to build a digital saves record.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table id="donations-list-table" className="min-w-full divide-y divide-slate-150">
              <thead className="bg-slate-50 font-mono text-xs text-slate-500 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Donor Name</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Type</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Blood Group</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Volume (Units)</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Location</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Donation Date</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100 text-sm text-slate-700">
                {donations.map((don) => (
                  <tr key={don.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{getDonorName(don.donor_id)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-xs text-slate-600">
                        <FileText className="w-3.5 h-3.5 mr-1 text-slate-400 shrink-0" />
                        {getRequestText(don.request_id)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                        {don.blood_group}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono font-semibold">{don.units} Units</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-xs text-slate-600">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400 shrink-0" />
                        {don.hospital}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-500">
                      <div className="flex items-center">
                        <Calendar className="w-3.5 h-3.5 mr-1" />
                        {new Date(don.donation_date).toLocaleDateString()}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DonationList;
