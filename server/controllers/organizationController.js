import Organization from '../models/Organization.js';
import User from '../models/User.js';
import Certificate from '../models/Certificate.js';
import cloudinary from '../config/cloudinary.js';
import { sendEmail, organizationApprovedTemplate } from '../utils/sendEmail.js';

// @desc    Create organization
// @route   POST /api/organizations
// @access  Private (orgadmin can create, pending approval)
export const createOrganization = async (req, res) => {
  try {
    const { name, email, phone, address, description, brandColor } = req.body;

    // Check if organization already exists
    const orgExists = await Organization.findOne({ name });
    if (orgExists) {
      return res.status(400).json({
        success: false,
        message: 'Organization with this name already exists',
      });
    }

    const organization = await Organization.create({
      name,
      email,
      phone,
      address,
      description,
      brandColor: brandColor || '#4F46E5',
      adminId: req.user.id,
      isApproved: false,
    });

    // Update user with organization ID
    await User.findByIdAndUpdate(req.user.id, { organizationId: organization._id });

    res.status(201).json({
      success: true,
      message: 'Organization created successfully. Waiting for admin approval.',
      data: { organization },
    });
  } catch (error) {
    console.error('Create organization error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create organization',
    });
  }
};

// @desc    Get all organizations
// @route   GET /api/organizations
// @access  Private (superadmin sees all, orgadmin sees own)
export const getAllOrganizations = async (req, res) => {
  try {
    let query = {};

    // If org admin, only show their organization
    if (req.user.role === 'orgadmin') {
      query = { _id: req.user.organizationId };
    }

    const organizations = await Organization.find(query)
      .populate('adminId', 'name email')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: organizations.length,
      data: { organizations },
    });
  } catch (error) {
    console.error('Get organizations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organizations',
    });
  }
};

// @desc    Get organization by ID
// @route   GET /api/organizations/:id
// @access  Private
export const getOrganizationById = async (req, res) => {
  try {
    const organization = await Organization.findById(req.params.id).populate('adminId', 'name email');

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }

    // Check access
    if (req.user.role === 'orgadmin' && organization._id.toString() !== req.user.organizationId?.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this organization',
      });
    }

    res.status(200).json({
      success: true,
      data: { organization },
    });
  } catch (error) {
    console.error('Get organization error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organization',
    });
  }
};

// @desc    Get organization by slug
// @route   GET /api/organizations/slug/:slug
// @access  Public
export const getOrganizationBySlug = async (req, res) => {
  try {
    const organization = await Organization.findOne({ slug: req.params.slug });

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }

    res.status(200).json({
      success: true,
      data: { organization },
    });
  } catch (error) {
    console.error('Get organization by slug error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organization',
    });
  }
};

// @desc    Update organization
// @route   PUT /api/organizations/:id
// @access  Private (orgadmin updates own, superadmin updates any)
export const updateOrganization = async (req, res) => {
  try {
    let organization = await Organization.findById(req.params.id);

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }

    // Check access
    if (req.user.role === 'orgadmin' && organization._id.toString() !== req.user.organizationId?.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this organization',
      });
    }

    const { name, email, phone, address, description, brandColor } = req.body;

    organization = await Organization.findByIdAndUpdate(
      req.params.id,
      { name, email, phone, address, description, brandColor },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Organization updated successfully',
      data: { organization },
    });
  } catch (error) {
    console.error('Update organization error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update organization',
    });
  }
};

// @desc    Upload organization logo
// @route   POST /api/organizations/:id/logo
// @access  Private (orgadmin)
export const uploadLogo = async (req, res) => {
  try {
    const organization = await Organization.findById(req.params.id);

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }

    // Check access
    if (req.user.role === 'orgadmin' && organization._id.toString() !== req.user.organizationId?.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this organization',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file',
      });
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: 'certx/logos',
          resource_type: 'image',
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(req.file.buffer);
    });

    organization.logo = result.secure_url;
    await organization.save();

    res.status(200).json({
      success: true,
      message: 'Logo uploaded successfully',
      data: { logoUrl: result.secure_url },
    });
  } catch (error) {
    console.error('Upload logo error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload logo',
    });
  }
};

// @desc    Delete organization
// @route   DELETE /api/organizations/:id
// @access  Private (superadmin only)
export const deleteOrganization = async (req, res) => {
  try {
    const organization = await Organization.findById(req.params.id);

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }

    await organization.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Organization deleted successfully',
    });
  } catch (error) {
    console.error('Delete organization error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete organization',
    });
  }
};

// @desc    Approve organization
// @route   PATCH /api/organizations/:id/approve
// @access  Private (superadmin only)
export const approveOrganization = async (req, res) => {
  try {
    const organization = await Organization.findById(req.params.id).populate('adminId');

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }

    organization.isApproved = true;
    await organization.save();

    // Send approval email to admin
    await sendEmail({
      email: organization.adminId.email,
      subject: 'Organization Approved - CertX',
      html: organizationApprovedTemplate(organization.adminId.name, organization.name),
    });

    res.status(200).json({
      success: true,
      message: 'Organization approved successfully',
      data: { organization },
    });
  } catch (error) {
    console.error('Approve organization error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve organization',
    });
  }
};

// @desc    Toggle organization status
// @route   PATCH /api/organizations/:id/toggle-status
// @access  Private (superadmin only)
export const toggleOrganizationStatus = async (req, res) => {
  try {
    const organization = await Organization.findById(req.params.id);

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }

    organization.isActive = !organization.isActive;
    await organization.save();

    res.status(200).json({
      success: true,
      message: `Organization ${organization.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { organization },
    });
  } catch (error) {
    console.error('Toggle status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update organization status',
    });
  }
};

// @desc    Get organization statistics
// @route   GET /api/organizations/:id/stats
// @access  Private
export const getOrganizationStats = async (req, res) => {
  try {
    const organization = await Organization.findById(req.params.id);

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }

    // Check access
    if (req.user.role === 'orgadmin' && organization._id.toString() !== req.user.organizationId?.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this organization',
      });
    }

    // Get statistics
    const totalCertificates = await Certificate.countDocuments({ organizationId: req.params.id });
    const activeCertificates = await Certificate.countDocuments({ organizationId: req.params.id, status: 'active' });
    const revokedCertificates = await Certificate.countDocuments({ organizationId: req.params.id, status: 'revoked' });

    const certificates = await Certificate.find({ organizationId: req.params.id });
    const totalVerifications = certificates.reduce((sum, cert) => sum + cert.verificationCount, 0);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalCertificates,
          activeCertificates,
          revokedCertificates,
          totalVerifications,
        },
      },
    });
  } catch (error) {
    console.error('Get organization stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organization statistics',
    });
  }
};
