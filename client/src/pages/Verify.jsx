import React, { useState } from 'react';
import { Search, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { verificationAPI } from '../services/api';
import Loader from '../components/common/Loader';

const Verify = () => {
  const [certificateId, setCertificateId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await verificationAPI.verifyById({ certificateId });
      setResult(response.data);
    } catch (error) {
      setResult({
        success: false,
        verified: false,
        message: error.response?.data?.message || 'Verification failed',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Verify Certificate
          </h1>
          <p className="text-xl text-gray-600">
            Enter the certificate ID to verify its authenticity
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <form onSubmit={handleVerify} className="mb-8">
            <div className="flex gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  value={certificateId}
                  onChange={(e) => setCertificateId(e.target.value)}
                  placeholder="Enter Certificate ID (e.g., CERT-ORG-2024-0001)"
                  className="input-field"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex items-center"
              >
                {loading ? (
                  <Loader size="small" />
                ) : (
                  <>
                    <Search className="mr-2 h-5 w-5" />
                    Verify
                  </>
                )}
              </button>
            </div>
          </form>

          {result && (
            <div className="mt-8">
              {result.verified && !result.revoked ? (
                <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6">
                  <div className="flex items-center mb-4">
                    <CheckCircle className="h-12 w-12 text-green-600 mr-4" />
                    <div>
                      <h3 className="text-2xl font-bold text-green-900">
                        Certificate Verified ✓
                      </h3>
                      <p className="text-green-700">This certificate is authentic and valid</p>
                    </div>
                  </div>

                  {result.data?.certificate && (
                    <div className="mt-6 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600 font-medium">Certificate ID</p>
                          <p className="text-gray-900 font-semibold">{result.data.certificate.certificateId}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 font-medium">Recipient Name</p>
                          <p className="text-gray-900 font-semibold">{result.data.certificate.recipientName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 font-medium">Course/Program</p>
                          <p className="text-gray-900 font-semibold">{result.data.certificate.courseName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 font-medium">Organization</p>
                          <p className="text-gray-900 font-semibold">{result.data.certificate.organization?.name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 font-medium">Issue Date</p>
                          <p className="text-gray-900 font-semibold">
                            {new Date(result.data.certificate.issueDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 font-medium">Verification Count</p>
                          <p className="text-gray-900 font-semibold">{result.data.certificate.verificationCount}</p>
                        </div>
                      </div>

                      {result.data.certificate.certificateImage && (
                        <div className="mt-6">
                          <img
                            src={result.data.certificate.certificateImage}
                            alt="Certificate"
                            className="w-full rounded-lg shadow-lg"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : result.revoked ? (
                <div className="bg-yellow-50 border-2 border-yellow-500 rounded-lg p-6">
                  <div className="flex items-center">
                    <AlertCircle className="h-12 w-12 text-yellow-600 mr-4" />
                    <div>
                      <h3 className="text-2xl font-bold text-yellow-900">
                        Certificate Revoked
                      </h3>
                      <p className="text-yellow-700">{result.message}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-red-50 border-2 border-red-500 rounded-lg p-6">
                  <div className="flex items-center">
                    <XCircle className="h-12 w-12 text-red-600 mr-4" />
                    <div>
                      <h3 className="text-2xl font-bold text-red-900">
                        Certificate Not Found
                      </h3>
                      <p className="text-red-700">{result.message}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Information Section */}
        <div className="bg-white rounded-xl shadow-md p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            How to Verify?
          </h3>
          <div className="space-y-3 text-gray-700">
            <p>✓ Enter the certificate ID found on your certificate</p>
            <p>✓ Scan the QR code on the certificate (coming soon)</p>
            <p>✓ Upload an image of the certificate (coming soon)</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Verify;
