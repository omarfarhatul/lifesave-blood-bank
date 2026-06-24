import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/axios';
import { AdminStats, User, BloodRequest, RequestStatus } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, Heart, ClipboardList, Activity, Settings, Calendar, ShieldCheck, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAdminData = async () => {
    try {
      setIsLoading(true);
      const [statsRes, usersRes, requestsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/requests') // Get all requests
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setRequests(requestsRes.data);
    } catch (err: any) {
      console.error('[Admin Dashboard Load Error]', err);
      toast.error('Failed to load administrator metrics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUpdateStatus = async (id: number, status: RequestStatus) => {
    try {
      await api.patch(`/requests/${id}/status`, { status });
      toast.success(`Request status changed to ${status}`);
      // Refresh
      fetchAdminData();
    } catch (err: any) {
      toast.error('Failed to update request status');
    }
  };

  if (isLoading || !stats) {
    return <LoadingSpinner fullPage={true} message="Assembling administrator console..." />;
  }

  // Warm theme palette for chart
  const COLORS = ['#ef4444', '#f43f5e', '#3b82f6', '#0ea5e9', '#10b981', '#14b8a6', '#a855f7', '#8b5cf6'];

  return (
    <div id="admin-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 bg-slate-50 min-h-screen">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center">
            <Settings className="w-8 h-8 mr-2 text-red-600" />
            Administration Hub
          </h1>
          <p className="text-slate-500 text-sm sm:text-base">Global operations management, system configurations, and statistics oversight.</p>
        </div>
        
        {/* Navigation Actions */}
        <div className="flex flex-wrap gap-2">
          <Link
            id="btn-admin-users"
            to="/admin/users"
            className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-xl shadow-xs transition cursor-pointer"
          >
            User Account Management
          </Link>
          <Link
            id="btn-admin-requests"
            to="/requests"
            className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl shadow-md transition cursor-pointer"
          >
            Manage Blood Requests
          </Link>
        </div>
      </div>

      {/* KPI Counters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI 1: Active Donors */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Total Donors</p>
            <h3 className="text-3xl font-extrabold text-slate-900">{stats.totalDonors}</h3>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <Heart className="w-6 h-6 fill-red-50" />
          </div>
        </div>

        {/* KPI 2: Total Registered Users */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Total Users</p>
            <h3 className="text-3xl font-extrabold text-slate-900">{stats.totalUsers}</h3>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 3: Pending Requests */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Pending Requests</p>
            <h3 className="text-3xl font-extrabold text-red-600">{stats.pendingRequests}</h3>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <ClipboardList className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 4: Total Donations Logged */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Donations Saved</p>
            <h3 className="text-3xl font-extrabold text-emerald-600">{stats.totalDonations}</h3>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Activity className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Visual Chart and Recent Users Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recharts Bar Chart Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs lg:col-span-2 space-y-4">
          <div>
            <h3 className="font-bold text-slate-800 text-lg">Donors by Blood Group</h3>
            <p className="text-xs text-slate-400">Inventory allocation metrics on active available donors.</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.bloodGroupStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="blood_group" tickLine={false} axisLine={false} stroke="#64748b" fontSize={11} fontStyle="mono" />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} stroke="#64748b" fontSize={11} />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={45}>
                  {stats.bloodGroupStats.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Registered Users list */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4 flex flex-col h-full">
          <div>
            <h3 className="font-bold text-slate-800 text-lg">Recent User Accounts</h3>
            <p className="text-xs text-slate-400">Newly registered profiles on LifeSave.</p>
          </div>
          <div className="divide-y divide-slate-100 overflow-y-auto max-h-[250px] pr-2 space-y-3 flex-1">
            {users.slice(-5).reverse().map((u) => (
              <div key={u.id} className="flex items-center justify-between py-3 first:pt-0">
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-slate-900">{u.name}</p>
                  <p className="text-xs text-slate-500 font-mono">{u.email}</p>
                </div>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xxs font-mono uppercase font-bold tracking-wider ${
                  u.role === 'admin' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-slate-50 text-slate-500 border border-slate-200'
                }`}>
                  {u.role}
                </span>
              </div>
            ))}
          </div>
          <Link
            id="btn-all-users-panel"
            to="/admin/users"
            className="w-full text-center py-2 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 rounded-lg transition"
          >
            Manage User Roles
          </Link>
        </div>
      </div>

      {/* Global Urgent Requests table status management */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800">Critical Blood Requests Status Monitor</h3>
          <span className="inline-flex items-center text-xs font-mono font-semibold text-slate-400">
            <ShieldCheck className="w-4 h-4 mr-1 text-red-500" />
            Admin Authority Enabled
          </span>
        </div>

        {requests.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            No active blood requests found in system archives.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table id="admin-requests-table" className="min-w-full divide-y divide-slate-150">
              <thead className="bg-slate-50 font-mono text-xs text-slate-500 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-3.5 text-left font-semibold">Patient Name</th>
                  <th scope="col" className="px-6 py-3.5 text-left font-semibold">Blood Group</th>
                  <th scope="col" className="px-6 py-3.5 text-left font-semibold">Hospital Destination</th>
                  <th scope="col" className="px-6 py-3.5 text-left font-semibold">Contact Contact</th>
                  <th scope="col" className="px-6 py-3.5 text-left font-semibold">Urgency</th>
                  <th scope="col" className="px-6 py-3.5 text-left font-semibold">Status</th>
                  <th scope="col" className="px-6 py-3.5 text-right font-semibold">Quick State Transition</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100 text-sm text-slate-700">
                {requests.slice(0, 10).map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{req.patient_name}</td>
                    <td className="px-6 py-4">
                      <BloodGroupBadge group={req.blood_group} />
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate" title={req.hospital_name}>{req.hospital_name}</td>
                    <td className="px-6 py-4 text-xs font-mono">{req.contact_number}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                        req.urgency_level === 'critical' ? 'bg-red-50 text-red-800' :
                        req.urgency_level === 'high' ? 'bg-orange-50 text-orange-800' :
                        req.urgency_level === 'medium' ? 'bg-amber-50 text-amber-800' :
                        'bg-emerald-50 text-emerald-800'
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
                    <td className="px-6 py-4 text-right">
                      {req.status === 'pending' ? (
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            id={`btn-admin-fulfill-${req.id}`}
                            onClick={() => handleUpdateStatus(req.id, 'fulfilled')}
                            className="inline-flex items-center px-2 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-md transition"
                          >
                            <CheckCircle className="w-3.5 h-3.5 mr-1" />
                            Fulfill
                          </button>
                          <button
                            id={`btn-admin-cancel-${req.id}`}
                            onClick={() => handleUpdateStatus(req.id, 'cancelled')}
                            className="inline-flex items-center px-2 py-1 text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-md transition"
                          >
                            <XCircle className="w-3.5 h-3.5 mr-1" />
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Completed</span>
                      )}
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

export default AdminDashboard;
