import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { 
  Users, Building2, Award, CheckCircle, XCircle, 
  Shield, Mail, Calendar, TrendingUp, Activity,
  Edit, Trash2, UserCog, Eye
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [pendingOrgs, setPendingOrgs] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrgs: 0,
    totalCerts: 0,
    activeOrgs: 0,
    pendingOrgs: 0
  });
  const [loading, setLoading] = useState(true);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newRole, setNewRole] = useState('');

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token || !user) {
      toast.error('Please login as super admin to access this page');
      navigate('/login');
      return;
    }

    try {
      const userData = JSON.parse(user);
      if (userData.role !== 'superadmin') {
        toast.error('Access denied. Super admin only.');
        navigate('/dashboard');
        return;
      }
    } catch (error) {
      toast.error('Invalid session. Please login again.');
      navigate('/login');
      return;
    }

    fetchAllData();
  }, [navigate]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      console.log('Fetching admin data...');
      console.log('API URL:', API_URL);
      console.log('Token exists:', !!token);

      const [usersRes, orgsRes, pendingRes, analyticsRes] = await Promise.all([
        axios.get(`${API_URL}/api/admin/users`, { headers }),
        axios.get(`${API_URL}/api/organizations`, { headers }),
        axios.get(`${API_URL}/api/admin/pending-orgs`, { headers }),
        axios.get(`${API_URL}/api/analytics`, { headers })
      ]);

      console.log('Users:', usersRes.data);
      console.log('Organizations:', orgsRes.data);
      console.log('Pending Orgs:', pendingRes.data);
      console.log('Analytics:', analyticsRes.data);

      setUsers(usersRes.data.data.users);
      setOrganizations(orgsRes.data.data.organizations);
      setPendingOrgs(pendingRes.data.data.organizations);
      
      setStats({
        totalUsers: usersRes.data.count,
        totalOrgs: orgsRes.data.data.organizations.length,
        totalCerts: analyticsRes.data.data.stats?.totalCertificates || 0,
        activeOrgs: orgsRes.data.data.organizations.filter(o => o.isActive).length,
        pendingOrgs: pendingRes.data.count
      });
    } catch (error) {
      console.error('Error fetching admin data:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      toast.error(error.response?.data?.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveOrg = async (orgId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`${API_URL}/api/organizations/${orgId}/approve`, 
        { isApproved: true },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      toast.success('Organization approved successfully!');
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve organization');
    }
  };

  const handleRejectOrg = async (orgId) => {
    if (!window.confirm('Are you sure you want to reject this organization?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/organizations/${orgId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Organization rejected and deleted');
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject organization');
    }
  };

  const handleToggleOrgStatus = async (orgId, currentStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`${API_URL}/api/organizations/${orgId}/toggle-status`,
        { isActive: !currentStatus },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      toast.success(`Organization ${!currentStatus ? 'activated' : 'deactivated'} successfully!`);
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to toggle organization status');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/admin/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User deleted successfully');
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleChangeRole = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`${API_URL}/api/admin/user/${selectedUser._id}/role`,
        { role: newRole },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      toast.success('User role updated successfully!');
      setShowEditUserModal(false);
      setSelectedUser(null);
      setNewRole('');
      fetchAllData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update user role');
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Users</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">{stats.totalUsers}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Organizations</p>
              <p className="text-3xl font-bold text-purple-600 mt-1">{stats.totalOrgs}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <Building2 className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Certificates</p>
              <p className="text-3xl font-bold text-green-600 mt-1">{stats.totalCerts}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Award className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Orgs</p>
              <p className="text-3xl font-bold text-teal-600 mt-1">{stats.activeOrgs}</p>
            </div>
            <div className="bg-teal-100 p-3 rounded-lg">
              <Activity className="w-8 h-8 text-teal-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-3xl font-bold text-orange-600 mt-1">{stats.pendingOrgs}</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <TrendingUp className="w-8 h-8 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Pending Approvals */}
      {pendingOrgs.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Pending Organization Approvals</h2>
          <div className="space-y-4">
            {pendingOrgs.map(org => (
              <div key={org._id} className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-200">
                <div>
                  <h3 className="font-semibold text-gray-900">{org.name}</h3>
                  <p className="text-sm text-gray-600">Admin: {org.adminId?.name} ({org.adminId?.email})</p>
                  <p className="text-xs text-gray-500 mt-1">Requested: {new Date(org.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApproveOrg(org._id)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve
                  </button>
                  <button
                    onClick={() => handleRejectOrg(org._id)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderUsers = () => (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">All Users</h2>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Organization</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Verified</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map(user => (
              <tr key={user._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    user.role === 'superadmin' ? 'bg-red-100 text-red-800' :
                    user.role === 'orgadmin' ? 'bg-purple-100 text-purple-800' :
                    user.role === 'user' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {user.organizationId?.name || '-'}
                </td>
                <td className="px-6 py-4">
                  {user.isVerified ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-gray-400" />
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedUser(user);
                        setNewRole(user.role);
                        setShowEditUserModal(true);
                      }}
                      className="text-blue-600 hover:text-blue-800"
                      title="Change Role"
                    >
                      <UserCog className="w-5 h-5" />
                    </button>
                    {user.role !== 'superadmin' && (
                      <button
                        onClick={() => handleDeleteUser(user._id)}
                        className="text-red-600 hover:text-red-800"
                        title="Delete User"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderOrganizations = () => (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">All Organizations</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {organizations.map(org => (
          <div key={org._id} className="border-2 border-gray-200 rounded-lg p-6 hover:border-blue-500 transition-colors">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{org.name}</h3>
                <p className="text-sm text-gray-600">{org.slug}</p>
              </div>
              <div className="flex gap-2">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  org.isApproved ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                }`}>
                  {org.isApproved ? 'Approved' : 'Pending'}
                </span>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  org.isActive ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {org.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <p className="text-sm text-gray-600">
                <Mail className="inline w-4 h-4 mr-2" />
                {org.email}
              </p>
              <p className="text-sm text-gray-600">
                <Calendar className="inline w-4 h-4 mr-2" />
                Created: {new Date(org.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div className="flex gap-2">
              {!org.isApproved && (
                <button
                  onClick={() => handleApproveOrg(org._id)}
                  className="flex-1 px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                >
                  Approve
                </button>
              )}
              <button
                onClick={() => handleToggleOrgStatus(org._id, org.isActive)}
                className={`flex-1 px-3 py-2 text-sm rounded-lg ${
                  org.isActive 
                    ? 'bg-gray-600 text-white hover:bg-gray-700' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {org.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="bg-red-100 p-3 rounded-lg">
              <Shield className="w-8 h-8 text-red-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Super Admin Dashboard</h1>
              <p className="text-gray-500">Manage platform users, organizations, and settings</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-md mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                activeTab === 'overview'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                activeTab === 'users'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Users
            </button>
            <button
              onClick={() => setActiveTab('organizations')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                activeTab === 'organizations'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Organizations
            </button>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'users' && renderUsers()}
        {activeTab === 'organizations' && renderOrganizations()}
      </div>

      {/* Edit User Role Modal */}
      {showEditUserModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Change User Role</h3>
              <button onClick={() => setShowEditUserModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl">
                ×
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">User: <strong>{selectedUser.name}</strong></p>
                <p className="text-sm text-gray-600">Email: <strong>{selectedUser.email}</strong></p>
                <p className="text-sm text-gray-600">Current Role: <strong>{selectedUser.role}</strong></p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="user">User</option>
                  <option value="public">Public</option>
                  <option value="orgadmin">Organization Admin</option>
                  <option value="superadmin">Super Admin</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowEditUserModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleChangeRole}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Update Role
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
