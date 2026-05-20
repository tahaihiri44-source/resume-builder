import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaEye, FaFileAlt } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { resumeService } from '../services/resume.service';
import { templateService } from '../services/template.service';
import { toast } from 'react-hot-toast';
import { useSelector, useDispatch } from 'react-redux';
import { setResumes, deleteResume as deleteResumeAction } from '../store/slices/resumeSlice';
import { useTranslation } from 'react-i18next';

const Dashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { resumes: reduxResumes, loading: reduxLoading } = useSelector(state => state.resume);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deleteItemType, setDeleteItemType] = useState(null);

  // Filter resumes to only show those belonging to the current user
  const userResumes = reduxResumes.filter(resume => 
    user && resume.userId && (resume.userId === user.id || resume.userId === parseInt(user.id))
  );

  useEffect(() => {
    // Redirect to login if not authenticated
    if (!user) {
      toast.error(t('dashboard.mustBeLoggedIn'));
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        console.log('Fetching data for user:', user.id);
        
        const [resumesData, templatesData] = await Promise.all([
          resumeService.getUserResumes(),
          templateService.getAllTemplates()
        ]);
        
        console.log('Fetched resumes:', resumesData);
        // Filter again on the client side to be extra safe
        const filteredResumes = resumesData.filter(resume => 
          resume.userId === user.id || resume.userId === parseInt(user.id)
        );
        console.log('Filtered resumes for user ID:', user.id, filteredResumes);
        
        dispatch(setResumes(filteredResumes));
        setTemplates(templatesData);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error(t('dashboard.fetchError'));
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [dispatch, navigate, user, t]);

  const handleDeleteResume = async (id) => {
    try {
      await resumeService.deleteResume(id);
      dispatch(deleteResumeAction(id));
      toast.success(t('dashboard.resumeDeleted'));
      setDeleteConfirmId(null);
      setDeleteItemType(null);
    } catch (error) {
      console.error('Error deleting resume:', error);
      toast.error(t('dashboard.deleteError'));
    }
  };

  const getTemplateName = (templateId) => {
    const template = templates.find(t => t.id === templateId);
    return template ? template.name : 'Unknown Template';
  };

  const getTemplateColor = (templateId) => {
    const template = templates.find(t => t.id === templateId);
    return template?.metadata?.primaryColor || '#3B82F6';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Resumes Tab Content */}
        <div className="mb-8">
              <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {t('dashboard.myResumes')}
                </h1>
                <Link
                  to="/templates"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <FaPlus className="mr-2" />
                  {t('dashboard.createNewResume')}
                </Link>
              </div>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                {t('dashboard.manageResumes')}
              </p>
            </div>

            {loading || reduxLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : userResumes.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-10 text-center">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  {t('dashboard.noResumesYet')}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {t('dashboard.getStartedResume')}
                </p>
                <Link
                  to="/templates"
                  className="inline-flex items-center px-6 py-3 bg-blue-600 border border-transparent rounded-md font-semibold text-white hover:bg-blue-700"
                >
                  <FaPlus className="mr-2" />
                  {t('dashboard.createResume')}
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {userResumes.map(resume => (
                  <motion.div 
                    key={resume.id} 
                    className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden transition-all duration-200 hover:shadow-lg border border-gray-100 dark:border-gray-700"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Card Header with Template Color Accent */}
                    <div 
                      className="h-2 w-full"
                      style={{
                        backgroundColor: getTemplateColor(resume.templateId) || '#3B82F6'
                      }}
                    ></div>
                    
                    <div className="p-5">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                        {resume.name || resume.data?.personalInfo?.fullName || 'Untitled Resume'}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {getTemplateName(resume.templateId)}
                      </p>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-3">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/edit-resume/${resume.id}`}
                          state={{ from: '/dashboard' }}
                          className="inline-flex items-center px-2.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors"
                        >
                          <FaEdit className="mr-1.5" />
                          {t('common.edit')}
                        </Link>
                        <Link
                          to={`/preview-resume/${resume.id}`}
                          className="inline-flex items-center px-2.5 py-1.5 text-xs font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 dark:text-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded transition-colors"
                        >
                          <FaEye className="mr-1.5" />
                          {t('common.preview')}
                        </Link>
                        <button
                          onClick={() => {
                            setDeleteConfirmId(resume.id);
                            setDeleteItemType('resume');
                          }}
                          className="inline-flex items-center px-2.5 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded transition-colors"
                        >
                          <FaTrash className="mr-1.5" />
                          {t('common.delete')}
                        </button>
                      </div>
                      
                      {/* Delete Confirmation UI */}
                      {deleteConfirmId === resume.id && (
                        <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded flex items-center justify-between">
                          <p className="text-xs text-red-700 dark:text-red-400">
                            {t('dashboard.confirmDelete')}
                          </p>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleDeleteResume(resume.id)}
                              className="text-xs px-2 py-1 bg-red-600 text-white rounded-sm hover:bg-red-700"
                            >
                              {t('common.yes')}
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="text-xs px-2 py-1 bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-sm hover:bg-gray-400 dark:hover:bg-gray-600"
                            >
                              {t('common.no')}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
      </div>
    </motion.div>
  );
};

export default Dashboard;