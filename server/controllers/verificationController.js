import Certificate from '../models/Certificate.js';
import Verification from '../models/Verification.js';

// @desc    Verify certificate by ID
// @route   POST /api/verify/by-id
// @access  Public
export const verifyById = async (req, res) => {
  try {
    const { certificateId } = req.body;

    if (!certificateId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide certificate ID',
      });
    }

    const certificate = await Certificate.findOne({ certificateId }).populate('organizationId', 'name slug logo email');

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
        verified: false,
      });
    }

    // Check if revoked
    if (certificate.status === 'revoked') {
      return res.status(200).json({
        success: true,
        verified: false,
        revoked: true,
        message: 'This certificate has been revoked',
        data: {
          certificate: {
            certificateId: certificate.certificateId,
            recipientName: certificate.recipientName,
            courseName: certificate.courseName,
            organizationName: certificate.organizationId ? certificate.organizationId.name : 'CertX',
            status: certificate.status,
          },
        },
      });
    }

    // Update verification count
    certificate.verificationCount += 1;
    certificate.lastVerifiedAt = new Date();
    await certificate.save();

    // Log verification
    await Verification.create({
      certificateId: certificate._id,
      verifiedBy: req.ip,
      verificationMethod: 'id',
      location: {
        ip: req.ip,
      },
    });

    res.status(200).json({
      success: true,
      verified: true,
      message: 'Certificate is valid',
      data: {
        certificate: {
          certificateId: certificate.certificateId,
          recipientName: certificate.recipientName,
          recipientEmail: certificate.recipientEmail,
          courseName: certificate.courseName,
          issueDate: certificate.issueDate,
          expiryDate: certificate.expiryDate,
          certificateImage: certificate.certificateImage,
          qrCodeImage: certificate.qrCodeImage,
          metadata: certificate.metadata,
          status: certificate.status,
          verificationCount: certificate.verificationCount,
          lastVerifiedAt: certificate.lastVerifiedAt,
          organization: certificate.organizationId ? {
            name: certificate.organizationId.name,
            slug: certificate.organizationId.slug,
            logo: certificate.organizationId.logo,
            email: certificate.organizationId.email,
          } : {
            name: 'CertX',
            slug: 'certx',
            logo: null,
            email: null,
          },
        },
      },
    });
  } catch (error) {
    console.error('Verify by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Verification failed',
    });
  }
};

// @desc    Verify certificate by QR code
// @route   POST /api/verify/by-qr
// @access  Public
export const verifyByQR = async (req, res) => {
  try {
    const { qrData } = req.body;

    if (!qrData) {
      return res.status(400).json({
        success: false,
        message: 'Please provide QR code data',
      });
    }

    // Extract certificate ID from QR data (URL)
    const urlParams = new URLSearchParams(qrData.split('?')[1]);
    const certificateId = urlParams.get('id');

    if (!certificateId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid QR code data',
      });
    }

    const certificate = await Certificate.findOne({ certificateId }).populate('organizationId', 'name slug logo email');

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
        verified: false,
      });
    }

    // Check if revoked
    if (certificate.status === 'revoked') {
      return res.status(200).json({
        success: true,
        verified: false,
        revoked: true,
        message: 'This certificate has been revoked',
        data: {
          certificate: {
            certificateId: certificate.certificateId,
            recipientName: certificate.recipientName,
            courseName: certificate.courseName,
            organizationName: certificate.organizationId.name,
            status: certificate.status,
          },
        },
      });
    }

    // Update verification count
    certificate.verificationCount += 1;
    certificate.lastVerifiedAt = new Date();
    await certificate.save();

    // Log verification
    await Verification.create({
      certificateId: certificate._id,
      verifiedBy: req.ip,
      verificationMethod: 'qr',
      location: {
        ip: req.ip,
      },
    });

    res.status(200).json({
      success: true,
      verified: true,
      message: 'Certificate is valid',
      data: {
        certificate: {
          certificateId: certificate.certificateId,
          recipientName: certificate.recipientName,
          recipientEmail: certificate.recipientEmail,
          courseName: certificate.courseName,
          issueDate: certificate.issueDate,
          expiryDate: certificate.expiryDate,
          certificateImage: certificate.certificateImage,
          qrCodeImage: certificate.qrCodeImage,
          metadata: certificate.metadata,
          status: certificate.status,
          verificationCount: certificate.verificationCount,
          lastVerifiedAt: certificate.lastVerifiedAt,
          organization: {
            name: certificate.organizationId.name,
            slug: certificate.organizationId.slug,
            logo: certificate.organizationId.logo,
            email: certificate.organizationId.email,
          },
        },
      },
    });
  } catch (error) {
    console.error('Verify by QR error:', error);
    res.status(500).json({
      success: false,
      message: 'Verification failed',
    });
  }
};

