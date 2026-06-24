import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import { User } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmModal } from '../components/ConfirmModal';
import { ArrowLeft, UserCheck, Shield, Trash2, Calendar } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const UserManagement: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Deletion state
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch (err: any) {
      console.error('[Admin Fetch Users Error]', err);
      toast.error('Could not retrieve user registration databases.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleRole = async (user: User) => {
    if (user.id === currentUser?.id) {
      toast.error('You cannot change your own administrative credentials!');
      return;
    }

    const newRole = user.role === 'admin' ? 'user' : 'admin';

    try {
      await api.put(`/admin/users/${user.id}/role`, { role: newRole });
      toast.success(`Role for ${user.name} changed to ${newRole}`);
      setUsers(users.map(u => u.id === user.id ? { ...u, role: newRole } : u));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update user privilege.');
    }
  };

  const handleDeleteClick = (id: number) => {
    if (id === currentUser?.id) {
      toast.error('You are currently authenticated as this administrator. Account cannot be deleted.');
      return;
    }
    setDeleteId(id);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    try {
      await api.delete(`/admin/users/${deleteId}`);
      toast.success('User account purged successfully.');
      setUsers(users.filter(u => u.id !== deleteId));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to purge user');
    } finally {
      setIsDeleteModalOpen(false);
      setDeleteId(null);
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullPage={true} message="Assembling standard database list of members..." />;
  }

  return (
    <div id="user-management-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 bg-slate-50 min-h-screen">
      {/* Back button */}
      <Link
        id="btn-user-mgmt-back"
        to="/admin"
        className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-slate-800 transition mb-4"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to Administration Hub
      </Link>

      {/* Title Panel */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">User Account Control</h1>
        <p className="text-slate-500 text-sm sm:text-base mt-1">
          Review, promote, demote, or purge registered user logins globally. Safeguards prevent self-lockouts.
        </p>
      </div>

      {/* Main Table Grid Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table id="admin-users-table" className="min-w-full divide-y divide-slate-150">
            <thead className="bg-slate-50 font-mono text-xs text-slate-500 uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-6 py-4 text-left font-semibold">Name</th>
                <th scope="col" className="px-6 py-4 text-left font-semibold">Email Account</th>
                <th scope="col" className="px-6 py-4 text-center font-semibold">Active Privilege</th>
                <th scope="col" className="px-6 py-4 text-left font-semibold">Joined Date</th>
                <th scope="col" className="px-6 py-4 text-right font-semibold">Account Audits</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100 text-sm text-slate-700">
              {users.map((user) => {
                const isSelf = user.id === currentUser?.id;

                return (
                  <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      <div className="flex items-center space-x-2">
                        <span>{user.name}</span>
                        {isSelf && (
                          <span className="inline-flex px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-xxs font-mono font-bold uppercase">
                            You
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-600">{user.email}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                        user.role === 'admin'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-slate-50 text-slate-500 border border-slate-200'
                      }`}>
                        {user.role === 'admin' ? (
                          <>
                            <Shield className="w-3.5 h-3.5 mr-1" />
                            Admin
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5 mr-1" />
                            User
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-500">
                      <div className="flex items-center">
                        <Calendar className="w-3.5 h-3.5 mr-1" />
                        {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {isSelf ? (
                          <span className="text-xs text-slate-400 italic">No Actions</span>
                        ) : (
                          <>
                            <button
                              id={`btn-toggle-role-${user.id}`}
                              onClick={() => handleToggleRole(user)}
                              className="px-3 py-1.5 border border-slate-200 text-xs font-semibold rounded-lg text-slate-700 bg-white hover:bg-slate-50 hover:text-slate-900 transition"
                              title="Toggle admin / user role"
                            >
                              {user.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                            </button>
                            <button
                              id={`btn-delete-user-${user.id}`}
                              onClick={() => handleDeleteClick(user.id)}
                              className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition"
                              title="Delete member profile"
                            >
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Deletion Confirm Dialog */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Purge User Account"
        message="Are you sure you want to permanently delete this user's account? All donor records, history, and requests they have created will also be deleted from the database."
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
        confirmText="Confirm Purge"
      />
    </div>
  );
};

export default UserManagement;
