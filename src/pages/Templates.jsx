import React from 'react';
import { motion } from 'framer-motion';
import templates from '../templates';
import TemplateCard from '../components/TemplateCard';

const Templates = () => {
  return (
    <div className="min-h-screen pb-16">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-14"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-sm font-medium mb-4">
            PDF-optimized layouts
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4 tracking-tight">
            Resume Templates
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Four simple, professional designs built to look sharp on screen and export cleanly to PDF.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {templates.map((template, index) => (
            <TemplateCard
              key={template.id}
              name={template.name}
              tagline={template.description}
              accentColor={template.colors?.primary}
              href={`/create-resume/${template.id}`}
              index={index}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Templates;
