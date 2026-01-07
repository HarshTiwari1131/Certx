import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-primary-600">404</h1>
        <h2 className="text-3xl font-bold text-gray-900 mt-4 mb-2">
          Page Not Found
        </h2>
        <p className="text-gray-600 mb-8">
          The page you're looking for doesn't exist.
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/" className="btn-primary flex items-center">
            <Home className="mr-2 h-5 w-5" />
            Go Home
          </Link>
          <Link to="/verify" className="btn-secondary flex items-center">
            <Search className="mr-2 h-5 w-5" />
            Verify Certificate
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
