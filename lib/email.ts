import nodemailer from 'nodemailer';
import handlebars from 'handlebars';
import { invoiceService } from './invoice';

// Gmail SMTP Configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.GMAIL_USER, // Your Gmail address
    pass: process.env.GMAIL_APP_PASSWORD, // Gmail App Password (NOT regular password)
  },
});

// Verify transporter connection
transporter.verify(function (error, success) {
  if (error) {
    console.log('SMTP Server Error:', error);
  } else {
    console.log('SMTP Server is ready to send emails');
  }
});

// OTP Email Template
const otpEmailTemplate = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>QuickCourt - OTP Verification</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .otp-box { background: white; border: 2px dashed #667eea; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
        .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>QuickCourt</h1>
            <p>OTP Verification</p>
        </div>
        <div class="content">
            <h2>Hello!</h2>
            <p>You have requested to verify your email address for QuickCourt. Please use the following OTP to complete your verification:</p>
            
            <div class="otp-box">
                <div class="otp-code">{{otp}}</div>
            </div>
            
            <div class="warning">
                <strong>Important:</strong>
                <ul>
                    <li>This OTP will expire in 5 minutes</li>
                    <li>Do not share this OTP with anyone</li>
                    <li>If you didn't request this, please ignore this email</li>
                </ul>
            </div>
            
            <p>Best regards,<br>The QuickCourt Team</p>
        </div>
        <div class="footer">
            <p>This is an automated email. Please do not reply.</p>
        </div>
    </div>
</body>
</html>
`;

// Compile the template
const compiledTemplate = handlebars.compile(otpEmailTemplate);

// Send OTP Email
export async function sendOTPEmail(email: string, otp: string): Promise<boolean> {
  try {
    const htmlContent = compiledTemplate({ otp });
    
    const mailOptions = {
      from: `"QuickCourt" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: 'QuickCourt - OTP Verification Code',
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('OTP Email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending OTP email:', error);
    return false;
  }
}

// Send Welcome Email (after successful verification)
export async function sendWelcomeEmail(email: string, name: string): Promise<boolean> {
  try {
    const welcomeTemplate = `
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="utf-8">
          <title>Welcome to QuickCourt</title>
          <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 10px; margin-top: 20px; }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <h1>Welcome to QuickCourt!</h1>
              </div>
              <div class="content">
                  <h2>Hello ${name}!</h2>
                  <p>Your email has been successfully verified. Welcome to QuickCourt - your premier sports facility booking platform!</p>
                  <p>You can now:</p>
                  <ul>
                      <li>Browse and book sports facilities</li>
                      <li>Manage your bookings</li>
                      <li>Explore different venues and courts</li>
                      <li>Enjoy seamless sports facility management</li>
                  </ul>
                  <p>Get started by visiting our platform!</p>
                  <p>Best regards,<br>The QuickCourt Team</p>
              </div>
          </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: `"QuickCourt" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: 'Welcome to QuickCourt - Email Verified!',
      html: welcomeTemplate,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Welcome email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending welcome email:', error);
    return false;
  }
}

// Booking Email Data Interface
export interface BookingEmailData {
  customerName: string;
  customerEmail: string;
  bookingId: string;
  venueName: string;
  venueLocation: string;
  venueAddress?: string;
  venuePhone?: string;
  courtName: string;
  sport: string;
  bookingDate: string;
  bookingTime: string;
  duration: number;
  totalAmount: number;
  bookingUrl: string;
  venueUrl: string;
  // Cancellation specific fields
  isCancellation?: boolean;
  refundAmount?: number;
  cancellationFee?: number;
  cancellationReason?: string;
}

