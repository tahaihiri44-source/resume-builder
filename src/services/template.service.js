import templates, { getTemplateById as getTemplate, getAllTemplates as getAll } from '../templates';
import getApiUrl from '../utils/apiConfig';

const API_URL = getApiUrl();

export const templateService = {
  // Get all templates
  getAllTemplates: async () => {
    try {
      // Return templates from our local templates directory
      return getAll();
    } catch (error) {
      console.error('Error fetching templates:', error);
      throw error;
    }
  },

  // Get a single template by ID
  getTemplateById: async (id) => {
    try {
      // Return template from our local templates directory
      return getTemplate(id);
    } catch (error) {
      console.error(`Error fetching template with ID ${id}:`, error);
      throw error;
    }
  },
  
  // Get templates by category (use tag property instead of category)
  getTemplatesByCategory: async (category) => {
    try {
      // Filter templates by tag
      return getAll().filter(template => 
        template.tags && template.tags.includes(category.toLowerCase())
      );
    } catch (error) {
      console.error(`Error fetching templates in category ${category}:`, error);
      throw error;
    }
  },
  
  // Get templates by premium status (we don't have this distinction yet)
  getTemplatesByPremium: async (isPremium) => {
    try {
      // For now, return all templates 
      // This would be updated if we implemented premium templates
      return getAll();
    } catch (error) {
      console.error(`Error fetching ${isPremium ? 'premium' : 'free'} templates:`, error);
      throw error;
    }
  },

  getDefaultTemplate() {
    // Return the first template as default
    return getAll()[0];
  }
};

export default templateService;