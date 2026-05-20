import axios from 'axios';
import getApiUrl from '../utils/apiConfig';

const API_URL = getApiUrl();

const emptyResumeData = () => ({
  personalInfo: {},
  summary: '',
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: []
});

/** Ensures resume content lives under `data` (fixes legacy flat saves from CreateResume). */
export const normalizeResume = (resume) => {
  if (!resume) return null;

  const nested = resume.data && typeof resume.data === 'object';
  const flatHasContent =
    resume.personalInfo !== undefined ||
    resume.experience !== undefined ||
    resume.education !== undefined;

  if (nested) {
    return {
      ...resume,
      name: resume.name || resume.data.personalInfo?.fullName || 'Untitled Resume',
      data: {
        ...emptyResumeData(),
        ...resume.data,
        personalInfo: { ...emptyResumeData().personalInfo, ...resume.data.personalInfo }
      }
    };
  }

  if (flatHasContent) {
    const {
      personalInfo,
      summary,
      experience,
      education,
      skills,
      projects,
      certifications,
      ...meta
    } = resume;

    const data = {
      personalInfo: personalInfo || {},
      summary: summary || '',
      experience: experience || [],
      education: education || [],
      skills: skills || [],
      projects: projects || [],
      certifications: certifications || []
    };

    return {
      ...meta,
      name: resume.name || data.personalInfo?.fullName || 'Untitled Resume',
      data
    };
  }

  return {
    ...resume,
    name: resume.name || 'Untitled Resume',
    data: resume.data || emptyResumeData()
  };
};

