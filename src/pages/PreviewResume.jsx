import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { resumeService } from '../services/resume.service';
import { getTemplateById } from '../templates';
import { useAuth } from '../contexts/AuthContext';
import ResumePreviewPanel from '../components/ResumePreviewPanel';

const PreviewResume = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadResume = async () => {
      if (!user) {
        navigate('/login');
        return;
      }
      try {
        setLoading(true);
        const resumeData = await resumeService.getResumeById(id);
        if (resumeData.userId != user.id) {
          toast.error('You do not have permission to view this resume');
          navigate('/dashboard');
          return;
        }
        setResume(resumeData);
      } catch (error) {
        console.error('Error loading resume:', error);
        toast.error('Failed to load resume');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadResume();
  }, [id, navigate, user]);

  if (loading || !resume) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const template = getTemplateById(resume.templateId);
  const TemplateComponent = template.component;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-6xl mx-auto pb-10"
    >
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {resume.name || resume.data?.personalInfo?.fullName || 'Resume preview'}
        </h1>
        <div className="flex flex-wrap gap-3">
          <Link
            to={`/edit-resume/${id}`}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium"
          >
            Edit
          </Link>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 text-sm font-medium"
          >
            Back to dashboard
          </button>
        </div>
      </div>

      <ResumePreviewPanel
        containerId="resume-preview"
        minHeightClass="min-h-[calc(100dvh-11rem)]"
      >
        <TemplateComponent data={resume.data} />
      </ResumePreviewPanel>
    </motion.div>
  );
};

export default PreviewResume;
