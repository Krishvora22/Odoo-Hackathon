'use client';

import PaymentForm from '@/components/PaymentForm';
import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Calendar, Clock, CreditCard } from 'lucide-react';

type PaymentStatus = 'success' | 'error' | null;

interface BookingData {
  userId: string;
  customerName: string;
  customerEmail: string;
  venueId: string;
  venueName: string;
  venueLocation: string;
  courtId: string;
  courtName: string;
  sport: string;
  date: string;
  time: string;
  duration: number;
  totalAmount: number;
}

export default function PaymentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [amount, setAmount] = useState<string>('');
  const [showPaymentForm, setShowPaymentForm] = useState<boolean>(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(null);
  const [bookingData, setBookingData] = useState<BookingData | null>(null);

  useEffect(() => {
    // Check if we have booking data from URL
    const bookingParam = searchParams.get('booking');
    const amountParam = searchParams.get('amount');
    
    if (bookingParam && amountParam) {
      try {
        const decodedBooking = JSON.parse(decodeURIComponent(bookingParam));
        setBookingData(decodedBooking);
        setAmount(amountParam);
        setShowPaymentForm(true);
      } catch (error) {
        console.error('Error parsing booking data:', error);
      }
    }
  }, [searchParams]);

  const handleAmountSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (amount && parseFloat(amount) > 0) {
      setShowPaymentForm(true);
    }
  };

  const handlePaymentSuccess = (paymentIntent: any) => {
    setPaymentStatus('success');
    console.log('Payment successful:', paymentIntent);
    
    // If we have booking data, create the booking after successful payment
    if (bookingData) {
      createBookingAfterPayment(paymentIntent);
    }
  };

  const handlePaymentError = (error: any) => {
    setPaymentStatus('error');
    console.error('Payment failed:', error);
  };

  const createBookingAfterPayment = async (paymentIntent: any) => {
    try {
      const response = await fetch("/api/bookings/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...bookingData,
          paymentIntentId: paymentIntent.id,
          paymentStatus: 'completed'
        }),
      });

      const result = await response.json();
      
      if (result.success) {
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

  const resetPayment = () => {
    setShowPaymentForm(false);
    setAmount('');
    setPaymentStatus(null);
    setBookingData(null);
  };

  if (paymentStatus === 'success') {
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
                Your payment of ₹{amount} has been processed successfully.
                <br />
                <span className="font-semibold">Booking confirmed for {bookingData.venueName}!</span>
                <br />
                <span className="text-sm">Redirecting to home page...</span>
              </>
            ) : (
              `Your payment of ₹${amount} has been processed successfully.`
            )}
          </p>
          {bookingData ? (
            <button
              onClick={() => router.push('/')}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go to Home
            </button>
          ) : (
            <button
              onClick={resetPayment}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Make Another Payment
            </button>
          )}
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
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Failed</h2>
          <p className="text-gray-600 mb-6">There was an error processing your payment. Please try again.</p>
          <button
            onClick={resetPayment}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        {!showPaymentForm ? (
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              Stripe Payment
            </h1>
            <form onSubmit={handleAmountSubmit} className="space-y-4">
              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                  Enter Amount (INR)
                </label>
                <input
                  type="number"
                  id="amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  min="0.01"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Proceed to Payment
              </button>
            </form>
          </div>
        ) : (
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              Complete Payment
            </h1>
            
            {bookingData && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="text-lg">Booking Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span className="font-semibold">{bookingData.venueName}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">{bookingData.sport}</Badge>
                    <span>{bookingData.courtName}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>{new Date(bookingData.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span>{bookingData.time} ({bookingData.duration} hour{bookingData.duration > 1 ? 's' : ''})</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CreditCard className="h-4 w-4 text-gray-500" />
                    <span className="font-bold text-lg">₹{bookingData.totalAmount}</span>
                  </div>
                </CardContent>
              </Card>
            )}
            
            <PaymentForm
              amount={parseFloat(amount)}
              onSuccess={handlePaymentSuccess}
              onError={handlePaymentError}
              bookingData={bookingData}
            />
            <button
              onClick={resetPayment}
              className="w-full mt-4 text-gray-600 py-2 px-4 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              Back to Amount Entry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
