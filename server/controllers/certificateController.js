import Certificate from '../models/Certificate.js';
import Organization from '../models/Organization.js';
import Template from '../models/Template.js';
import Verification from '../models/Verification.js';
import { generateCertificate, generateCertificateId } from '../utils/generateCertificate.js';
import { generateQRCode, generateQRData } from '../utils/generateQR.js';
import { sendEmail, certificateIssuedTemplate } from '../utils/sendEmail.js';
import csv from 'csv-parser';
import { Readable } from 'stream';

// @desc    Issue single certificate
// @route   POST /api/certificates/issue
// @access  Private
export const issueCertificate = async (req, res) => {
  try {
    const { recipientName, recipientEmail, courseName, issueDate, expiryDate, metadata, templateId } = req.body;

    let organization = null;
    let organizationId = null;
    let template = null;
    let layout = 'modern';
    
    // If templateId is provided, fetch the template
    if (templateId) {
      template = await Template.findById(templateId);
      if (template) {
        layout = template.layout || 'modern';
      }
    }
    
    // If user has organization, get it (for orgadmin)
    if (req.user.organizationId) {
      organization = await Organization.findById(req.user.organizationId);
      
      if (!organization) {
        return res.status(404).json({
          success: false,
          message: 'Organization not found',
        });
      }

      if (!organization.isApproved) {
        return res.status(403).json({
          success: false,
          message: 'Organization not approved yet',
        });
      }
      
      organizationId = organization._id;
    }

    // Generate unique certificate ID
    const slug = organization ? organization.slug : `USER-${req.user._id.toString().slice(-6)}`;
    const certificateId = await generateCertificateId(slug);

    // Generate QR code
    const qrData = generateQRData(certificateId);
    const qrCodeUrl = await generateQRCode(qrData);

    // Generate certificate image
    const certificateImageUrl = await generateCertificate({
      recipientName,
      courseName,
      organizationName: organization ? organization.name : 'CertX',
      organizationLogo: organization ? organization.logo : null,
      issueDate: issueDate || new Date(),
      certificateId,
      qrCodeUrl,
      brandColor: organization ? organization.brandColor : '#3B82F6',
      layout: layout,
    });

    // Create certificate
    const certificate = await Certificate.create({
      certificateId,
      organizationId: organizationId,
      recipientName,
      recipientEmail,
      courseName,
      issueDate: issueDate || new Date(),
      expiryDate,
      certificateImage: certificateImageUrl,
      qrCodeImage: qrCodeUrl,
      metadata: metadata || {},
      status: 'active',
    });

    // Send email to recipient
    const verificationUrl = `${process.env.CLIENT_URL}/verify?id=${certificateId}`;
    await sendEmail({
      email: recipientEmail,
      subject: `Your Certificate from ${organization ? organization.name : 'CertX'}`,
      html: certificateIssuedTemplate(recipientName, courseName, certificateId, verificationUrl, organization ? organization.name : 'CertX'),
    }).catch(err => console.error('Email error:', err));

    res.status(201).json({
      success: true,
      message: 'Certificate issued successfully and email sent to recipient',
      data: { certificate },
    });
  } catch (error) {
    console.error('Issue certificate error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to issue certificate',
    });
  }
};

