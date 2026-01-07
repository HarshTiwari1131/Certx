import nodemailer from 'nodemailer';

// Send email utility
export const sendEmail = async (options) => {
  // Create transporter directly
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM || `CertX <${process.env.EMAIL_USER}>`,
    to: options.email,
    subject: options.subject,
    html: options.html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent to ${options.email}:`, info.messageId);
    return { success: true };
  } catch (error) {
    console.error(`❌ Error sending email: ${error.message}`);
    throw new Error('Email could not be sent');
  }
};

// Email verification template
export const verificationEmailTemplate = (name, verificationUrl) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎓 Welcome to CertX!</h1>
        </div>
        <div class="content">
          <h2>Hello ${name},</h2>
          <p>Thank you for registering with CertX - Your trusted certificate verification platform.</p>
          <p>Please verify your email address by clicking the button below:</p>
          <div style="text-align: center;">
            <a href="${verificationUrl}" class="button">Verify Email Address</a>
          </div>
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #667eea;">${verificationUrl}</p>
          <p>This link will expire in 24 hours.</p>
          <p>If you didn't create an account, please ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} CertX. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Password reset template
export const resetPasswordTemplate = (name, resetUrl) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔐 Password Reset Request</h1>
        </div>
        <div class="content">
          <h2>Hello ${name},</h2>
          <p>You requested to reset your password for your CertX account.</p>
          <p>Click the button below to reset your password:</p>
          <div style="text-align: center;">
            <a href="${resetUrl}" class="button">Reset Password</a>
          </div>
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #667eea;">${resetUrl}</p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request a password reset, please ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} CertX. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Certificate issued template
export const certificateIssuedTemplate = (recipientName, courseName, certificateId, verificationUrl, organizationName) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .cert-info { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #667eea; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Congratulations!</h1>
        </div>
        <div class="content">
          <h2>Dear ${recipientName},</h2>
          <p>Congratulations! You have been issued a certificate from <strong>${organizationName}</strong>.</p>
          
          <div class="cert-info">
            <h3 style="margin-top: 0; color: #667eea;">Certificate Details</h3>
            <p><strong>Course/Program:</strong> ${courseName}</p>
            <p><strong>Certificate ID:</strong> ${certificateId}</p>
            <p><strong>Issue Date:</strong> ${new Date().toLocaleDateString()}</p>
          </div>

          <p>You can verify and download your certificate anytime using the link below:</p>
          <div style="text-align: center;">
            <a href="${verificationUrl}" class="button">View Certificate</a>
          </div>

          <p><strong>How to verify your certificate:</strong></p>
          <ul>
            <li>Visit our verification portal</li>
            <li>Enter your Certificate ID: <strong>${certificateId}</strong></li>
            <li>Or scan the QR code on your certificate</li>
          </ul>

          <p>Keep this email for your records.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} CertX. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Organization approved template
export const organizationApprovedTemplate = (name, organizationName) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Organization Approved!</h1>
        </div>
        <div class="content">
          <h2>Hello ${name},</h2>
          <p>Great news! Your organization <strong>${organizationName}</strong> has been approved on CertX.</p>
          <p>You can now start issuing certificates to your students, employees, or participants.</p>
          <div style="text-align: center;">
            <a href="${process.env.CLIENT_URL}/login" class="button">Go to Dashboard</a>
          </div>
          <p><strong>Next Steps:</strong></p>
          <ul>
            <li>Login to your dashboard</li>
            <li>Customize your organization profile</li>
            <li>Upload your logo and set brand colors</li>
            <li>Create certificate templates</li>
            <li>Start issuing certificates</li>
          </ul>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} CertX. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};
