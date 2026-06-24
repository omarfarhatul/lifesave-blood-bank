import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import { BloodRequest, BloodGroup, RequestStatus } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { ConfirmModal } from '../components/ConfirmModal';
import { Plus, Search, Filter, Calendar, MapPin, Phone, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const RequestList: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<RequestStatus | ''>('');
  const [filterBloodGroup, setFilterBloodGroup] = useState<BloodGroup | ''>('');

  // Delete confirmations
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const fetchRequests = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/requests');
      setRequests(res.data);
    } catch (err: any) {
      console.error('[Fetch Requests Error]', err);
      toast.error('Could not load blood requests.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleUpdateStatus = async (id: number, status: RequestStatus) => {
    try {
      await api.patch(`/requests/${id}/status`, { status });
      toast.success(`Request marked as ${status}`);
      setRequests(requests.map(r => r.id === id ? { ...r, status } : r));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update request status');
    }
  };

  const handleDeleteClick = (id: number) => {
    setDeleteId(id);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    try {
      await api.delete(`/requests/${deleteId}`);
      toast.success('Blood request deleted successfully');
      setRequests(requests.filter(r => r.id !== deleteId));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete blood request');
    } finally {
      setIsDeleteModalOpen(false);
      setDeleteId(null);
    }
  };

  // Filter computation
  const filteredRequests = requests.filter(req => {
    const matchesSearch =
      req.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.hospital_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.contact_number.includes(searchQuery);

    const matchesStatus = filterStatus ? req.status === filterStatus : true;
    const matchesBloodGroup = filterBloodGroup ? req.blood_group === filterBloodGroup : true;

    return matchesSearch && matchesStatus && matchesBloodGroup;
  });

  if (isLoading) {
    return <LoadingSpinner fullPage={true} message="Reading active blood requests..." />;
  }

  return (
    <div id="requests-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 bg-slate-50 min-h-screen">
      {/* Header and top buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {user?.role === 'admin' ? 'All Blood Requests' : 'My Blood Requests'}
          </h1>
          <p className="text-slate-500 text-sm sm:text-base">
            {user?.role === 'admin'
              ? 'Review and manage all urgent blood bank requests globally.'
              : 'Monitor urgent requests raised by you for patients.'}
          </p>
        </div>
        <Link
          id="btn-add-request-top"
          to="/requests/add"
          className="inline-flex items-center px-4 py-2.5 bg-red-600 hover:bg-red-700 text-sm font-semibold rounded-xl text-white shadow-md transition self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4.5 h-4.5 mr-1.5" />
          Create Blood Request
        </Link>
      </div>

      {/* Filter Options */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search bar */}
        <div className="relative w-full md:max-w-xs">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-5 w-5" />
          </div>
          <input
            id="request-search"
            type="text"
            placeholder="Search patient, hospital..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm"
          />
        </div>

        {/* Dropdown filters group */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 hidden sm:inline" />
          
          {/* Status filter */}
          <select
            id="request-status-filter"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as RequestStatus | '')}
            className="block py-2 pl-3 pr-8 border border-slate-200 bg-white rounded-lg text-slate-700 sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="fulfilled">Fulfilled</option>
            <option value="cancelled">Cancelled</option>
          </select>

          {/* Blood group filter */}
          <select
            id="request-blood-filter"
            value={filterBloodGroup}
            onChange={(e) => setFilterBloodGroup(e.target.value as BloodGroup | '')}
            className="block py-2 pl-3 pr-8 border border-slate-200 bg-white rounded-lg text-slate-700 sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 cursor-pointer"
          >
            <option value="">All Blood Groups</option>
            {bloodGroups.map(bg => (
              <option key={bg} value={bg}>{bg}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Table Grid Box */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        {filteredRequests.length === 0 ? (
          <div className="p-16 text-center space-y-3 flex flex-col items-center justify-center">
            <Search className="w-12 h-12 text-slate-300 animate-pulse" />
            <h3 className="font-bold text-slate-700">No requests found</h3>
            <p className="text-slate-400 text-sm max-w-md">
              No matching requests were found in our systems. Clear filters or create a new request if needed.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table id="requests-list-table" className="min-w-full divide-y divide-slate-150">
              <thead className="bg-slate-50 font-mono text-xs text-slate-500 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Patient Name</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Blood Group</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Hospital</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Urgency</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Status</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Raised Date</th>
                  <th scope="col" className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100 text-sm text-slate-700">
                {filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{req.patient_name}</div>
                      <div className="flex items-center text-xs text-slate-500 mt-1">
                        <Phone className="w-3 h-3 mr-1" />
                        {req.contact_number}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <BloodGroupBadge group={req.blood_group} />
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate" title={req.hospital_name}>
                      <div className="flex items-center text-xs text-slate-600">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400 shrink-0" />
                        <span className="truncate">{req.hospital_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded text-xs font-semibold uppercase tracking-wider ${
                        req.urgency_level === 'critical' ? 'bg-red-50 text-red-700 border border-red-200' :
                        req.urgency_level === 'high' ? 'bg-orange-50 text-orange-700 border border-orange-200' :
                        req.urgency_level === 'medium' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}>
                        {req.urgency_level}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                        req.status === 'fulfilled' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        req.status === 'cancelled' ? 'bg-slate-50 text-slate-500 border border-slate-200' :
                        'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-500">
                      <div className="flex items-center">
                        <Calendar className="w-3.5 h-3.5 mr-1" />
                        {req.request_date ? new Date(req.request_date).toLocaleDateString() : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {user?.role === 'admin' ? (
                        <div className="flex items-center justify-end space-x-2">
                          {req.status === 'pending' && (
                            <>
                              <button
                                id={`btn-fulfill-req-${req.id}`}
                                onClick={() => handleUpdateStatus(req.id, 'fulfilled')}
                                className="p-1 text-emerald-600 hover:bg-emerald-50 rounded-md transition"
                                title="Mark as Fulfilled"
                              >
                                <CheckCircle className="w-5 h-5" />
                              </button>
                              <button
                                id={`btn-cancel-req-${req.id}`}
                                onClick={() => handleUpdateStatus(req.id, 'cancelled')}
                                className="p-1 text-slate-500 hover:bg-slate-50 rounded-md transition"
                                title="Mark as Cancelled"
                              >
                                <XCircle className="w-5 h-5" />
                              </button>
                            </>
                          )}
                          <button
                            id={`btn-delete-req-${req.id}`}
                            onClick={() => handleDeleteClick(req.id)}
                            className="p-1 text-red-500 hover:bg-red-50 rounded-md transition"
                            title="Delete Request"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">No Actions</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Delete Blood Request"
        message="Are you sure you want to permanently delete this blood request? The requester will no longer receive alerts."
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
        confirmText="Permanently Delete"
      />
    </div>
  );
};

export default RequestList;