// Email Service Class
class EmailService {
  // Send Booking Confirmation Email with Invoice
  async sendBookingConfirmation(data: BookingEmailData, paymentIntentId?: string): Promise<boolean> {
    try {
      // Generate invoice HTML
      const invoiceHTML = invoiceService.generateInvoice(data, paymentIntentId);
      
      const confirmationTemplate = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Booking Confirmation - QuickCourt</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
                .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
                .total { font-size: 18px; font-weight: bold; color: #667eea; border-top: 2px solid #667eea; padding-top: 10px; }
                .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                .invoice-section { background: #e8f4fd; border: 1px solid #bee5eb; padding: 15px; border-radius: 5px; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>QuickCourt</h1>
                    <p>Booking Confirmation</p>
                </div>
                <div class="content">
                    <h2>Hello ${data.customerName}!</h2>
                    <p>Your court booking has been confirmed successfully. Here are the details:</p>
                    
                    <div class="booking-details">
                        <div class="detail-row">
                            <strong>Booking ID:</strong>
                            <span>${data.bookingId}</span>
                        </div>
                        <div class="detail-row">
                            <strong>Venue:</strong>
                            <span>${data.venueName}</span>
                        </div>
                        <div class="detail-row">
                            <strong>Location:</strong>
                            <span>${data.venueLocation}</span>
                        </div>
                        <div class="detail-row">
                            <strong>Court:</strong>
                            <span>${data.courtName} (${data.sport})</span>
                        </div>
                        <div class="detail-row">
                            <strong>Date:</strong>
                            <span>${data.bookingDate}</span>
                        </div>
                        <div class="detail-row">
                            <strong>Time:</strong>
                            <span>${data.bookingTime} (${data.duration} hour${data.duration > 1 ? 's' : ''})</span>
                        </div>
                        <div class="detail-row total">
                            <strong>Total Amount:</strong>
                            <span>₹${data.totalAmount}</span>
                        </div>
                    </div>
                    
                    <div class="invoice-section">
                        <h3>📄 Invoice Attached</h3>
                        <p>Your invoice has been generated and is attached to this email. Please keep it for your records.</p>
                    </div>
                    
                    <p><strong>Important:</strong></p>
                    <ul>
                        <li>Please arrive 10 minutes before your booking time</li>
                        <li>Bring your own sports equipment</li>
                        <li>Follow venue rules and regulations</li>
                        <li>Contact the venue if you need to cancel or reschedule</li>
                    </ul>
                    
                    <p>You can view your booking details at: <a href="${data.bookingUrl}">My Bookings</a></p>
                    
                    <p>Best regards,<br>The QuickCourt Team</p>
                </div>
                <div class="footer">
                    <p>This is an automated email. Please do not reply.</p>
                </div>
            </div>
        </body>
        </html>
      `;

      const mailOptions = {
        from: `"QuickCourt" <${process.env.GMAIL_USER}>`,
        to: data.customerEmail,
        subject: 'Booking Confirmation & Invoice - QuickCourt',
        html: confirmationTemplate,
        attachments: [
          {
            filename: `invoice-${data.bookingId}.html`,
            content: invoiceHTML,
            contentType: 'text/html'
          }
        ]
      };

      const info = await transporter.sendMail(mailOptions);
      console.log('Booking confirmation email with invoice sent successfully:', info.messageId);
      return true;
    } catch (error) {
      console.error('Error sending booking confirmation email:', error);
      return false;
    }
  }

  // Send Booking Cancellation Email
  async sendBookingCancellation(data: BookingEmailData): Promise<boolean> {
    try {
      const cancellationTemplate = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Booking Cancellation - QuickCourt</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #dc3545 0%, #c82333 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
                .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
                .refund-info { background: #d4edda; border: 1px solid #c3e6cb; padding: 15px; border-radius: 5px; margin: 20px 0; }
                .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>QuickCourt</h1>
                    <p>Booking Cancellation</p>
                </div>
                <div class="content">
                    <h2>Hello ${data.customerName}!</h2>
                    <p>Your court booking has been cancelled successfully. Here are the details:</p>
                    
                    <div class="booking-details">
                        <div class="detail-row">
                            <strong>Booking ID:</strong>
                            <span>${data.bookingId}</span>
                        </div>
                        <div class="detail-row">
                            <strong>Venue:</strong>
                            <span>${data.venueName}</span>
                        </div>
                        <div class="detail-row">
                            <strong>Location:</strong>
                            <span>${data.venueLocation}</span>
                        </div>
                        <div class="detail-row">
                            <strong>Court:</strong>
                            <span>${data.courtName} (${data.sport})</span>
                        </div>
                        <div class="detail-row">
                            <strong>Date:</strong>
                            <span>${data.bookingDate}</span>
                        </div>
                        <div class="detail-row">
                            <strong>Time:</strong>
                            <span>${data.bookingTime} (${data.duration} hour${data.duration > 1 ? 's' : ''})</span>
                        </div>
                        <div class="detail-row">
                            <strong>Original Amount:</strong>
                            <span>₹${data.totalAmount}</span>
                        </div>
                    </div>
                    
                    <div class="refund-info">
                        <h3>Refund Information</h3>
                        <div class="detail-row">
                            <strong>Refund Amount:</strong>
                            <span>₹${data.refundAmount}</span>
                        </div>
                        <div class="detail-row">
                            <strong>Cancellation Fee:</strong>
                            <span>₹${data.cancellationFee}</span>
                        </div>
                        <p><strong>Note:</strong> The refund will be processed within 5-7 business days to your original payment method.</p>
                    </div>
                    
                    <p><strong>Cancellation Reason:</strong> ${data.cancellationReason}</p>
                    
                    <p>You can view your booking history at: <a href="${data.bookingUrl}">My Bookings</a></p>
                    
                    <p>Best regards,<br>The QuickCourt Team</p>
                </div>
                <div class="footer">
                    <p>This is an automated email. Please do not reply.</p>
                </div>
            </div>
        </body>
        </html>
      `;

      const mailOptions = {
        from: `"QuickCourt" <${process.env.GMAIL_USER}>`,
        to: data.customerEmail,
        subject: 'Booking Cancellation - QuickCourt',
        html: cancellationTemplate,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log('Booking cancellation email sent successfully:', info.messageId);
      return true;
    } catch (error) {
      console.error('Error sending booking cancellation email:', error);
      return false;
    }
  }

  // Send Venue Approval Notification Email
  async sendVenueApprovalNotification(data: { customerName: string; customerEmail: string; venueName: string; venueLocation: string; message: string }): Promise<boolean> {
    try {
      const approvalTemplate = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Venue Approved - QuickCourt</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                .approval-info { background: #d4edda; border: 1px solid #c3e6cb; padding: 20px; border-radius: 8px; margin: 20px 0; }
                .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>QuickCourt</h1>
                    <p>Venue Approved! 🎉</p>
                </div>
                <div class="content">
                    <h2>Hello ${data.customerName}!</h2>
                    <p>Great news! Your venue has been approved and is now live on QuickCourt.</p>
                    
                    <div class="approval-info">
                        <h3>✅ Venue Details</h3>
                        <p><strong>Venue Name:</strong> ${data.venueName}</p>
                        <p><strong>Location:</strong> ${data.venueLocation}</p>
                        <p><strong>Status:</strong> <span style="color: #28a745; font-weight: bold;">APPROVED</span></p>
                    </div>
                    
                    <p><strong>What happens next?</strong></p>
                    <ul>
                        <li>Your venue is now visible to all users</li>
                        <li>Users can browse and book your courts</li>
                        <li>You'll receive notifications for new bookings</li>
                        <li>You can manage your venue from your dashboard</li>
                    </ul>
                    
                    <p>Thank you for choosing QuickCourt!</p>
                    <p>Best regards,<br>The QuickCourt Team</p>
                </div>
                <div class="footer">
                    <p>This is an automated email. Please do not reply.</p>
                </div>
            </div>
        </body>
        </html>
      `;

      const mailOptions = {
        from: `"QuickCourt" <${process.env.GMAIL_USER}>`,
        to: data.customerEmail,
        subject: 'Venue Approved - QuickCourt',
        html: approvalTemplate,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log('Venue approval notification sent successfully:', info.messageId);
      return true;
    } catch (error) {
      console.error('Error sending venue approval notification:', error);
      return false;
    }
  }
}

// Export email service instance
export const emailService = new EmailService();

export default transporter;
