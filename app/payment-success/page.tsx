'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';

type PaymentStatus = 'loading' | 'success' | 'error';

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('loading');
  const [bookingData, setBookingData] = useState<any>(null);

  useEffect(() => {
    const payment_intent = searchParams.get('payment_intent');
    const payment_intent_client_secret = searchParams.get('payment_intent_client_secret');
    const bookingParam = searchParams.get('booking');

    if (payment_intent && payment_intent_client_secret) {
      // You can verify the payment status here if needed
      setPaymentStatus('success');
      
      // If we have booking data, parse it
      if (bookingParam) {
        try {
          const decodedBooking = JSON.parse(decodeURIComponent(bookingParam));
          setBookingData(decodedBooking);
          
          // Create booking after successful payment
          createBookingAfterPayment(payment_intent, decodedBooking);
        } catch (error) {
          console.error('Error parsing booking data:', error);
        }
      }
    } else {
      setPaymentStatus('error');
    }
  }, [searchParams]);

  const createBookingAfterPayment = async (paymentIntent: any, bookingData: any) => {
    try {
      const response = await fetch("/api/bookings/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...bookingData,
          paymentIntentId: paymentIntent,
          paymentStatus: 'completed'
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        console.log('Booking created successfully:', result);
        // Redirect to home page after successful booking
        setTimeout(() => {
          router.push('/');
        }, 3000);
      } else {
        console.error('Booking creation failed:', result.error);
      }
    } catch (error) {
      console.error('Error creating booking:', error);
    }
  };

  if (paymentStatus === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying payment...</p>
        </div>
      </div>
    );
  }

  if (paymentStatus === 'error') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <div className="mb-4">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
              <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Verification Failed</h2>
          <p className="text-gray-600 mb-6">Unable to verify your payment. Please contact support if you believe this is an error.</p>
          <Link
            href="/payment"
            className="inline-block w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
        <div className="mb-4">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
            <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h2>
        <p className="text-gray-600 mb-6">
          {bookingData ? (
            <>
              Thank you for your payment. Your transaction has been completed successfully.
              <br />
              <span className="font-semibold">Booking confirmed for {bookingData.venueName}!</span>
              <br />
              <span className="text-sm">Redirecting to home page...</span>
            </>
          ) : (
            "Thank you for your payment. Your transaction has been completed successfully."
          )}
        </p>
        <div className="space-y-3">
          {bookingData ? (
            <Link
              href="/"
              className="inline-block w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go to Home
            </Link>
          ) : (
            <>
              <Link
                href="/payment"
                className="inline-block w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Make Another Payment
              </Link>
              <Link
                href="/"
                className="inline-block w-full text-gray-600 py-2 px-4 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
              >
                Back to Home
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
