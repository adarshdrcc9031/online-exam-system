import { useState, useEffect } from 'react';
import { HiSearch, HiMail, HiCalendar, HiTrash, HiCheck, HiX } from 'react-icons/hi';
import authService from '../../services/authService';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const ManageExaminers = () => {
  const { user: currentUser } = useAuth();
  const [examiners, setExaminers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadExaminers();
  }, []);

  const loadExaminers = async () => {
    try {
      const res = await authService.getExaminers();
      setExaminers(res.data.data || []);
    } catch (error) {
      toast.error('Failed to load examiners');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await authService.updateStatus(id, !currentStatus);
      toast.success('Examiner status updated');
      loadExaminers();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this examiner?')) {
      return;
    }

    try {
      await authService.deleteUser(id);
      toast.success('Examiner deleted successfully');
      loadExaminers();
    } catch (error) {
      toast.error('Failed to delete examiner');
    }
  };

  const filteredExaminers = examiners.filter(ex =>
    ex.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ex.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Examiners</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          View and manage all registered examiners
        </p>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="relative">
          <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10 w-full"
          />
        </div>
      </div>

      {/* Examiners List */}
      {filteredExaminers.length > 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">#</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Name</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Email</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExaminers.map((ex, index) => (
                  <tr
                    key={ex._id}
                    className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                  >
                    <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                      {index + 1}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                          <span className="text-purple-600 dark:text-purple-400 font-semibold">
                            {ex.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {ex.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <HiMail className="w-4 h-4" />
                        {ex.email}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                       <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                         ex.isVerified 
                           ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                           : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                       }`}>
                         {ex.isVerified ? 'Verified' : 'Pending'}
                       </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center gap-2">
                        {currentUser?.role === 'admin' && (
                          <>
                            <button
                              onClick={() => handleToggleStatus(ex._id, ex.isVerified)}
                              className={`p-2 rounded-lg transition-colors ${
                                ex.isVerified 
                                  ? 'text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20' 
                                  : 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                              }`}
                              title={ex.isVerified ? 'Unverify Examiner' : 'Verify Examiner'}
                            >
                              {ex.isVerified ? <HiX className="w-5 h-5" /> : <HiCheck className="w-5 h-5" />}
                            </button>
                            <button
                              onClick={() => handleDelete(ex._id)}
                              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                              title="Delete Examiner"
                            >
                              <HiTrash className="w-5 h-5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-12 shadow-sm border border-gray-100 dark:border-gray-700 text-center">
          <p className="text-gray-500 dark:text-gray-400">
            {searchTerm ? 'No examiners match your search' : 'No examiners registered yet'}
          </p>
        </div>
      )}
    </div>
  );
};

export default ManageExaminers;
