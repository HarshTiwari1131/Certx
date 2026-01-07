import Certificate from '../models/Certificate.js';
import Organization from '../models/Organization.js';
import Verification from '../models/Verification.js';
import User from '../models/User.js';

// @desc    Get dashboard statistics
// @route   GET /api/analytics/dashboard
// @access  Private
export const getDashboardStats = async (req, res) => {
  try {
    let stats = {};

    if (req.user.role === 'superadmin') {
      // Super admin sees platform-wide stats
      const totalOrganizations = await Organization.countDocuments();
      const approvedOrganizations = await Organization.countDocuments({ isApproved: true });
      const pendingOrganizations = await Organization.countDocuments({ isApproved: false });
      const totalCertificates = await Certificate.countDocuments();
      const activeCertificates = await Certificate.countDocuments({ status: 'active' });
      const revokedCertificates = await Certificate.countDocuments({ status: 'revoked' });
      const totalVerifications = await Verification.countDocuments();
      const totalUsers = await User.countDocuments();

      stats = {
        totalOrganizations,
        approvedOrganizations,
        pendingOrganizations,
        totalCertificates,
        activeCertificates,
        revokedCertificates,
        totalVerifications,
        totalUsers,
      };
    } else if (req.user.role === 'orgadmin') {
      // Org admin sees organization-specific stats
      const totalCertificates = await Certificate.countDocuments({ organizationId: req.user.organizationId });
      const activeCertificates = await Certificate.countDocuments({ 
        organizationId: req.user.organizationId, 
        status: 'active' 
      });
      const revokedCertificates = await Certificate.countDocuments({ 
        organizationId: req.user.organizationId, 
        status: 'revoked' 
      });

      const certificates = await Certificate.find({ organizationId: req.user.organizationId });
      const totalVerifications = certificates.reduce((sum, cert) => sum + cert.verificationCount, 0);

      stats = {
        totalCertificates,
        activeCertificates,
        revokedCertificates,
        totalVerifications,
      };
    }

    res.status(200).json({
      success: true,
      data: { stats },
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
    });
  }
};

// @desc    Get certificate statistics with trends
// @route   GET /api/analytics/certificates
// @access  Private
export const getCertificateStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let query = {};
    
    if (req.user.role === 'orgadmin') {
      query.organizationId = req.user.organizationId;
    }

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Get certificates grouped by month
    const monthlyStats = await Certificate.aggregate([
      { $match: query },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Get certificates by status
    const statusStats = await Certificate.aggregate([
      { $match: req.user.role === 'orgadmin' ? { organizationId: req.user.organizationId } : {} },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        monthlyStats,
        statusStats,
      },
    });
  } catch (error) {
    console.error('Get certificate stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch certificate statistics',
    });
  }
};

// @desc    Get verification trends
// @route   GET /api/analytics/verifications
// @access  Private
export const getVerificationTrends = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'orgadmin') {
      const certificates = await Certificate.find({ organizationId: req.user.organizationId });
      const certificateIds = certificates.map(cert => cert._id);
      query.certificateId = { $in: certificateIds };
    }

    // Get verifications grouped by day
    const dailyVerifications = await Verification.aggregate([
      { $match: query },
      {
        $group: {
          _id: {
            year: { $year: '$verifiedAt' },
            month: { $month: '$verifiedAt' },
            day: { $dayOfMonth: '$verifiedAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
      { $limit: 30 },
    ]);

    // Get verifications by method
    const methodStats = await Verification.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$verificationMethod',
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        dailyVerifications,
        methodStats,
      },
    });
  } catch (error) {
    console.error('Get verification trends error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch verification trends',
    });
  }
};

// @desc    Get top verified certificates
// @route   GET /api/analytics/top-verified
// @access  Private
export const getTopVerifiedCertificates = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'orgadmin') {
      query.organizationId = req.user.organizationId;
    }

    const topCertificates = await Certificate.find(query)
      .populate('organizationId', 'name slug')
      .sort('-verificationCount')
      .limit(10)
      .select('certificateId recipientName courseName verificationCount lastVerifiedAt');

    res.status(200).json({
      success: true,
      data: { topCertificates },
    });
  } catch (error) {
    console.error('Get top verified error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch top verified certificates',
    });
  }
};

// @desc    Get recent activity
// @route   GET /api/analytics/recent-activity
// @access  Private
export const getRecentActivity = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'orgadmin') {
      query.organizationId = req.user.organizationId;
    }

    const recentCertificates = await Certificate.find(query)
      .populate('organizationId', 'name slug')
      .sort('-createdAt')
      .limit(10)
      .select('certificateId recipientName courseName issueDate status');

    const recentVerificationsQuery = req.user.role === 'orgadmin' 
      ? { certificateId: { $in: (await Certificate.find({ organizationId: req.user.organizationId })).map(c => c._id) } }
      : {};

    const recentVerifications = await Verification.find(recentVerificationsQuery)
      .populate('certificateId', 'certificateId recipientName')
      .sort('-verifiedAt')
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        recentCertificates,
        recentVerifications,
      },
    });
  } catch (error) {
    console.error('Get recent activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recent activity',
    });
  }
};