// @desc    Verify certificate by image (OCR - Basic implementation)
// @route   POST /api/verify/by-image
// @access  Public
export const verifyByImage = async (req, res) => {
  try {
    // This is a placeholder for OCR functionality
    // In production, you would use Tesseract.js or similar to extract text
    // For now, we'll require the certificate ID to be sent
    
    const { certificateId } = req.body;

    if (!certificateId) {
      return res.status(400).json({
        success: false,
        message: 'OCR feature coming soon. Please use certificate ID verification instead.',
      });
    }

    // Same logic as verifyById
    const certificate = await Certificate.findOne({ certificateId }).populate('organizationId', 'name slug logo email');

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
        verified: false,
      });
    }

    if (certificate.status === 'revoked') {
      return res.status(200).json({
        success: true,
        verified: false,
        revoked: true,
        message: 'This certificate has been revoked',
        data: {
          certificate: {
            certificateId: certificate.certificateId,
            recipientName: certificate.recipientName,
            courseName: certificate.courseName,
            organizationName: certificate.organizationId.name,
            status: certificate.status,
          },
        },
      });
    }

    certificate.verificationCount += 1;
    certificate.lastVerifiedAt = new Date();
    await certificate.save();

    await Verification.create({
      certificateId: certificate._id,
      verifiedBy: req.ip,
      verificationMethod: 'image',
      location: {
        ip: req.ip,
      },
    });

    res.status(200).json({
      success: true,
      verified: true,
      message: 'Certificate is valid',
      data: {
        certificate: {
          certificateId: certificate.certificateId,
          recipientName: certificate.recipientName,
          recipientEmail: certificate.recipientEmail,
          courseName: certificate.courseName,
          issueDate: certificate.issueDate,
          expiryDate: certificate.expiryDate,
          certificateImage: certificate.certificateImage,
          qrCodeImage: certificate.qrCodeImage,
          metadata: certificate.metadata,
          status: certificate.status,
          verificationCount: certificate.verificationCount,
          lastVerifiedAt: certificate.lastVerifiedAt,
          organization: {
            name: certificate.organizationId.name,
            slug: certificate.organizationId.slug,
            logo: certificate.organizationId.logo,
            email: certificate.organizationId.email,
          },
        },
      },
    });
  } catch (error) {
    console.error('Verify by image error:', error);
    res.status(500).json({
      success: false,
      message: 'Verification failed',
    });
  }
};

// @desc    Get verification statistics
// @route   GET /api/verify/stats/:certificateId
// @access  Public
export const getVerificationStats = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({ certificateId: req.params.certificateId });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
      });
    }

    const verifications = await Verification.find({ certificateId: certificate._id })
      .sort('-verifiedAt')
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        totalVerifications: certificate.verificationCount,
        lastVerifiedAt: certificate.lastVerifiedAt,
        recentVerifications: verifications,
      },
    });
  } catch (error) {
    console.error('Get verification stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch verification statistics',
    });
  }
};
