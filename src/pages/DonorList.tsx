import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import { Donor, BloodGroup } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { ConfirmModal } from '../components/ConfirmModal';
import { Pagination } from '../components/Pagination';
import { Plus, Search, Filter, Edit, Trash2, Check, X, Phone, Mail, MapPin } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const DonorList: React.FC = () => {
  const { user } = useAuth();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState<BloodGroup | ''>('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Confirm Delete Modal
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const fetchDonors = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/donors');
      setDonors(res.data);
    } catch (err: any) {
      console.error('[Fetch Donors Error]', err);
      toast.error('Failed to load donors directory.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDonors();
  }, []);

  const handleDeleteClick = (id: number) => {
    setDeleteId(id);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    try {
      await api.delete(`/donors/${deleteId}`);
      toast.success('Donor profile deleted successfully');
      setDonors(donors.filter(d => d.id !== deleteId));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete donor');
    } finally {
      setIsDeleteModalOpen(false);
      setDeleteId(null);
    }
  };

  // Filter and search computation
  const filteredDonors = donors.filter(donor => {
    const matchesSearch =
      donor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      donor.phone.includes(searchQuery) ||
      donor.address.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesBloodGroup = selectedBloodGroup ? donor.blood_group === selectedBloodGroup : true;
    
    return matchesSearch && matchesBloodGroup;
  });

  // Pagination calculation
  const totalPages = Math.ceil(filteredDonors.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentDonors = filteredDonors.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (isLoading) {
    return <LoadingSpinner fullPage={true} message="Reading blood donors directory..." />;
  }

  return (
    <div id="donors-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 bg-slate-50 min-h-screen">
      {/* Top Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Blood Donors Directory</h1>
          <p className="text-slate-500 text-sm sm:text-base">Browse and connect with registered available blood donors.</p>
        </div>
        <Link
          id="btn-add-donor-top"
          to="/donors/add"
          className="inline-flex items-center px-4 py-2.5 bg-red-600 hover:bg-red-700 text-sm font-semibold rounded-xl text-white shadow-md transition self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4.5 h-4.5 mr-1.5" />
          Add New Donor
        </Link>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col sm:flex-row gap-4 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full sm:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-5 w-5" />
          </div>
          <input
            id="donor-search"
            type="text"
            placeholder="Search by name, phone, or location..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1); // Reset to first page
            }}
            className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 sm:text-sm"
          />
        </div>

        {/* Filter Dropdown */}
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            id="donor-blood-filter"
            value={selectedBloodGroup}
            onChange={(e) => {
              setSelectedBloodGroup(e.target.value as BloodGroup | '');
              setCurrentPage(1);
            }}
            className="block w-full sm:w-44 py-2 pl-3 pr-8 border border-slate-200 bg-white rounded-lg text-slate-700 sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 cursor-pointer"
          >
            <option value="">All Blood Groups</option>
            {bloodGroups.map(bg => (
              <option key={bg} value={bg}>{bg}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Directory Table Grid Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        {filteredDonors.length === 0 ? (
          <div className="p-16 text-center space-y-3 flex flex-col items-center justify-center">
            <Search className="w-12 h-12 text-slate-300 animate-pulse" />
            <h3 className="font-bold text-slate-700">No donors found</h3>
            <p className="text-slate-400 text-sm max-w-md">
              No registered profiles match your current search queries or filter selections. Try searching with other parameters or add a new donor.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table id="donors-list-table" className="min-w-full divide-y divide-slate-150">
              <thead className="bg-slate-50 font-mono text-xs text-slate-500 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Name</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Blood Group</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Age</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Contact Info</th>
                  <th scope="col" className="px-6 py-4 text-left font-semibold">Location</th>
                  <th scope="col" className="px-6 py-4 text-center font-semibold">Availability</th>
                  <th scope="col" className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100 text-sm text-slate-700">
                {currentDonors.map((donor) => {
                  const isOwner = donor.user_id === user?.id;
                  const isAuthorized = isOwner || user?.role === 'admin';

                  return (
                    <tr key={donor.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-900">{donor.name}</td>
                      <td className="px-6 py-4">
                        <BloodGroupBadge group={donor.blood_group} />
                      </td>
                      <td className="px-6 py-4">{donor.age} yrs</td>
                      <td className="px-6 py-4 space-y-1">
                        <div className="flex items-center text-xs text-slate-600">
                          <Phone className="w-3.5 h-3.5 mr-1 text-slate-400" />
                          {donor.phone}
                        </div>
                        <div className="flex items-center text-xs text-slate-600">
                          <Mail className="w-3.5 h-3.5 mr-1 text-slate-400" />
                          {donor.email}
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate" title={donor.address}>
                        <div className="flex items-center text-xs">
                          <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400 shrink-0" />
                          <span className="truncate">{donor.address}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {donor.is_available ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <Check className="w-3.5 h-3.5 mr-1 shrink-0" />
                            Available
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-slate-50 text-slate-500 border border-slate-200">
                            <X className="w-3.5 h-3.5 mr-1 shrink-0" />
                            Unavailable
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          {isAuthorized ? (
                            <>
                              <Link
                                id={`btn-edit-donor-${donor.id}`}
                                to={`/donors/${donor.id}/edit`}
                                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
                                title="Edit donor profile"
                              >
                                <Edit className="w-4 h-4" />
                              </Link>
                              {user?.role === 'admin' && (
                                <button
                                  id={`btn-delete-donor-${donor.id}`}
                                  onClick={() => handleDeleteClick(donor.id)}
                                  className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition"
                                  title="Delete donor profile"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </>
                          ) : (
                            <span className="text-xs text-slate-400 italic">View Only</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginated Footer */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Delete Donor Profile"
        message="Are you sure you want to permanently delete this donor profile? This operation cannot be undone."
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
        confirmText="Permanently Delete"
      />
    </div>
  );
};

export default DonorList;
