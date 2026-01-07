import React from 'react';
import { Shield, Users, Globe, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            About CertX
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Your trusted platform for secure certificate storage, generation, and verification. 
            Making certificate management simple and accessible for everyone.
          </p>
        </div>

        {/* Mission Section */}
        <div className="bg-white rounded-2xl shadow-xl p-12 mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
            Our Mission
          </h2>
          <p className="text-lg text-gray-700 text-center max-w-3xl mx-auto leading-relaxed">
            We believe that managing certificates should be easy, secure, and accessible. 
            CertX was built to empower individuals and organizations with a modern solution 
            for storing, generating, and verifying certificates in the digital age.
          </p>
        </div>

        {/* Values */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="flex justify-center mb-4">
              <Shield className="w-12 h-12 text-primary-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Security First</h3>
            <p className="text-gray-600">
              Your data is protected with industry-leading security standards.
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="flex justify-center mb-4">
              <Users className="w-12 h-12 text-primary-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">User-Centric</h3>
            <p className="text-gray-600">
              Designed with simplicity and ease of use at the core.
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="flex justify-center mb-4">
              <Globe className="w-12 h-12 text-primary-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Accessible</h3>
            <p className="text-gray-600">
              Access your certificates anytime, anywhere, on any device.
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="flex justify-center mb-4">
              <Award className="w-12 h-12 text-primary-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Reliable</h3>
            <p className="text-gray-600">
              Built on robust cloud infrastructure for 99.9% uptime.
            </p>
          </div>
        </div>

        {/* Technology Section */}
        <div className="bg-white rounded-2xl shadow-xl p-12 mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
            Technology Stack
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <p className="text-4xl mb-2">⚛️</p>
              <p className="font-semibold text-gray-700">React</p>
            </div>
            <div>
              <p className="text-4xl mb-2">🟢</p>
              <p className="font-semibold text-gray-700">Node.js</p>
            </div>
            <div>
              <p className="text-4xl mb-2">🍃</p>
              <p className="font-semibold text-gray-700">MongoDB</p>
            </div>
            <div>
              <p className="text-4xl mb-2">☁️</p>
              <p className="font-semibold text-gray-700">Cloudinary</p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Join Thousands of Users
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Start managing your certificates with CertX today
          </p>
          <Link
            to="/register"
            className="inline-block bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all"
          >
            Get Started Free
          </Link>
        </div>
      </div>
    </div>
  );
};

export default About;