// @desc    Issue bulk certificates
// @route   POST /api/certificates/issue-bulk
// @access  Private (orgadmin only)
export const issueBulkCertificates = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a CSV file',
      });
    }

    // Get organization
    const organization = await Organization.findById(req.user.organizationId);

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found',
      });
    }

    if (!organization.isApproved) {
      return res.status(403).json({
        success: false,
        message: 'Organization not approved yet',
      });
    }

    // Get template if templateId is provided
    let template = null;
    let layout = 'modern';
    let defaultCourseName = null;
    let defaultValidity = null;
    
    if (req.body.templateId) {
      template = await Template.findById(req.body.templateId);
      if (template) {
        layout = template.layout || 'modern';
        defaultCourseName = template.courseName;
        defaultValidity = template.defaultValidity;
      }
    }

    // Parse CSV
    const results = [];
    const errors = [];

    const stream = Readable.from(req.file.buffer);
    
    await new Promise((resolve, reject) => {
      stream
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', resolve)
        .on('error', reject);
    });

    // Process each row
    const certificates = [];
    const successCount = { count: 0 };
    const failedRecords = [];

    for (let i = 0; i < results.length; i++) {
      let row = results[i];
      
      try {
        // Clean up row keys (remove quotes and trim)
        const cleanRow = {};
        Object.keys(row).forEach(key => {
          const cleanKey = key.replace(/^['"]|['"]$/g, '').trim();
          cleanRow[cleanKey] = row[key];
        });
        row = cleanRow;
        
        console.log(`Processing row ${i + 1}:`, row);
        
        // Get recipient info from CSV
        const recipientName = row.recipientName || row.name;
        const recipientEmail = row.recipientEmail || row.email;
        
        // Use template data if available, otherwise use CSV data
        const courseName = defaultCourseName || row.courseName;
        const issueDate = row.issueDate ? new Date(row.issueDate) : new Date();
        
        // Calculate expiry date based on template's defaultValidity
        let expiryDate = row.expiryDate ? new Date(row.expiryDate) : null;
        if (!expiryDate && defaultValidity) {
          expiryDate = new Date(issueDate);
          expiryDate.setDate(expiryDate.getDate() + parseInt(defaultValidity));
        }

        console.log(`Parsed data: name=${recipientName}, email=${recipientEmail}, course=${courseName}`);

        // Check required fields
        if (!recipientName || !recipientEmail) {
          console.log(`Row ${i + 1} failed: Missing recipientName or recipientEmail`);
          failedRecords.push({
            row: i + 1,
            data: row,
            error: 'Missing recipientName or recipientEmail',
          });
          continue;
        }
        
        if (!courseName) {
          console.log(`Row ${i + 1} failed: Missing courseName`);
          failedRecords.push({
            row: i + 1,
            data: row,
            error: 'Missing courseName (provide in CSV or use a template)',
          });
          continue;
        }

        console.log(`Generating certificate for ${recipientName}...`);

        // Generate certificate ID
        const certificateId = await generateCertificateId(organization.slug);

        // Generate QR code
        const qrData = generateQRData(certificateId);
        const qrCodeUrl = await generateQRCode(qrData);

        // Generate certificate image with template layout
        const certificateImageUrl = await generateCertificate({
          recipientName,
          courseName,
          organizationName: organization.name,
          organizationLogo: organization.logo,
          issueDate,
          certificateId,
          qrCodeUrl,
          brandColor: organization.brandColor,
          layout: layout,
        });

        // Create certificate
        const certificate = await Certificate.create({
          certificateId,
          organizationId: organization._id,
          recipientName,
          recipientEmail,
          courseName,
          issueDate,
          expiryDate,
          certificateImage: certificateImageUrl,
          qrCodeImage: qrCodeUrl,
          status: 'active',
        });

        certificates.push(certificate);

        // Send email to recipient
        const verificationUrl = `${process.env.CLIENT_URL}/verify?id=${certificateId}`;
        await sendEmail({
          email: recipientEmail,
          subject: `Your Certificate from ${organization.name}`,
          html: certificateIssuedTemplate(recipientName, courseName, certificateId, verificationUrl, organization.name),
        }).catch(err => {
          console.error(`Email failed for ${recipientEmail}:`, err.message);
        });

        successCount.count++;
        console.log(`Certificate created successfully for ${recipientName}: ${certificateId}`);
      } catch (error) {
        console.error(`Error processing row ${i + 1}:`, error);
        failedRecords.push({
          row: i + 1,
          data: row,
          error: error.message,
        });
      }
    }

    console.log(`\nBulk upload complete: ${successCount.count} success, ${failedRecords.length} failed`);

    res.status(201).json({
      success: true,
      message: `Bulk issuance completed. ${successCount.count} certificates issued successfully.`,
      data: {
        totalProcessed: results.length,
        successCount: successCount.count,
        failedCount: failedRecords.length,
        failedRecords,
        certificates,
      },
    });
  } catch (error) {
    console.error('Bulk issue error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to issue certificates',
    });
  }
};

// @desc    Get all certificates
// @route   GET /api/certificates
// @access  Private
export const getAllCertificates = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;

    let query = {};

    // Filter by organization for orgadmin, by email for regular users
    if (req.user.role === 'orgadmin') {
      query.organizationId = req.user.organizationId;
    } else {
      // Regular users only see certificates issued to their email
      query.recipientEmail = req.user.email;
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Search by recipient name, email, or certificate ID
    if (search) {
      query.$or = [
        { recipientName: { $regex: search, $options: 'i' } },
        { recipientEmail: { $regex: search, $options: 'i' } },
        { certificateId: { $regex: search, $options: 'i' } },
        { courseName: { $regex: search, $options: 'i' } },
      ];
    }

    const certificates = await Certificate.find(query)
      .populate('organizationId', 'name slug logo')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Certificate.countDocuments(query);

    res.status(200).json({
      success: true,
      count: certificates.length,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      data: { certificates },
    });
  } catch (error) {
    console.error('Get certificates error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch certificates',
    });
  }
};

