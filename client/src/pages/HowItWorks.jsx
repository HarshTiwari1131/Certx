import React from 'react';
import { Upload, Shield, Download, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const HowItWorks = () => {
  const steps = [
    {
      icon: <CheckCircle className="w-12 h-12 text-primary-600" />,
      title: '1. Create Account',
      description: 'Sign up for free and verify your email to get started with CertX.',
    },
    {
      icon: <Upload className="w-12 h-12 text-primary-600" />,
      title: '2. Upload Certificates',
      description: 'Upload your certificates securely to the cloud. Supported formats: PDF, JPG, PNG.',
    },
    {
      icon: <Shield className="w-12 h-12 text-primary-600" />,
      title: '3. Generate QR Codes',
      description: 'Each certificate gets a unique QR code for instant verification.',
    },
    {
      icon: <Download className="w-12 h-12 text-primary-600" />,
      title: '4. Share & Verify',
      description: 'Download certificates with QR codes or verify any certificate using its unique ID.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-purple-50">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            How It Works
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            CertX makes certificate management simple, secure, and accessible. Follow these easy steps to get started.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {steps.map((step, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg p-8 text-center hover:shadow-xl transition-all">
              <div className="flex justify-center mb-4">
                {step.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
              <p className="text-gray-600">{step.description}</p>
            </div>
          ))}
        </div>

        {/* Features Section */}
        <div className="bg-white rounded-2xl shadow-xl p-12 mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
            Key Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-semibold text-primary-600 mb-3">🔒 Secure Storage</h3>
              <p className="text-gray-600">
                Your certificates are stored securely in the cloud with industry-standard encryption.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-primary-600 mb-3">⚡ Instant Verification</h3>
              <p className="text-gray-600">
                Verify any certificate in seconds using QR codes or certificate IDs.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-primary-600 mb-3">📱 Mobile Friendly</h3>
              <p className="text-gray-600">
                Access your certificates anytime, anywhere from any device.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Ready to Get Started?
          </h2>
          <Link
            to="/register"
            className="inline-block bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all"
          >
            Create Free Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;