// Helper function to get the current user ID
const getUserId = () => {
  const userJson = localStorage.getItem('user');
  if (!userJson) return null;
  
  try {
    const user = JSON.parse(userJson);
    return user.id;
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
};

export const resumeService = {
  // Get all resumes for current user
  getUserResumes: async () => {
    try {
      const userId = getUserId();
      
      if (!userId) {
        throw new Error('User not authenticated');
      }
      
      console.log('Fetching resumes for user ID:', userId);
      // Explicitly convert user ID to string to ensure correct comparison
      const { data } = await axios.get(`${API_URL}/resumes?userId=${userId}&_sort=updatedAt&_order=desc`);
      console.log('Fetched resumes:', data);
      
      // Double-check filter on client side just to be extra safe
      const filteredResumes = data
        .filter(resume => resume.userId == userId)
        .map(normalizeResume);
      console.log('Client-side filtered resumes:', filteredResumes);
      
      return filteredResumes;
    } catch (error) {
      console.error('Error fetching resumes:', error);
      throw error;
    }
  },

  // Get single resume by ID
  getResumeById: async (id) => {
    try {
      // First check if this resume exists in localStorage (for AI-generated resumes)
      const localResumes = localStorage.getItem('resumes');
      if (localResumes) {
        try {
          const parsedResumes = JSON.parse(localResumes);
          const localResume = parsedResumes.find(resume => resume.id === id || resume.id === String(id));
          
          if (localResume) {
            console.log('Found resume in localStorage:', localResume);
            return normalizeResume(localResume);
          }
        } catch (e) {
          console.error('Error parsing local resumes:', e);
        }
      }
      
      // Also check for individual resume storage (newer format)
      const individualResume = localStorage.getItem(`resume_${id}`);
      if (individualResume) {
        try {
          const parsedResume = JSON.parse(individualResume);
          console.log('Found individual resume in localStorage:', parsedResume);
          return normalizeResume(parsedResume);
        } catch (e) {
          console.error('Error parsing individual resume:', e);
        }
      }

      console.log('Resume not found in localStorage, trying API for ID:', id);
      const userId = getUserId();

      try {
        const { data } = await axios.get(`${API_URL}/resumes/${id}`);
        if (userId && data.userId != userId) {
          throw new Error('You do not have permission to access this resume');
        }
        return normalizeResume(data);
      } catch (directError) {
        if (userId) {
          const { data: userResumes } = await axios.get(`${API_URL}/resumes?userId=${userId}`);
          const match = userResumes.find((r) => r.id == id);
          if (match) {
            return normalizeResume(match);
          }
        }
        throw directError;
      }
    } catch (error) {
      console.error(`Error fetching resume with ID ${id}:`, error);

      try {
        const currentEditingResume = sessionStorage.getItem('currentEditingResume');
        if (currentEditingResume) {
          const parsedResume = JSON.parse(currentEditingResume);
          if (parsedResume.id == id) {
            console.log('Found resume in sessionStorage:', parsedResume);
            return normalizeResume(parsedResume);
          }
        }
      } catch (e) {
        console.error('Error checking sessionStorage:', e);
      }

      throw error;
    }
  },

  // Create new resume
  createResume: async (resumeData) => {
    try {
      // Ensure userId is set to the current user
      const userId = getUserId();
      
      if (!userId) {
        throw new Error('User not authenticated');
      }
      
      console.log('Creating resume for user ID:', userId);

      const normalized = normalizeResume(resumeData);
      const payload = {
        name: normalized.name,
        templateId: normalized.templateId,
        userId: Number(userId) || userId,
        data: normalized.data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        versions: [
          {
            data: normalized.data,
            timestamp: new Date().toISOString(),
            version: 1
          }
        ]
      };

      console.log('Creating new resume with data:', payload);
      const { data } = await axios.post(`${API_URL}/resumes`, payload);
      console.log('Created resume:', data);
      return normalizeResume(data);
    } catch (error) {
      console.error('Error creating resume:', error);
      throw error;
    }
  },

  // Update resume
  updateResume: async (id, resumeData) => {
    try {
      const normalized = normalizeResume(resumeData);
      const { data: currentResume } = await axios.get(`${API_URL}/resumes/${id}`);

      const newVersion = {
        data: normalized.data,
        timestamp: new Date().toISOString(),
        version: (currentResume.versions || []).length + 1
      };

      const updatedResume = {
        id: currentResume.id,
        name: normalized.name,
        templateId: normalized.templateId ?? currentResume.templateId,
        userId: currentResume.userId,
        data: normalized.data,
        createdAt: currentResume.createdAt,
        updatedAt: new Date().toISOString(),
        versions: [...(currentResume.versions || []), newVersion]
      };

      const { data } = await axios.put(`${API_URL}/resumes/${id}`, updatedResume);
      return normalizeResume(data);
    } catch (error) {
      console.error(`Error updating resume with ID ${id}:`, error);
      throw error;
    }
  },

  // Delete resume
  deleteResume: async (id) => {
    try {
      await axios.delete(`${API_URL}/resumes/${id}`);
      return true;
    } catch (error) {
      console.error(`Error deleting resume with ID ${id}:`, error);
      throw error;
    }
  },
  
  // Get a specific version of a resume
  getResumeVersion: async (id, versionNumber) => {
    try {
      const { data } = await axios.get(`${API_URL}/resumes/${id}`);
      
      if (!data.versions || !data.versions.length) {
        throw new Error('No versions found for this resume');
      }
      
      const version = data.versions.find(v => v.version === versionNumber);
      if (!version) {
        throw new Error(`Version ${versionNumber} not found`);
      }
      
      return version.data;
    } catch (error) {
      console.error(`Error fetching version ${versionNumber} of resume ${id}:`, error);
      throw error;
    }
  },
  
  // Generate a shareable link
  generateShareableLink: async (id) => {
    try {
      // Generate a random token
      const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      
      // Store in the API
      await axios.post(`${API_URL}/sharedResumes`, {
        resumeId: id,
        shareToken: token,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days expiry
      });
      
      // Return the shareable URL
      return `${window.location.origin}/view/${token}`;
    } catch (error) {
      console.error(`Error generating shareable link for resume ${id}:`, error);
      throw error;
    }
  },
  
  // Get resume by share token
  getResumeByShareToken: async (token) => {
    try {
      // First get the shared record
      const { data: sharedData } = await axios.get(`${API_URL}/sharedResumes?shareToken=${token}`);
      
      if (!sharedData || !sharedData.length) {
        throw new Error('Shared resume not found');
      }
      
      const shared = sharedData[0];
      
      // Check if expired
      if (new Date(shared.expiresAt) < new Date()) {
        throw new Error('Shared resume link has expired');
      }
      
      // Get the actual resume
      const { data: resume } = await axios.get(`${API_URL}/resumes/${shared.resumeId}`);
      return resume;
    } catch (error) {
      console.error(`Error fetching resume by share token ${token}:`, error);
      throw error;
    }
  }
};

export default resumeService;