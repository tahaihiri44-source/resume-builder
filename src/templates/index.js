import ModernProfessional from './ModernProfessional';
import CorporateModern from './CorporateModern';
import BusinessModern from './BusinessModern';
import SimpleElegant from './SimpleElegant';

// Curated templates: single-column friendly layouts that export cleanly to PDF
const templates = [
  {
    id: 1,
    name: 'Modern Professional',
    description: 'Classic single-column layout with clear sections',
    component: ModernProfessional,
    previewImage: '/images/templates/modern-professional.png',
    tags: ['professional', 'modern', 'pdf'],
    colors: {
      primary: '#1a73e8',
      secondary: '#4285f4',
      accent: '#fbbc04'
    }
  },
  {
    id: 8,
    name: 'Corporate Modern',
    description: 'Business-focused design with strong headings',
    component: CorporateModern,
    previewImage: '/images/templates/corporate-modern.png',
    tags: ['corporate', 'professional', 'pdf'],
    colors: {
      primary: '#0d47a1',
      secondary: '#1976d2',
      accent: '#bbdefb'
    }
  },
  {
    id: 12,
    name: 'Business Modern',
    description: 'Structured layout with accent header bar',
    component: BusinessModern,
    previewImage: '/images/templates/business-modern.png',
    tags: ['business', 'professional', 'pdf'],
    colors: {
      primary: '#1a237e',
      secondary: '#283593',
      accent: '#f5f5f5'
    }
  },
  {
    id: 13,
    name: 'Simple Elegant',
    description: 'Minimal typography, best for clean PDF output',
    component: SimpleElegant,
    previewImage: '/images/templates/simple-elegant.png',
    tags: ['simple', 'elegant', 'pdf'],
    colors: {
      primary: '#424242',
      secondary: '#fafafa',
      accent: '#9e9e9e'
    }
  }
];

const REMOVED_TEMPLATE_IDS = new Set([2, 3, 4, 5, 6, 7, 9, 10, 11, 14]);
const DEFAULT_TEMPLATE_ID = 1;

export const getAllTemplates = () => templates;

export const getTemplateById = (id) => {
  const numericId = Number(id);
  let template = templates.find((t) => t.id === numericId);

  if (!template) {
    if (REMOVED_TEMPLATE_IDS.has(numericId)) {
      template = templates.find((t) => t.id === DEFAULT_TEMPLATE_ID);
    } else {
      throw new Error(`Template with ID ${id} not found`);
    }
  }

  return template;
};

export default templates;
