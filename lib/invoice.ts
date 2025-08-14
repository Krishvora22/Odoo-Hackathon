import { BookingEmailData } from './email';

export interface InvoiceData {
  invoiceNumber: string;
  bookingId: string;
  customerName: string;
  customerEmail: string;
  venueName: string;
  venueLocation: string;
  courtName: string;
  sport: string;
  bookingDate: string;
  bookingTime: string;
  duration: number;
  totalAmount: number;
  paymentStatus: string;
  paymentMethod: string;
  invoiceDate: string;
  dueDate: string;
}

export class InvoiceService {
  // Generate invoice number
  private generateInvoiceNumber(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `INV-${timestamp}-${random}`;
  }

  // Create invoice data from booking
  createInvoiceData(bookingData: BookingEmailData, paymentIntentId?: string): InvoiceData {
    const invoiceDate = new Date().toISOString().split('T')[0];
    const dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // 30 days from now

    return {
      invoiceNumber: this.generateInvoiceNumber(),
      bookingId: bookingData.bookingId,
      customerName: bookingData.customerName,
      customerEmail: bookingData.customerEmail,
      venueName: bookingData.venueName,
      venueLocation: bookingData.venueLocation,
      courtName: bookingData.courtName,
      sport: bookingData.sport,
      bookingDate: bookingData.bookingDate,
      bookingTime: bookingData.bookingTime,
      duration: bookingData.duration,
      totalAmount: bookingData.totalAmount,
      paymentStatus: 'Paid',
      paymentMethod: 'Credit Card',
      invoiceDate: invoiceDate,
      dueDate: dueDate
    };
  }

  // Generate HTML invoice template
  generateInvoiceHTML(invoiceData: InvoiceData): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="utf-8">
          <title>Invoice - QuickCourt</title>
          <style>
              body { 
                  font-family: Arial, sans-serif; 
                  line-height: 1.6; 
                  color: #333; 
                  margin: 0; 
                  padding: 20px; 
                  background-color: #f5f5f5;
              }
              .invoice-container { 
                  max-width: 800px; 
                  margin: 0 auto; 
                  background: white; 
                  padding: 40px; 
                  border-radius: 10px; 
                  box-shadow: 0 0 20px rgba(0,0,0,0.1);
              }
              .header { 
                  text-align: center; 
                  border-bottom: 3px solid #667eea; 
                  padding-bottom: 20px; 
                  margin-bottom: 30px;
              }
              .company-name { 
                  font-size: 28px; 
                  font-weight: bold; 
                  color: #667eea; 
                  margin: 0;
              }
              .invoice-title { 
                  font-size: 18px; 
                  color: #666; 
                  margin: 5px 0;
              }
              .invoice-details { 
                  display: flex; 
                  justify-content: space-between; 
                  margin-bottom: 30px;
              }
              .invoice-info, .customer-info { 
                  flex: 1;
              }
              .invoice-info { 
                  text-align: right;
              }
              .section-title { 
                  font-size: 16px; 
                  font-weight: bold; 
                  color: #667eea; 
                  margin-bottom: 10px;
              }
              .booking-details { 
                  background: #f8f9fa; 
                  padding: 20px; 
                  border-radius: 8px; 
                  margin-bottom: 30px;
              }
              .detail-row { 
                  display: flex; 
                  justify-content: space-between; 
                  margin: 8px 0; 
                  padding: 5px 0;
              }
              .detail-label { 
                  font-weight: 600; 
                  color: #555;
              }
              .detail-value { 
                  color: #333;
              }
              .amount-section { 
                  border-top: 2px solid #667eea; 
                  padding-top: 20px; 
                  margin-top: 20px;
              }
              .total-row { 
                  display: flex; 
                  justify-content: space-between; 
                  font-size: 18px; 
                  font-weight: bold; 
                  color: #667eea;
              }
              .payment-info { 
                  background: #d4edda; 
                  border: 1px solid #c3e6cb; 
                  padding: 15px; 
                  border-radius: 5px; 
                  margin-top: 20px;
              }
              .footer { 
                  text-align: center; 
                  margin-top: 40px; 
                  padding-top: 20px; 
                  border-top: 1px solid #ddd; 
                  color: #666; 
                  font-size: 12px;
              }
              .status-paid { 
                  color: #28a745; 
                  font-weight: bold;
              }
          </style>
      </head>
      <body>
          <div class="invoice-container">
              <div class="header">
                  <h1 class="company-name">QuickCourt</h1>
                  <p class="invoice-title">INVOICE</p>
              </div>
              
              <div class="invoice-details">
                  <div class="customer-info">
                      <div class="section-title">Bill To:</div>
                      <div><strong>${invoiceData.customerName}</strong></div>
                      <div>${invoiceData.customerEmail}</div>
                  </div>
                  <div class="invoice-info">
                      <div class="section-title">Invoice Details:</div>
                      <div><strong>Invoice #:</strong> ${invoiceData.invoiceNumber}</div>
                      <div><strong>Date:</strong> ${invoiceData.invoiceDate}</div>
                      <div><strong>Due Date:</strong> ${invoiceData.dueDate}</div>
                      <div><strong>Booking ID:</strong> ${invoiceData.bookingId}</div>
                  </div>
              </div>
              
              <div class="booking-details">
                  <div class="section-title">Booking Details:</div>
                  <div class="detail-row">
                      <span class="detail-label">Venue:</span>
                      <span class="detail-value">${invoiceData.venueName}</span>
                  </div>
                  <div class="detail-row">
                      <span class="detail-label">Location:</span>
                      <span class="detail-value">${invoiceData.venueLocation}</span>
                  </div>
                  <div class="detail-row">
                      <span class="detail-label">Court:</span>
                      <span class="detail-value">${invoiceData.courtName} (${invoiceData.sport})</span>
                  </div>
                  <div class="detail-row">
                      <span class="detail-label">Date:</span>
                      <span class="detail-value">${invoiceData.bookingDate}</span>
                  </div>
                  <div class="detail-row">
                      <span class="detail-label">Time:</span>
                      <span class="detail-value">${invoiceData.bookingTime} (${invoiceData.duration} hour${invoiceData.duration > 1 ? 's' : ''})</span>
                  </div>
              </div>
              
              <div class="amount-section">
                  <div class="detail-row">
                      <span class="detail-label">Court Booking Fee:</span>
                      <span class="detail-value">₹${invoiceData.totalAmount}</span>
                  </div>
                  <div class="total-row">
                      <span>Total Amount:</span>
                      <span>₹${invoiceData.totalAmount}</span>
                  </div>
              </div>
              
              <div class="payment-info">
                  <div class="section-title">Payment Information:</div>
                  <div class="detail-row">
                      <span class="detail-label">Status:</span>
                      <span class="detail-value status-paid">${invoiceData.paymentStatus}</span>
                  </div>
                  <div class="detail-row">
                      <span class="detail-label">Payment Method:</span>
                      <span class="detail-value">${invoiceData.paymentMethod}</span>
                  </div>
              </div>
              
              <div class="footer">
                  <p><strong>Thank you for choosing QuickCourt!</strong></p>
                  <p>This is a computer-generated invoice. No signature required.</p>
                  <p>For any queries, please contact our support team.</p>
              </div>
          </div>
      </body>
      </html>
    `;
  }

  // Generate invoice and return HTML content
  generateInvoice(bookingData: BookingEmailData, paymentIntentId?: string): string {
    const invoiceData = this.createInvoiceData(bookingData, paymentIntentId);
    return this.generateInvoiceHTML(invoiceData);
  }
}

// Export invoice service instance
export const invoiceService = new InvoiceService();
