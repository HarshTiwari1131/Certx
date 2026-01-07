import QRCode from 'qrcode';
import cloudinary from '../config/cloudinary.js';

// Generate QR code and upload to Cloudinary
export const generateQRCode = async (data) => {
  try {
    console.log('📦 Generating QR code for:', data);
    
    // Check if Cloudinary is configured
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      throw new Error('Cloudinary credentials not configured. Please check your .env file.');
    }
    
    // Generate QR code as base64
    const qrCodeDataURL = await QRCode.toDataURL(data, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 1,
      margin: 1,
      width: 300,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    console.log('✅ QR code generated, uploading to Cloudinary...');
    console.log('Cloudinary config:', {
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY ? '***' : 'missing',
      api_secret: process.env.CLOUDINARY_API_SECRET ? '***' : 'missing'
    });

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(qrCodeDataURL, {
      folder: 'certx/qrcodes',
      resource_type: 'image',
    });

    console.log('✅ QR code uploaded to Cloudinary:', result.secure_url);
    return result.secure_url;
  } catch (error) {
    console.error('❌ QR Code Generation Error Details:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    console.error('Full error object:', JSON.stringify(error, null, 2));
    
    throw new Error(error.message || 'QR code generation failed');
  }
};

// Generate QR code data string
export const generateQRData = (certificateId) => {
  const verificationUrl = `${process.env.CLIENT_URL}/verify?id=${certificateId}`;
  return verificationUrl;
};
