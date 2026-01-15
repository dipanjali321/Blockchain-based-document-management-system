import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { authService } from '../../services/authService';
import { formatDate, truncateText } from '../../utils/helpers';
import { Activity, Filter } from 'lucide-react';

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchActivityLogs();
  }, []);

  const fetchActivityLogs = async () => {
    try {
      // This would be implemented in the backend
      const mockLogs = [
        {
          id: 1,
          action: 'DOCUMENT_UPLOADED',
          resource: 'document',
          details: { documentTitle: 'Certificate.pdf' },
          timestamp: new Date().toISOString(),
          ipAddress: '192.168.1.1'
        },
        {
          id: 2,
          action: 'DOCUMENT_SHARED',
          resource: 'document',
          details: { 
            documentId: 'doc123',
            sharedWith: '0x1234...5678'
          },
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          ipAddress: '192.168.1.1'
        }
      ];
      setLogs(mockLogs);
    } catch (error) {
      console.error('Failed to fetch activity logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => {
    if (filter === 'all') return true;
    return log.action === filter;
  });

  const getActionColor = (action) => {
    switch (action) {
      case 'DOCUMENT_UPLOADED':
        return 'bg-blue-100 text-blue-800';
      case 'DOCUMENT_SHARED':
        return 'bg-green-100 text-green-800';
      case 'DOCUMENT_VERIFIED':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'DOCUMENT_UPLOADED':
        return '📤';
      case 'DOCUMENT_SHARED':
        return '🔗';
      case 'DOCUMENT_VERIFIED':
        return '✅';
      default:
        return '📄';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <div className="flex-1 p-8">
            <div className="text-center">Loading activity logs...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <div className="flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Activity Logs</h1>
            <p className="mt-2 text-gray-600">
              Track your document activities and system interactions
            </p>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <div className="flex items-center space-x-4">
              <Filter className="w-5 h-5 text-gray-500" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">All Activities</option>
                <option value="DOCUMENT_UPLOADED">Document Uploads</option>
                <option value="DOCUMENT_SHARED">Document Sharing</option>
                <option value="DOCUMENT_VERIFIED">Document Verifications</option>
              </select>
            </div>
          </div>

          {/* Activity Table */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Timestamp
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Action
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      IP Address
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(log.timestamp)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span className={`px-2 py-1 text-xs rounded-full ${getActionColor(log.action)}`}>
                            {getActionIcon(log.action)} {log.action.replace(/_/g, ' ')}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <div className="max-w-xs">
                          {log.details && (
                            <div>
                              {Object.entries(log.details).map(([key, value]) => (
                                <div key={key} className="text-xs">
                                  <span className="font-medium">{key}:</span> {truncateText(String(value), 30)}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {log.ipAddress}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {filteredLogs.length === 0 && (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No activity found</h3>
              <p className="text-gray-600">
                {filter === 'all' 
                  ? 'No activity recorded yet.'
                  : `No ${filter.replace(/_/g, ' ').toLowerCase()} activities found.`
                }
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityLogs;
