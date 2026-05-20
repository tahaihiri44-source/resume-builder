import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaRegFileAlt, FaUserTie, FaDownload, FaEnvelope } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: <FaRegFileAlt className="h-6 w-6 text-blue-600" />,
      title: 'PDF-ready templates',
      description: 'Clean layouts that export well to PDF and look professional on screen.'
    },
    {
      icon: <FaUserTie className="h-6 w-6 text-blue-600" />,
      title: 'Easy editor',
      description: 'Fill in your details with a simple form and see a live preview as you go.'
    },
    {
      icon: <FaDownload className="h-6 w-6 text-blue-600" />,
      title: 'Export to PDF',
      description: 'Download your finished resume in one click.'
    }
  ];

  const paths = [
    {
      title: 'Resume',
      description: 'Pick a template and build your CV in minutes.',
      href: isAuthenticated ? '/templates' : '/templates',
      cta: 'Browse resume templates'
    }
  ];

  return (
    <div className="pb-16">
      {/* Hero */}
      <section className="pt-12 pb-16 sm:pt-16 sm:pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-6">
              Free resume builder
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight mb-6 leading-tight">
              Build a resume that gets read
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed mb-10">
              Simple templates, a clear editor, and PDF export — everything you need to apply with confidence.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to={isAuthenticated ? '/dashboard' : '/templates'}
                className="px-8 py-3.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-md"
              >
                {isAuthenticated ? 'My dashboard' : 'Get started'}
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/register"
                  className="px-8 py-3.5 bg-white text-gray-800 font-semibold rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  Create account
                </Link>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-16 flex justify-center"
          >
            <div
              className="w-full max-w-[220px] aspect-[210/297] bg-white rounded-sm shadow-xl border border-gray-200 p-5 text-left"
              style={{ borderTopWidth: 4, borderTopColor: '#2563eb' }}
            >
              <div className="h-3 w-4/5 rounded-sm bg-blue-600 mb-2" />
              <div className="h-2 w-1/2 bg-gray-200 rounded-sm mb-5" />
              <div className="space-y-2">
                <div className="h-1.5 w-full bg-gray-100 rounded-sm" />
                <div className="h-1.5 w-full bg-gray-100 rounded-sm" />
                <div className="h-1.5 w-11/12 bg-gray-100 rounded-sm" />
                <div className="h-1.5 w-full bg-gray-100 rounded-sm" />
              </div>
              <div className="mt-6 pt-4 border-t border-gray-100 space-y-2">
                <div className="h-1.5 w-full bg-gray-100 rounded-sm" />
                <div className="h-1.5 w-4/5 bg-gray-100 rounded-sm" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Start here */}
      <section className="py-14 bg-gray-50 border-y border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-10">
            Start here
          </h2>
          <div className="flex justify-center">
            {paths.map((path, index) => (
              <motion.div
                key={path.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm hover:shadow-md transition-shadow max-w-md w-full"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-2">{path.title}</h3>
                <p className="text-gray-600 mb-6">{path.description}</p>
                <Link
                  to={path.href}
                  className="inline-flex items-center justify-center w-full px-6 py-3.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
                >
                  {path.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
              Why use ResumeBuilder
            </h2>
            <p className="text-gray-600 max-w-xl mx-auto">
              Focused tools — no clutter, just templates, editing, and export.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index }}
                className="flex gap-4 p-6 rounded-2xl border border-gray-200 bg-white"
              >
                <div className="shrink-0 w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{feature.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
            Ready to build your resume?
          </h2>
          <p className="text-gray-600 mb-8">
            Choose a template and start editing in minutes.
          </p>
          <Link
            to="/templates"
            className="inline-flex px-8 py-3.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
          >
            View templates
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
