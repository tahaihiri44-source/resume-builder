import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import { Provider } from 'react-redux';
import { store } from './store';

// Context Providers
import { AuthProvider } from './contexts/AuthContext';

// Layout Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Page Components
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreateResume from './pages/CreateResume';
import EditResume from './pages/EditResume';
import PreviewResume from './pages/PreviewResume';
import NotFound from './pages/NotFound';
import Templates from './pages/Templates';
import ViewSharedResume from './pages/ViewSharedResume';
import AIAssistantPage from './pages/AIAssistantPage';
import AIResumeInterview from './pages/AIResumeInterview';
import Settings from './pages/Settings';

// Protected Route Component
import PrivateRoute from './components/PrivateRoute';

function App() {
  return (
    <Provider store={store}>
      <AuthProvider>
          <Router>
            <div className="min-h-screen bg-gray-50">
              <Toaster position="top-center" />
              <Navbar />
              <main className="container mx-auto px-4 py-8">
                <AnimatePresence mode="wait">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/templates" element={<Templates />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/view/:shareToken" element={<ViewSharedResume />} />
                    <Route path="/ai-assistant" element={<AIAssistantPage />} />
                    <Route path="/ai-interview" element={<AIResumeInterview />} />
                    
                    {/* Protected Routes */}
                    <Route
                      path="/create-resume/:templateId"
                      element={
                        <PrivateRoute>
                          <CreateResume />
                        </PrivateRoute>
                      }
                    />
                    <Route
                      path="/dashboard"
                      element={
                        <PrivateRoute>
                          <Dashboard />
                        </PrivateRoute>
                      }
                    />
                    <Route
                      path="/edit-resume/:id"
                      element={
                        <PrivateRoute>
                          <EditResume />
                        </PrivateRoute>
                      }
                    />
                    <Route
                      path="/preview-resume/:id"
                      element={
                        <PrivateRoute>
                          <PreviewResume />
                        </PrivateRoute>
                      }
                    />
                    <Route
                      path="/settings"
                      element={
                        <PrivateRoute>
                          <Settings />
                        </PrivateRoute>
                      }
                    />
                    
                    {/* Redirect legacy routes if any */}
                    <Route path="/create/:templateId" element={<Navigate to="/create-resume/:templateId" replace />} />
                    
                    {/* 404 route */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </AnimatePresence>
              </main>
              <Footer />
            </div>
          </Router>
      </AuthProvider>
    </Provider>
  );
}

export default App;