// @desc    Get certificate by ID
// @route   GET /api/certificates/:id
// @access  Private
export const getCertificateById = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id).populate('organizationId');

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
      });
    }

    // Check access for orgadmin
    if (req.user.role === 'orgadmin' && certificate.organizationId._id.toString() !== req.user.organizationId?.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this certificate',
      });
    }

    res.status(200).json({
      success: true,
      data: { certificate },
    });
  } catch (error) {
    console.error('Get certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch certificate',
    });
  }
};

// @desc    Update certificate
// @route   PUT /api/certificates/:id
// @access  Private (orgadmin only)
export const updateCertificate = async (req, res) => {
  try {
    let certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
      });
    }

    // Check access
    if (certificate.organizationId.toString() !== req.user.organizationId?.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this certificate',
      });
    }

    const { recipientName, recipientEmail, courseName, metadata } = req.body;

    certificate = await Certificate.findByIdAndUpdate(
      req.params.id,
      { recipientName, recipientEmail, courseName, metadata },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Certificate updated successfully',
      data: { certificate },
    });
  } catch (error) {
    console.error('Update certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update certificate',
    });
  }
};

// @desc    Delete certificate
// @route   DELETE /api/certificates/:id
// @access  Private (orgadmin, superadmin)
export const deleteCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
      });
    }

    // Check access for orgadmin
    if (req.user.role === 'orgadmin' && certificate.organizationId.toString() !== req.user.organizationId?.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this certificate',
      });
    }

    await certificate.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Certificate deleted successfully',
    });
  } catch (error) {
    console.error('Delete certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete certificate',
    });
  }
};

// @desc    Revoke certificate
// @route   PATCH /api/certificates/:id/revoke
// @access  Private (orgadmin only)
export const revokeCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
      });
    }

    // Check access
    if (certificate.organizationId.toString() !== req.user.organizationId?.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to revoke this certificate',
      });
    }

    certificate.status = 'revoked';
    await certificate.save();

    res.status(200).json({
      success: true,
      message: 'Certificate revoked successfully',
      data: { certificate },
    });
  } catch (error) {
    console.error('Revoke certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to revoke certificate',
    });
  }
};

// @desc    Re-issue certificate
// @route   PATCH /api/certificates/:id/reissue
// @access  Private (orgadmin only)
export const reissueCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id).populate('organizationId');

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
      });
    }

    // Check access
    if (certificate.organizationId._id.toString() !== req.user.organizationId?.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to re-issue this certificate',
      });
    }

    certificate.status = 'active';
    certificate.issueDate = new Date();
    await certificate.save();

    // Send email to recipient
    const verificationUrl = `${process.env.CLIENT_URL}/verify?id=${certificate.certificateId}`;
    await sendEmail({
      email: certificate.recipientEmail,
      subject: `Your Certificate from ${certificate.organizationId.name} (Re-issued)`,
      html: certificateIssuedTemplate(
        certificate.recipientName,
        certificate.courseName,
        certificate.certificateId,
        verificationUrl,
        certificate.organizationId.name
      ),
    });

    res.status(200).json({
      success: true,
      message: 'Certificate re-issued successfully',
      data: { certificate },
    });
  } catch (error) {
    console.error('Re-issue certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to re-issue certificate',
    });
  }
};

// @desc    Get certificates by organization
// @route   GET /api/certificates/organization/:orgId
// @access  Private
export const getCertificatesByOrganization = async (req, res) => {
  try {
    // Use organization from logged-in user
    const organizationId = req.user.organizationId;
    
    if (!organizationId) {
      return res.status(400).json({
        success: false,
        message: 'No organization associated with this account',
      });
    }

    const certificates = await Certificate.find({ organizationId })
      .populate('organizationId', 'name slug logo')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: certificates.length,
      data: certificates,
    });
  } catch (error) {
    console.error('Get certificates by organization error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch certificates',
    });
  }
};
