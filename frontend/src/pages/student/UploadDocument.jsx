import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { documentAPI } from '../../services/api';
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';

const UploadDocument = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
      setError('');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedFile) {
      setError('Please select a file');
      return;
    }

    if (!formData.title.trim()) {
      setError('Please enter a document title');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');

    try {
      const fileBuffer = await convertFileToBase64(selectedFile);
      
      const uploadData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        fileBuffer,
        fileName: selectedFile.name,
        mimeType: selectedFile.type
      };

      const response = await documentAPI.upload(uploadData);
      
      if (response.data.success) {
        setSuccess('Document uploaded successfully!');
        setFormData({ title: '', description: '' });
        setSelectedFile(null);
        
        // Reset file input
        const fileInput = document.getElementById('file-input');
        if (fileInput) fileInput.value = '';

        // Redirect to documents after 2 seconds
        setTimeout(() => {
          navigate('/student/documents');
        }, 2000);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Upload failed';
      setError(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Upload Document</h1>
            <p className="mt-2 text-gray-600">
              Upload your document to secure it with blockchain technology
            </p>
          </div>

          <div className="max-w-2xl">
            <div className="bg-white rounded-lg shadow-md p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* File Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Document
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    <input
                      id="file-input"
                      type="file"
                      onChange={handleFileSelect}
                      className="hidden"
                      accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                    />
                    
                    {selectedFile ? (
                      <div className="flex items-center justify-center space-x-3">
                        <FileText className="w-8 h-8 text-primary-600" />
                        <div className="text-left">
                          <p className="font-medium text-gray-900">{selectedFile.name}</p>
                          <p className="text-sm text-gray-500">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-gray-600 mb-2">
                          Click to upload or drag and drop
                        </p>
                        <p className="text-sm text-gray-500">
                          PDF, DOC, DOCX, TXT, JPG, PNG (max 10MB)
                        </p>
                      </div>
                    )}
                    
                    <button
                      type="button"
                      onClick={() => document.getElementById('file-input').click()}
                      className="mt-4 btn btn-secondary"
                    >
                      {selectedFile ? 'Change File' : 'Select File'}
                    </button>
                  </div>
                </div>

                {/* Document Title */}
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    Document Title *
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="input"
                    placeholder="Enter document title"
                    required
                  />
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="input"
                    placeholder="Enter document description (optional)"
                  />
                </div>

                {/* Error/Success Messages */}
                {error && (
                  <div className="flex items-center p-4 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-red-600 mr-3" />
                    <p className="text-red-600">{error}</p>
                  </div>
                )}

                {success && (
                  <div className="flex items-center p-4 bg-green-50 border border-green-200 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
                    <p className="text-green-600">{success}</p>
                  </div>
                )}

                {/* Submit Button */}
                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => navigate('/student/documents')}
                    className="btn btn-secondary"
                    disabled={uploading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={uploading || !selectedFile || !formData.title.trim()}
                  >
                    {uploading ? 'Uploading...' : 'Upload Document'}
                  </button>
                </div>
              </form>
            </div>

            {/* Upload Information */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="font-semibold text-blue-900 mb-3">How it works</h3>
              <ol className="space-y-2 text-sm text-blue-800">
                <li>1. Your document is uploaded to IPFS for decentralized storage</li>
                <li>2. A unique SHA-256 hash is generated for your document</li>
                <li>3. The hash is stored on the blockchain for immutability</li>
                <li>4. You can share the document with verifiers for authentication</li>
              </ol>
            </div>
        </div>
    </div>
  );
};

export default UploadDocument;
