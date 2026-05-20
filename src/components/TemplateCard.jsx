import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const TemplateCard = ({
  name,
  tagline = 'Clean layout · PDF-ready',
  accentColor = '#2563eb',
  href,
  buttonLabel = 'Use template',
  index = 0
}) => {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      whileHover={{ y: -4 }}
      className="group h-full"
    >
      <div className="h-full flex flex-col rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden">
        <div
          className="relative h-56 sm:h-64 px-8 pt-8 pb-6 flex items-end justify-center"
          style={{
            background: `linear-gradient(160deg, ${accentColor}18 0%, transparent 55%), linear-gradient(to bottom, #f8fafc, #ffffff)`
          }}
        >
          <div
            className="w-full max-w-[200px] sm:max-w-[220px] aspect-[210/297] bg-white rounded-sm shadow-lg border border-gray-200/80 flex flex-col p-4 group-hover:scale-[1.02] transition-transform duration-300"
            style={{ borderTopWidth: 4, borderTopColor: accentColor }}
          >
            <div className="h-2.5 w-4/5 rounded-sm mb-2" style={{ backgroundColor: accentColor }} />
            <div className="h-1.5 w-1/2 bg-gray-200 rounded-sm mb-4" />
            <div className="space-y-2 flex-1">
              <div className="h-1 w-full bg-gray-100 rounded-sm" />
              <div className="h-1 w-full bg-gray-100 rounded-sm" />
              <div className="h-1 w-11/12 bg-gray-100 rounded-sm" />
              <div className="h-1 w-full bg-gray-100 rounded-sm" />
              <div className="h-1 w-10/12 bg-gray-100 rounded-sm" />
            </div>
            <div className="mt-3 pt-3 border-t border-gray-100 space-y-1.5">
              <div className="h-1 w-full bg-gray-100 rounded-sm" />
              <div className="h-1 w-4/5 bg-gray-100 rounded-sm" />
            </div>
          </div>
        </div>

        <div className="flex flex-col flex-1 p-6 sm:p-7 border-t border-gray-100 dark:border-gray-700">
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
            {name}
          </h3>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            {tagline}
          </p>
          <Link
            to={href}
            className="mt-6 w-full inline-flex items-center justify-center px-6 py-3.5 text-base font-semibold text-white rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            style={{ backgroundColor: accentColor }}
            onMouseEnter={(e) => {
              e.currentTarget.style.filter = 'brightness(0.92)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.filter = 'none';
            }}
          >
            {buttonLabel}
          </Link>
        </div>
      </div>
    </motion.article>
  );
};

export default TemplateCard;
