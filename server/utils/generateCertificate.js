import cloudinary from '../config/cloudinary.js';

export const generateCertificate = async (data) => {
  try {
    const {
      recipientName,
      courseName,
      organizationName,
      organizationLogo,
      issueDate,
      certificateId,
      qrCodeUrl,
      brandColor = '#3B82F6',
      layout = 'modern', // modern, classic, elegant
    } = data;

    const formattedDate = new Date(issueDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Define colors based on layout
    const layoutColors = {
      modern: { primary: '#3B82F6', secondary: '#667eea', gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
      classic: { primary: '#D4AF37', secondary: '#8B7355', gradient: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)' },
      elegant: { primary: '#8B5CF6', secondary: '#6366F1', gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)' }
    };

    const colors = layoutColors[layout] || layoutColors.modern;
    const primaryColor = brandColor || colors.primary;

    // Create certificate HTML template
    const certificateHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            width: 1200px;
            height: 850px;
            display: flex;
            justify-content: center;
            align-items: center;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            font-family: 'Georgia', serif;
          }
          .certificate {
            width: 1100px;
            height: 780px;
            background: white;
            padding: 40px 60px;
            border: 20px solid ${brandColor};
            border-radius: 10px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            position: relative;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid ${brandColor};
            padding-bottom: 20px;
          }
          .logo {
            width: 80px;
            height: 80px;
            margin: 0 auto 15px;
          }
          .org-name {
            font-size: 32px;
            color: ${brandColor};
            font-weight: bold;
            margin-bottom: 5px;
          }
          .title {
            font-size: 48px;
            color: #333;
            font-weight: bold;
            margin: 30px 0;
            text-align: center;
            letter-spacing: 2px;
          }
          .subtitle {
            font-size: 20px;
            color: #666;
            text-align: center;
            margin-bottom: 40px;
          }
          .recipient {
            text-align: center;
            margin: 40px 0;
          }
          .recipient-name {
            font-size: 42px;
            color: ${brandColor};
            font-weight: bold;
            border-bottom: 2px solid #ddd;
            display: inline-block;
            padding: 10px 40px;
            margin: 20px 0;
          }
          .course-info {
            text-align: center;
            margin: 40px 0;
            font-size: 22px;
            color: #333;
          }
          .course-name {
            font-weight: bold;
            color: ${brandColor};
          }
          .footer {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            margin-top: 60px;
            padding-top: 20px;
            border-top: 2px solid #ddd;
          }
          .date-section {
            text-align: left;
          }
          .qr-section {
            text-align: center;
          }
          .qr-code {
            width: 120px;
            height: 120px;
            margin-bottom: 5px;
          }
          .cert-id {
            font-size: 12px;
            color: #666;
            font-family: 'Courier New', monospace;
          }
          .label {
            font-size: 14px;
            color: #666;
            margin-bottom: 5px;
          }
          .value {
            font-size: 18px;
            color: #333;
            font-weight: bold;
          }
          .watermark {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 120px;
            color: rgba(0,0,0,0.03);
            font-weight: bold;
            z-index: 0;
            pointer-events: none;
          }
          .content {
            position: relative;
            z-index: 1;
          }
        </style>
      </head>
      <body>
        <div class="certificate">
          <div class="watermark">CERTIFIED</div>
          <div class="content">
            <div class="header">
              ${organizationLogo ? `<img src="${organizationLogo}" alt="Logo" class="logo" />` : ''}
              <div class="org-name">${organizationName}</div>
            </div>
            
            <div class="title">CERTIFICATE OF COMPLETION</div>
            <div class="subtitle">This is to certify that</div>
            
            <div class="recipient">
              <div class="recipient-name">${recipientName}</div>
            </div>
            
            <div class="course-info">
              has successfully completed<br/>
              <span class="course-name">${courseName}</span>
            </div>
            
            <div class="footer">
              <div class="date-section">
                <div class="label">Date of Issue</div>
                <div class="value">${formattedDate}</div>
              </div>
              <div class="qr-section">
                <img src="${qrCodeUrl}" alt="QR Code" class="qr-code" />
                <div class="cert-id">${certificateId}</div>
              </div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    console.log('📄 Generating certificate image for:', recipientName);

    // Convert HTML to image using Cloudinary's transformation
    const htmlBuffer = Buffer.from(certificateHTML).toString('base64');
    const dataUri = `data:text/html;base64,${htmlBuffer}`;

    // Upload the HTML as an image to Cloudinary
    // For now, we'll use a placeholder approach - upload a simple certificate
    // In production, you'd use a service like Puppeteer or an API to convert HTML to image
    
    // Temporary solution: Return a certificate template URL from Cloudinary
    const certificateImageUrl = await generateCertificateImage(
      recipientName,
      courseName,
      organizationName,
      formattedDate,
      certificateId,
      qrCodeUrl,
      brandColor
    );

    console.log('✅ Certificate image generated:', certificateImageUrl);
    return certificateImageUrl;
    
  } catch (error) {
    console.error('Certificate generation error:', error);
    throw new Error('Failed to generate certificate');
  }
};

// Helper function to generate certificate using Cloudinary transformations
const generateCertificateImage = async (recipientName, courseName, organizationName, date, certId, qrCodeUrl, brandColor) => {
  try {
    // Create a professional certificate template using SVG
    const svgCertificate = `
      <svg width="1200" height="850" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
        <defs>
          <linearGradient id="border" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:${brandColor};stop-opacity:1" />
            <stop offset="100%" style="stop-color:${brandColor};stop-opacity:0.7" />
          </linearGradient>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f0f0f0" stroke-width="1"/>
          </pattern>
        </defs>
        
        <!-- Background -->
        <rect width="1200" height="850" fill="white"/>
        <rect width="1200" height="850" fill="url(#grid)" opacity="0.3"/>
        
        <!-- Border -->
        <rect x="30" y="30" width="1140" height="790" fill="none" stroke="url(#border)" stroke-width="20" rx="10"/>
        <rect x="50" y="50" width="1100" height="750" fill="none" stroke="${brandColor}" stroke-width="2" rx="5"/>
        
        <!-- Header Line -->
        <line x1="100" y1="150" x2="1100" y2="150" stroke="${brandColor}" stroke-width="3"/>
        
        <!-- Decorative Elements -->
        <circle cx="150" cy="100" r="30" fill="none" stroke="${brandColor}" stroke-width="3"/>
        <circle cx="150" cy="100" r="20" fill="${brandColor}" opacity="0.2"/>
        <circle cx="1050" cy="100" r="30" fill="none" stroke="${brandColor}" stroke-width="3"/>
        <circle cx="1050" cy="100" r="20" fill="${brandColor}" opacity="0.2"/>
        
        <!-- Certificate Text -->
        <text x="600" y="120" font-family="Georgia, serif" font-size="48" font-weight="bold" fill="#333" text-anchor="middle">CERTIFICATE OF ACCOMPLISHMENT</text>
        
        <text x="600" y="220" font-family="Arial, sans-serif" font-size="20" fill="#666" text-anchor="middle">This is to certify that</text>
        
        <!-- Recipient Name -->
        <text x="600" y="320" font-family="Georgia, serif" font-size="52" font-weight="bold" fill="${brandColor}" text-anchor="middle">${recipientName}</text>
        <line x1="300" y1="340" x2="900" y2="340" stroke="#ddd" stroke-width="2"/>
        
        <!-- Course Info -->
        <text x="600" y="410" font-family="Arial, sans-serif" font-size="22" fill="#333" text-anchor="middle">has successfully completed</text>
        <text x="600" y="460" font-family="Georgia, serif" font-size="32" font-weight="bold" fill="${brandColor}" text-anchor="middle">${courseName}</text>
        
        <!-- Organization -->
        <text x="600" y="540" font-family="Arial, sans-serif" font-size="20" fill="#666" text-anchor="middle">Issued by ${organizationName}</text>
        
        <!-- Footer Line -->
        <line x1="100" y1="620" x2="1100" y2="620" stroke="#ddd" stroke-width="2"/>
        
        <!-- Date and Certificate ID -->
        <text x="150" y="680" font-family="Arial, sans-serif" font-size="18" fill="#333">Date of Issue</text>
        <text x="150" y="715" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#333">${date}</text>
        
        <text x="600" y="680" font-family="Courier, monospace" font-size="14" fill="#999" text-anchor="middle">Certificate ID</text>
        <text x="600" y="715" font-family="Courier, monospace" font-size="16" font-weight="bold" fill="#666" text-anchor="middle">${certId}</text>
        
        <!-- QR Code -->
        <image href="${qrCodeUrl}" x="950" y="650" width="120" height="120" />
        <rect x="950" y="650" width="120" height="120" fill="none" stroke="#ddd" stroke-width="2" rx="5"/>
        
        <!-- Watermark -->
        <text x="600" y="450" font-family="Arial, sans-serif" font-size="150" font-weight="bold" fill="#000" opacity="0.02" text-anchor="middle">CERTIFIED</text>
      </svg>
    `;

    console.log('Uploading SVG certificate to Cloudinary...');
    
    // Upload SVG as base64
    const result = await cloudinary.uploader.upload(
      'data:image/svg+xml;base64,' + Buffer.from(svgCertificate).toString('base64'),
      {
        folder: 'certx/certificates',
        public_id: `cert_${certId}`,
        resource_type: 'image',
        format: 'png',
        width: 1200,
        height: 850,
      }
    );

    console.log('✅ Certificate uploaded successfully:', result.secure_url);
    
    // Return the direct URL - the QR code is already embedded in the SVG
    return result.secure_url;
  } catch (error) {
    console.error('Error generating certificate image:', error);
    throw error;
  }
};

export const generateCertificateId = async (organizationSlug) => {
  const year = new Date().getFullYear();
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `CERT-${organizationSlug.toUpperCase()}-${year}-${random}${timestamp}`;
};
