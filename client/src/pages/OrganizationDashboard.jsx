import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Building, Users, FileText, Award, Plus, Upload, Download, 
  Trash2, Edit, Eye, Search, Filter, Calendar, CheckCircle, XCircle 
} from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const OrganizationDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [certificates, setCertificates] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [stats, setStats] = useState({
    totalIssued: 0,
    totalVerified: 0,
    totalTemplates: 0,
    pendingApproval: 0,
  });
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showIssueCertModal, setShowIssueCertModal] = useState(false);
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [showCreateTemplateModal, setShowCreateTemplateModal] = useState(false);
  const [showViewCertModal, setShowViewCertModal] = useState(false);
  const [selectedCert, setSelectedCert] = useState(null);
  const [showEditTemplateModal, setShowEditTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [editTemplateForm, setEditTemplateForm] = useState({
    name: '',
    description: '',
    courseName: '',
    defaultValidity: '',
    layout: 'modern'
  });
  
  // Form states
  const [certForm, setCertForm] = useState({
    recipientName: '',
    recipientEmail: '',
    courseName: '',
    issueDate: new Date().toISOString().split('T')[0],
    expiryDate: '',
  });
  
  const [bulkFile, setBulkFile] = useState(null);
  
  const [templateForm, setTemplateForm] = useState({
    name: '',
    description: '',
    courseName: '',
    defaultValidity: '',
    layout: 'modern', // modern, classic, elegant
  });

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const fetchDashboardData = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      // Fetch certificates issued by organization
      const certsRes = await axios.get(`${API_URL}/api/certificates/organization`, config);
      setCertificates(certsRes.data.data || []);

      // Fetch templates
      const templatesRes = await axios.get(`${API_URL}/api/templates`, config);
      setTemplates(templatesRes.data.data || []);

      // Calculate stats
      setStats({
        totalIssued: certsRes.data.data?.length || 0,
        totalVerified: certsRes.data.data?.filter(c => c.verificationCount > 0).length || 0,
        totalTemplates: templatesRes.data.data?.length || 0,
        pendingApproval: 0,
      });

      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      const errorMsg = error.response?.data?.message || 'Failed to load dashboard data';
      
      // Don't show error toast if it's just no organization (user might not be approved yet)
      if (error.response?.status !== 400) {
        toast.error(errorMsg);
      }
      
      // Set empty data even on error
      setCertificates([]);
      setTemplates([]);
      setStats({
        totalIssued: 0,
        totalVerified: 0,
        totalTemplates: 0,
        pendingApproval: 0,
      });
      
      setLoading(false);
    }
  }, [API_URL]);

  useEffect(() => {
    fetchDashboardData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle single certificate issuance
  const handleIssueCertificate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const payload = {
        ...certForm,
        templateId: selectedTemplate?._id || null
      };
      await axios.post(`${API_URL}/api/certificates/issue`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Certificate issued successfully!');
      setShowIssueCertModal(false);
      setSelectedTemplate(null);
      setCertForm({
        recipientName: '',
        recipientEmail: '',
        courseName: '',
        issueDate: new Date().toISOString().split('T')[0],
        expiryDate: '',
      });
      
      // Force refresh after a short delay to ensure DB is updated
      setTimeout(() => {
        fetchDashboardData();
      }, 500);
    } catch (error) {
      console.error('Issue certificate error:', error);
      toast.error(error.response?.data?.message || 'Failed to issue certificate');
    }
  };

  // Handle bulk upload
  const handleBulkUpload = async (e) => {
    e.preventDefault();
    if (!bulkFile) {
      toast.error('Please select a CSV file');
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('csvFile', bulkFile);
      if (selectedTemplate) {
        formData.append('templateId', selectedTemplate._id);
      }
      
      await axios.post(`${API_URL}/api/certificates/issue-bulk`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      toast.success('Bulk certificates issued successfully!');
      setShowBulkUploadModal(false);
      setSelectedTemplate(null);
      setBulkFile(null);
      
      // Switch to certificates tab and force refresh after delay
      setActiveTab('certificates');
      setTimeout(() => {
        fetchDashboardData();
      }, 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload bulk certificates');
    }
  };

  // Handle create template
  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/api/templates`, {
        templateName: templateForm.name,
        description: templateForm.description,
        courseName: templateForm.courseName,
        defaultValidity: templateForm.defaultValidity ? parseInt(templateForm.defaultValidity) : null,
        layout: templateForm.layout,
        category: 'general',
        fields: [
          { name: 'courseName', label: 'Course Name', type: 'text', defaultValue: templateForm.courseName },
          { name: 'defaultValidity', label: 'Default Validity', type: 'number', defaultValue: templateForm.defaultValidity }
        ]
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Template created successfully!');
      setShowCreateTemplateModal(false);
      setTemplateForm({
        name: '',
        description: '',
        courseName: '',
        defaultValidity: '',
        layout: 'modern',
      });
      
      // Force refresh after a short delay
      setTimeout(() => {
        fetchDashboardData();
      }, 500);
    } catch (error) {
      console.error('Create template error:', error);
      toast.error(error.response?.data?.message || 'Failed to create template');
    }
  };

  // Handle edit template
  const handleEditTemplate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/api/templates/${selectedTemplate._id}`, {
        templateName: editTemplateForm.name,
        description: editTemplateForm.description,
        courseName: editTemplateForm.courseName,
        defaultValidity: editTemplateForm.defaultValidity ? parseInt(editTemplateForm.defaultValidity) : null,
        layout: editTemplateForm.layout,
        category: 'general',
        fields: [
          { name: 'courseName', label: 'Course Name', type: 'text', defaultValue: editTemplateForm.courseName },
          { name: 'defaultValidity', label: 'Default Validity', type: 'number', defaultValue: editTemplateForm.defaultValidity }
        ]
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Template updated successfully!');
      setShowEditTemplateModal(false);
      setSelectedTemplate(null);
      setEditTemplateForm({ name: '', description: '', courseName: '', defaultValidity: '', layout: 'modern' });
      setTimeout(() => fetchDashboardData(), 500);
    } catch (error) {
      console.error('Edit template error:', error);
      toast.error(error.response?.data?.message || 'Failed to update template');
    }
  };

  // Handle use template - open issue modal with template pre-filled
  const handleUseTemplate = (template) => {
    setSelectedTemplate(template);
    
    // Calculate expiry date based on defaultValidity
    let expiryDate = '';
    if (template.defaultValidity) {
      const today = new Date();
      const expiry = new Date(today.setDate(today.getDate() + parseInt(template.defaultValidity)));
      expiryDate = expiry.toISOString().split('T')[0];
    }
    
    setCertForm({
      ...certForm,
      courseName: template.courseName || '',
      expiryDate: expiryDate,
    });
    setShowIssueCertModal(true);
  };

  // Handle edit template click
  const handleEditTemplateClick = (template) => {
    setSelectedTemplate(template);
    setEditTemplateForm({
      name: template.templateName || template.name,
      description: template.description,
      courseName: template.courseName || '',
      defaultValidity: template.defaultValidity || '',
      layout: template.layout || 'modern'
    });
    setShowEditTemplateModal(true);
  };

  // Handle delete certificate
  const handleDeleteCertificate = async (id) => {
    if (!window.confirm('Are you sure you want to delete this certificate?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/certificates/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Certificate deleted successfully');
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete certificate');
    }
  };

  // Handle delete template
  const handleDeleteTemplate = async (id) => {
    if (!window.confirm('Are you sure you want to delete this template?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/templates/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Template deleted successfully');
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete template');
    }
  };

  // eslint-disable-next-line react/prop-types
  const StatCard = ({ icon: Icon, title, value, color }) => {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium">{title}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          </div>
          <div className={`p-3 rounded-full ${color}`}>
            <Icon className="h-8 w-8 text-white" />
          </div>
        </div>
      </div>
    );
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={Award} 
          title="Total Issued" 
          value={stats.totalIssued} 
          color="bg-primary-500" 
        />
        <StatCard 
          icon={CheckCircle} 
          title="Verified" 
          value={stats.totalVerified} 
          color="bg-green-500" 
        />
        <StatCard 
          icon={FileText} 
          title="Templates" 
          value={stats.totalTemplates} 
          color="bg-purple-500" 
        />
        <StatCard 
          icon={Users} 
          title="Recipients" 
          value={certificates.filter((c, i, arr) => 
            arr.findIndex(cert => cert.recipientEmail === c.recipientEmail) === i
          ).length} 
          color="bg-blue-500" 
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => setShowIssueCertModal(true)}
            className="flex items-center justify-center gap-2 p-4 bg-primary-50 hover:bg-primary-100 text-primary-700 rounded-lg transition-colors"
          >
            <Award className="h-5 w-5" />
            Issue Certificate
          </button>
          <button
            onClick={() => setShowCreateTemplateModal(true)}
            className="flex items-center justify-center gap-2 p-4 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg transition-colors"
          >
            <Plus className="h-5 w-5" />
            Create Template
          </button>
          <button
            onClick={() => setActiveTab('certificates')}
            className="flex items-center justify-center gap-2 p-4 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg transition-colors"
          >
            <Eye className="h-5 w-5" />
            View All Certificates
          </button>
        </div>
      </div>

      {/* Recent Certificates */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recently Issued</h2>
        {certificates.length === 0 ? (
          <div className="text-center py-12">
            <Award className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No certificates issued yet</p>
            <button
              onClick={() => setShowIssueCertModal(true)}
              className="mt-4 btn-primary inline-flex items-center gap-2"
            >
              <Plus className="h-5 w-5" />
              Issue First Certificate
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {certificates.slice(0, 5).map((cert) => (
              <div key={cert._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-4">
                  <Award className="h-10 w-10 text-primary-600" />
                  <div>
                    <p className="font-semibold text-gray-900">{cert.courseName}</p>
                    <p className="text-sm text-gray-500">
                      Issued to: {cert.recipientName || cert.recipientEmail}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{cert.certificateId}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(cert.issueDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderCertificates = () => (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Issued Certificates</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowBulkUploadModal(true)}
            className="btn-secondary flex items-center gap-2"
          >
            <Upload className="h-5 w-5" />
            Bulk Upload
          </button>
          <button
            onClick={() => setShowIssueCertModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Issue Certificate
          </button>
        </div>
      </div>

      {certificates.length === 0 ? (
        <div className="text-center py-12">
          <Award className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">No certificates issued yet</p>
          <button
            onClick={() => setShowIssueCertModal(true)}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Issue First Certificate
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Certificate ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Recipient</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Issue Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {certificates.map((cert) => (
                <tr key={cert._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{cert.certificateId}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{cert.courseName}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{cert.recipientName || cert.recipientEmail}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(cert.issueDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      cert.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {cert.status === 'active' ? 'Active' : 'Revoked'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          setSelectedCert(cert);
                          setShowViewCertModal(true);
                        }}
                        className="text-primary-600 hover:text-primary-800"
                      >
                        <Eye className="h-5 w-5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteCertificate(cert._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderTemplates = () => (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Certificate Templates</h2>
        <button
          onClick={() => setShowCreateTemplateModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="h-5 w-5" />
          Create Template
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <div key={template._id} className="border-2 border-gray-200 rounded-lg overflow-hidden hover:border-primary-500 transition-colors">
            {/* Certificate Preview */}
            <div className="aspect-video bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
              <svg viewBox="0 0 400 280" className="w-full h-full">
                {/* Certificate Border */}
                <rect x="10" y="10" width="380" height="260" fill="white" stroke="#1e40af" strokeWidth="3"/>
                <rect x="20" y="20" width="360" height="240" fill="none" stroke="#3b82f6" strokeWidth="1"/>
                
                {/* Decorative Elements */}
                <circle cx="200" cy="60" r="25" fill="#dbeafe" opacity="0.5"/>
                <text x="200" y="70" textAnchor="middle" fontSize="24">🎓</text>
                
                {/* Certificate Title */}
                <text x="200" y="100" textAnchor="middle" fill="#1e40af" fontSize="20" fontWeight="bold">CERTIFICATE</text>
                <text x="200" y="120" textAnchor="middle" fill="#6b7280" fontSize="12">OF COMPLETION</text>
                
                {/* Recipient Name Placeholder */}
                <text x="200" y="155" textAnchor="middle" fill="#111827" fontSize="16" fontWeight="bold">[Recipient Name]</text>
                
                {/* Course Name */}
                <text x="200" y="180" textAnchor="middle" fill="#4b5563" fontSize="12">{template.courseName}</text>
                
                {/* Template Name */}
                <text x="200" y="210" textAnchor="middle" fill="#9ca3af" fontSize="10">{template.templateName || template.name}</text>
                
                {/* Bottom Text */}
                <text x="200" y="235" textAnchor="middle" fill="#9ca3af" fontSize="8">Template Preview</text>
              </svg>
            </div>

            {/* Template Info */}
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 mb-2">{template.templateName || template.name}</h3>
              <p className="text-sm text-gray-500 mb-4 line-clamp-2">{template.description}</p>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleUseTemplate(template)}
                  className="flex-1 text-sm py-2 px-3 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100"
                >
                  Use Template
                </button>
                <button 
                  onClick={() => handleEditTemplateClick(template)}
                  className="p-2 text-gray-600 hover:text-primary-600"
                >
                  <Edit className="h-5 w-5" />
                </button>
                <button 
                  onClick={() => handleDeleteTemplate(template._id)}
                  className="p-2 text-gray-600 hover:text-red-600"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
        
        {templates.length === 0 && (
          <div className="col-span-full text-center py-12">
            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No templates created yet</p>
            <button
              onClick={() => setShowCreateTemplateModal(true)}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus className="h-5 w-5" />
              Create First Template
            </button>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 rounded-full">
              <Building className="h-8 w-8 text-primary-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Organization Dashboard</h1>
              <p className="text-gray-500">Welcome back, {user?.name}</p>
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
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('certificates')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                activeTab === 'certificates'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Certificates
            </button>
            <button
              onClick={() => setActiveTab('templates')}
              className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                activeTab === 'templates'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Templates
            </button>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'certificates' && renderCertificates()}
        {activeTab === 'templates' && renderTemplates()}
      </div>

      {/* Issue Certificate Modal */}
      {showIssueCertModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">
                {selectedTemplate ? `Issue Certificate - ${selectedTemplate.templateName || selectedTemplate.name}` : 'Issue Certificate'}
              </h3>
              <button onClick={() => {
                setShowIssueCertModal(false);
                setSelectedTemplate(null);
              }} className="text-gray-500 hover:text-gray-700 text-2xl">
                ×
              </button>
            </div>

            {selectedTemplate && (
              <div className="mb-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowIssueCertModal(false)}
                    className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                  >
                    Issue Single Certificate
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowIssueCertModal(false);
                      setShowBulkUploadModal(true);
                    }}
                    className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                  >
                    Bulk Issue
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2 text-center">Choose how you want to issue certificates using this template</p>
              </div>
            )}

            <form onSubmit={handleIssueCertificate}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Select Template (Optional)</label>
                  <select
                    value={selectedTemplate?._id || ''}
                    onChange={(e) => {
                      const template = templates.find(t => t._id === e.target.value);
                      if (template) {
                        setSelectedTemplate(template);
                        setCertForm({
                          ...certForm,
                          courseName: template.courseName || '',
                          expiryDate: template.defaultValidity 
                            ? new Date(new Date().setDate(new Date().getDate() + parseInt(template.defaultValidity))).toISOString().split('T')[0]
                            : ''
                        });
                      } else {
                        setSelectedTemplate(null);
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">No Template (Manual Entry)</option>
                    {templates.map(template => (
                      <option key={template._id} value={template._id}>
                        {template.templateName || template.name} - {template.courseName}
                      </option>
                    ))}
                  </select>
                </div>
                
                {selectedTemplate && (
                  <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Using Template:</strong> {selectedTemplate.templateName || selectedTemplate.name}
                    </p>
                    <p className="text-xs text-blue-600 mt-1">Course: {selectedTemplate.courseName}</p>
                    {selectedTemplate.defaultValidity && (
                      <p className="text-xs text-blue-600">Auto-expiry: {selectedTemplate.defaultValidity} days from issue date</p>
                    )}
                    {selectedTemplate.layout && (
                      <p className="text-xs text-blue-600">Layout: {selectedTemplate.layout.charAt(0).toUpperCase() + selectedTemplate.layout.slice(1)}</p>
                    )}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Recipient Name</label>
                  <input
                    type="text"
                    required
                    value={certForm.recipientName}
                    onChange={(e) => setCertForm({...certForm, recipientName: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={certForm.recipientEmail}
                    onChange={(e) => setCertForm({...certForm, recipientEmail: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Course Name</label>
                  <input
                    type="text"
                    required
                    value={certForm.courseName}
                    onChange={(e) => setCertForm({...certForm, courseName: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Issue Date</label>
                  <input
                    type="date"
                    required
                    value={certForm.issueDate}
                    onChange={(e) => setCertForm({...certForm, issueDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date (Optional)</label>
                  <input
                    type="date"
                    value={certForm.expiryDate}
                    onChange={(e) => setCertForm({...certForm, expiryDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowIssueCertModal(false);
                    setSelectedTemplate(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  Issue Certificate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {showBulkUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Bulk Upload Certificates</h3>
              <button onClick={() => {
                setShowBulkUploadModal(false);
                setSelectedTemplate(null);
              }} className="text-gray-500 hover:text-gray-700 text-2xl">
                ×
              </button>
            </div>
            
            {selectedTemplate && (
              <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg mb-4">
                <p className="text-sm text-blue-800">
                  <strong>Using Template:</strong> {selectedTemplate.templateName || selectedTemplate.name}
                </p>
                <p className="text-xs text-blue-600 mt-1">Course: {selectedTemplate.courseName}</p>
                {selectedTemplate.defaultValidity && (
                  <p className="text-xs text-blue-600">Validity: {selectedTemplate.defaultValidity} days</p>
                )}
                <p className="text-xs text-blue-600">Layout: {(selectedTemplate.layout || 'modern').charAt(0).toUpperCase() + (selectedTemplate.layout || 'modern').slice(1)}</p>
              </div>
            )}
            
            <form onSubmit={handleBulkUpload}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Upload CSV File</label>
                  <input
                    type="file"
                    accept=".csv"
                    required
                    onChange={(e) => setBulkFile(e.target.files[0])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {selectedTemplate 
                      ? 'CSV should only have: recipientName, recipientEmail (courseName and dates will be auto-filled from template)'
                      : 'CSV should have columns: recipientName, recipientEmail, courseName, issueDate'
                    }
                  </p>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowBulkUploadModal(false);
                    setSelectedTemplate(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Template Modal */}
      {showEditTemplateModal && selectedTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Edit Template</h3>
              <button onClick={() => setShowEditTemplateModal(false)} className="text-gray-500 hover:text-gray-700">
                ×
              </button>
            </div>
            <form onSubmit={handleEditTemplate}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Template Name</label>
                  <input
                    type="text"
                    required
                    value={editTemplateForm.name}
                    onChange={(e) => setEditTemplateForm({...editTemplateForm, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    required
                    value={editTemplateForm.description}
                    onChange={(e) => setEditTemplateForm({...editTemplateForm, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    rows="3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Default Course Name</label>
                  <input
                    type="text"
                    required
                    value={editTemplateForm.courseName}
                    onChange={(e) => setEditTemplateForm({...editTemplateForm, courseName: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Default Validity (days)</label>
                  <input
                    type="number"
                    value={editTemplateForm.defaultValidity}
                    onChange={(e) => setEditTemplateForm({...editTemplateForm, defaultValidity: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="e.g., 365 for 1 year"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Certificate Layout</label>
                  <select
                    value={editTemplateForm.layout}
                    onChange={(e) => setEditTemplateForm({...editTemplateForm, layout: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="modern">Modern (Blue & Clean)</option>
                    <option value="classic">Classic (Gold & Elegant)</option>
                    <option value="elegant">Elegant (Purple & Minimal)</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowEditTemplateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  Update Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Template Modal */}
      {showCreateTemplateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Create Template</h3>
              <button onClick={() => setShowCreateTemplateModal(false)} className="text-gray-500 hover:text-gray-700">
                ×
              </button>
            </div>
            <form onSubmit={handleCreateTemplate}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Template Name</label>
                  <input
                    type="text"
                    required
                    value={templateForm.name}
                    onChange={(e) => setTemplateForm({...templateForm, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    required
                    value={templateForm.description}
                    onChange={(e) => setTemplateForm({...templateForm, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    rows="3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Default Course Name</label>
                  <input
                    type="text"
                    required
                    value={templateForm.courseName}
                    onChange={(e) => setTemplateForm({...templateForm, courseName: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Default Validity (days)</label>
                  <input
                    type="number"
                    value={templateForm.defaultValidity}
                    onChange={(e) => setTemplateForm({...templateForm, defaultValidity: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="e.g., 365 for 1 year"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Certificate Layout</label>
                  <select
                    value={templateForm.layout}
                    onChange={(e) => setTemplateForm({...templateForm, layout: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="modern">Modern (Blue & Clean)</option>
                    <option value="classic">Classic (Gold & Elegant)</option>
                    <option value="elegant">Elegant (Purple & Minimal)</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateTemplateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  Create Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Certificate Modal */}
      {showViewCertModal && selectedCert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Certificate Details</h3>
              <button onClick={() => setShowViewCertModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl">
                ×
              </button>
            </div>
            
            {/* Certificate Image */}
            <div className="mb-6">
              <img 
                src={selectedCert.certificateImage} 
                alt="Certificate" 
                className="w-full rounded-lg shadow-lg border-2 border-gray-200"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="600"%3E%3Crect width="800" height="600" fill="%23f3f4f6"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="24" fill="%236b7280"%3ECertificate Image Not Available%3C/text%3E%3C/svg%3E';
                }}
              />
            </div>

            {/* Certificate Details */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-500">Certificate ID</p>
                <p className="font-semibold">{selectedCert.certificateId}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${
                  selectedCert.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {selectedCert.status === 'active' ? 'Active' : 'Revoked'}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Recipient Name</p>
                <p className="font-semibold">{selectedCert.recipientName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-semibold">{selectedCert.recipientEmail}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Course Name</p>
                <p className="font-semibold">{selectedCert.courseName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Issue Date</p>
                <p className="font-semibold">{new Date(selectedCert.issueDate).toLocaleDateString()}</p>
              </div>
              {selectedCert.expiryDate && (
                <div>
                  <p className="text-sm text-gray-500">Expiry Date</p>
                  <p className="font-semibold">{new Date(selectedCert.expiryDate).toLocaleDateString()}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-500">Verified</p>
                <p className="font-semibold">{selectedCert.verificationCount || 0} times</p>
              </div>
            </div>

            {/* QR Code */}
            {selectedCert.qrCodeImage && (
              <div className="mb-6">
                <p className="text-sm text-gray-500 mb-2">QR Code for Verification</p>
                <img 
                  src={selectedCert.qrCodeImage} 
                  alt="QR Code" 
                  className="w-32 h-32 border-2 border-gray-200 rounded"
                />
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <a
                href={selectedCert.certificateImage}
                download={`${selectedCert.certificateId}.png`}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-center"
              >
                <Download className="inline h-5 w-5 mr-2" />
                Download Certificate
              </a>
              <button
                onClick={() => setShowViewCertModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationDashboard;
