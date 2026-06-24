import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import { Donor, BloodRequest, Donation } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { PlusCircle, FileText, Heart, Activity, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const UserDashboard: React.FC = () => {
  const { user } = useAuth();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        const [donorsRes, requestsRes, donationsRes] = await Promise.all([
          api.get('/donors'),
          api.get('/requests'),
          api.get('/donations')
        ]);
        
        // Filter donors added by this user
        const userDonors = donorsRes.data.filter((d: Donor) => d.user_id === user?.id);
        setDonors(userDonors);
        setRequests(requestsRes.data);
        setDonations(donationsRes.data);
      } catch (err: any) {
        console.error('[Dashboard Load error]', err);
        toast.error('Could not fetch updated dashboard details.');
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  if (isLoading) {
    return <LoadingSpinner fullPage={true} message="Loading your personal dashboard..." />;
  }

  return (
    <div id="dashboard-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 bg-slate-50 min-h-screen">
      {/* Welcome Hero header */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-100 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome back, <span className="text-red-600">{user?.name}</span>!
          </h1>
          <p className="text-slate-500 text-sm sm:text-base mt-1">
            Manage your registered donor accounts, monitor your blood requests, and review historic saves.
          </p>
        </div>
        
        {/* Quick Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <Link
            id="btn-quick-add-donor"
            to="/donors/add"
            className="inline-flex items-center px-4 py-2.5 border border-transparent text-sm font-semibold rounded-xl text-white bg-red-600 hover:bg-red-700 shadow-md transition"
          >
            <PlusCircle className="w-4.5 h-4.5 mr-2" />
            Add Donor Profile
          </Link>
          <Link
            id="btn-quick-make-request"
            to="/requests/add"
            className="inline-flex items-center px-4 py-2.5 border border-slate-200 text-sm font-semibold rounded-xl text-slate-700 bg-white hover:bg-slate-50 shadow-xs transition"
          >
            <FileText className="w-4.5 h-4.5 mr-2 text-slate-400" />
            Request Blood
          </Link>
        </div>
      </div>

      {/* Stats Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Card 1: Donors Added */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4">
          <div className="p-3.5 bg-red-50 text-red-600 rounded-xl">
            <Heart className="w-6 h-6 fill-red-50" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">My Donors Added</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{donors.length}</h3>
          </div>
        </div>

        {/* Card 2: My Blood Requests */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4">
          <div className="p-3.5 bg-blue-50 text-blue-600 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">My Blood Requests</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{requests.length}</h3>
          </div>
        </div>

        {/* Card 3: Saved Lives/Donations */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4">
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">Donations Made</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{donations.length}</h3>
          </div>
        </div>
      </div>

      {/* My Blood Requests list section */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800">My Recent Blood Requests</h3>
          <Link to="/requests" className="text-sm font-semibold text-red-600 hover:text-red-700">
            View All
          </Link>
        </div>

        {requests.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
            <AlertCircle className="w-12 h-12 text-slate-300" />
            <h4 className="font-bold text-slate-700">No requests raised yet</h4>
            <p className="text-slate-400 text-sm max-w-sm">
              If a relative or patient is in urgent need of blood, raise a request to alert verified donors.
            </p>
            <Link
              id="btn-empty-make-request"
              to="/requests/add"
              className="mt-2 inline-flex items-center px-4 py-2 border border-transparent text-sm font-semibold rounded-lg text-white bg-red-600 hover:bg-red-700"
            >
              Raise Urgent Request
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table id="recent-requests-table" className="min-w-full divide-y divide-slate-150">
              <thead className="bg-slate-50 font-mono text-xs text-slate-500 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-3.5 text-left font-semibold">Patient Name</th>
                  <th scope="col" className="px-6 py-3.5 text-left font-semibold">Blood Group</th>
                  <th scope="col" className="px-6 py-3.5 text-left font-semibold">Hospital</th>
                  <th scope="col" className="px-6 py-3.5 text-left font-semibold">Urgency</th>
                  <th scope="col" className="px-6 py-3.5 text-left font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100 text-sm text-slate-700">
                {requests.slice(0, 5).map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{req.patient_name}</td>
                    <td className="px-6 py-4">
                      <BloodGroupBadge group={req.blood_group} />
                    </td>
                    <td className="px-6 py-4">{req.hospital_name}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                        req.urgency_level === 'critical' ? 'bg-rose-100 text-rose-800' :
                        req.urgency_level === 'high' ? 'bg-orange-100 text-orange-800' :
                        req.urgency_level === 'medium' ? 'bg-amber-100 text-amber-800' :
                        'bg-emerald-100 text-emerald-800'
                      }`}>
                        {req.urgency_level}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${
                        req.status === 'fulfilled' ? 'bg-emerald-100 text-emerald-800' :
                        req.status === 'cancelled' ? 'bg-slate-100 text-slate-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {req.status}
                      </span>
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

export default UserDashboard;
