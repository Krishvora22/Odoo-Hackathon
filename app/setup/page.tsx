'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function SetupPage() {
  const [publishableKey, setPublishableKey] = useState<string>('');
  const [secretKey, setSecretKey] = useState<string>('');

  const handleTestConnection = async (): Promise<void> => {
    try {
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: 1.00 }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        alert('✅ Stripe connection successful! Your keys are working.');
      } else {
        alert(`❌ Stripe connection failed: ${data.error}`);
      }
    } catch (error: any) {
      alert(`❌ Error testing connection: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
          Stripe Setup Guide
        </h1>
        
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h2 className="text-lg font-semibold text-blue-900 mb-2">Step 1: Get Your Stripe Keys</h2>
            <ol className="list-decimal list-inside space-y-1 text-blue-800">
              <li>Sign up for a <a href="https://stripe.com" target="_blank" rel="noopener noreferrer" className="underline">Stripe account</a></li>
              <li>Go to the Stripe Dashboard</li>
              <li>Navigate to Developers → API keys</li>
              <li>Copy your publishable key and secret key</li>
            </ol>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h2 className="text-lg font-semibold text-yellow-900 mb-2">Step 2: Create Environment File</h2>
            <p className="text-yellow-800 mb-3">
              Create a file named <code className="bg-yellow-100 px-2 py-1 rounded">.env.local</code> in your project root with the following content:
            </p>
            <pre className="bg-gray-800 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
{`# Stripe Configuration
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
STRIPE_SECRET_KEY=sk_test_your_secret_key_here`}
            </pre>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h2 className="text-lg font-semibold text-green-900 mb-2">Step 3: Test Your Setup</h2>
            <p className="text-green-800 mb-4">
              Once you've added your keys to the .env.local file, restart your development server and test the connection:
            </p>
            <button
              onClick={handleTestConnection}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Test Stripe Connection
            </button>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h2 className="text-lg font-semibold text-purple-900 mb-2">Step 4: Test Payment</h2>
            <p className="text-purple-800 mb-4">
              Use these test card numbers to test payments:
            </p>
            <div className="space-y-2 text-sm">
              <div><strong>Success:</strong> <code className="bg-purple-100 px-2 py-1 rounded">4242 4242 4242 4242</code></div>
              <div><strong>Decline:</strong> <code className="bg-purple-100 px-2 py-1 rounded">4000 0000 0000 0002</code></div>
              <div><strong>Requires Authentication:</strong> <code className="bg-purple-100 px-2 py-1 rounded">4000 0025 0000 3155</code></div>
            </div>
            <p className="text-purple-800 mt-2 text-sm">
              Expiry: Any future date | CVC: Any 3 digits | ZIP: Any 5 digits
            </p>
          </div>

          <div className="flex justify-center space-x-4">
            <Link
              href="/payment"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go to Payment Page
            </Link>
            <Link
              href="/"
              className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
