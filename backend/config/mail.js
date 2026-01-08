/**
 * Email Configuration
 * SMTP setup for sending notifications via Nodemailer
 */

const nodemailer = require('nodemailer');
require('dotenv').config();

// Create reusable transporter object using SMTP transport
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASSWORD || ''
  },
  tls: {
    rejectUnauthorized: false
  }
});

/**
 * Send email notification
 * @param {String} to - Recipient email address
 * @param {String} subject - Email subject
 * @param {String} text - Plain text email body
 * @param {String} html - HTML email body (optional)
 * @returns {Promise} Email send result
 */
const sendEmail = async (to, subject, text, html = null) => {
  try {
    const mailOptions = {
      from: `"Vita Municipal Corporation" <${process.env.SMTP_USER || 'noreply@municipal.gov.in'}>`,
      to: to,
      subject: subject,
      text: text,
      html: html || text
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send OTP via email
 * @param {String} email - Recipient email
 * @param {String} otp - OTP code
 * @returns {Promise} Email send result
 */
const sendOTPEmail = async (email, otp) => {
  const subject = 'OTP for Login - Vita Municipal Corporation';
  const text = `Your OTP for login is: ${otp}\n\nThis OTP is valid for 10 minutes.\n\nDo not share this OTP with anyone.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2c3e50;">Vita Municipal Corporation</h2>
      <p>Your OTP for login is:</p>
      <div style="background-color: #f4f4f4; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
        ${otp}
      </div>
      <p>This OTP is valid for 10 minutes.</p>
      <p style="color: #e74c3c;"><strong>Do not share this OTP with anyone.</strong></p>
    </div>
  `;
  return await sendEmail(email, subject, text, html);
};

/**
 * Send complaint status update notification
 * @param {String} email - Recipient email
 * @param {Object} complaintData - Complaint details
 * @returns {Promise} Email send result
 */
const sendComplaintStatusEmail = async (email, complaintData) => {
  const subject = `Complaint Status Update - ${complaintData.id}`;
  const text = `Your complaint (ID: ${complaintData.id}) status has been updated to: ${complaintData.status}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2c3e50;">Complaint Status Update</h2>
      <p>Your complaint has been updated:</p>
      <ul>
        <li><strong>Complaint ID:</strong> ${complaintData.id}</li>
        <li><strong>Category:</strong> ${complaintData.category}</li>
        <li><strong>Status:</strong> ${complaintData.status}</li>
        <li><strong>Date:</strong> ${new Date(complaintData.date).toLocaleDateString()}</li>
      </ul>
    </div>
  `;
  return await sendEmail(email, subject, text, html);
};

/**
 * Send certificate status notification
 * @param {String} email - Recipient email
 * @param {Object} certificateData - Certificate details
 * @returns {Promise} Email send result
 */
const sendCertificateStatusEmail = async (email, certificateData) => {
  const subject = `Certificate Application Status - ${certificateData.type}`;
  const text = `Your ${certificateData.type} certificate application status: ${certificateData.status}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2c3e50;">Certificate Application Status</h2>
      <p>Your certificate application has been updated:</p>
      <ul>
        <li><strong>Type:</strong> ${certificateData.type}</li>
        <li><strong>Status:</strong> ${certificateData.status}</li>
      </ul>
    </div>
  `;
  return await sendEmail(email, subject, text, html);
};

// Test email configuration
const testEmailConfig = async () => {
  try {
    await transporter.verify();
    console.log('✅ Email server is ready to send messages');
    return true;
  } catch (error) {
    console.error('❌ Email server configuration error:', error.message);
    return false;
  }
};

module.exports = {
  transporter,
  sendEmail,
  sendOTPEmail,
  sendComplaintStatusEmail,
  sendCertificateStatusEmail,
  testEmailConfig
};






