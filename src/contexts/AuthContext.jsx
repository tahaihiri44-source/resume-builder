import React, { createContext, useState, useEffect, useContext } from 'react';
import { authService } from '../services/auth.service';
import { toast } from 'react-hot-toast';

// Create the context
const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => useContext(AuthContext);

// Provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if the user is authenticated on initial load
  useEffect(() => {
    const checkAuthState = async () => {
      try {
        setLoading(true);
        if (authService.isAuthenticated()) {
          const userData = await authService.getCurrentUser();
          setUser(userData);
        }
      } catch (err) {
        console.error('Auth state error:', err);
        setError('Failed to load user data');
      } finally {
        setLoading(false);
      }
    };

    checkAuthState();
  }, []);

  // Login function
  const login = async (credentials) => {
    try {
      setLoading(true);
      const userData = await authService.login(credentials);
      setUser(userData);
      toast.success('Logged in successfully');
      return userData;
    } catch (err) {
      setError(err.message || 'Login failed');
      toast.error(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      setLoading(true);
      const newUser = await authService.register(userData);
      setUser(newUser);
      toast.success('Account created successfully');
      return newUser;
    } catch (err) {
      setError(err.message || 'Registration failed');
      toast.error(err.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    authService.logout();
    setUser(null);
    toast.success('Logged out successfully');
  };

  const updateProfile = async (profileData) => {
    if (!user?.id) throw new Error('Not authenticated');
    try {
      setLoading(true);
      const updated = await authService.updateProfile(user.id, profileData);
      setUser(updated);
      toast.success('Profile updated');
      return updated;
    } catch (err) {
      const msg = err.message || 'Failed to update profile';
      setError(msg);
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!user?.id) throw new Error('Not authenticated');
    try {
      setLoading(true);
      await authService.changePassword(user.id, currentPassword, newPassword);
      toast.success('Password updated');
    } catch (err) {
      const msg = err.message || 'Failed to update password';
      setError(msg);
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteAccount = async () => {
    if (!user?.id) throw new Error('Not authenticated');
    try {
      setLoading(true);
      await authService.deleteAccount(user.id);
      setUser(null);
      toast.success('Account deleted');
    } catch (err) {
      const msg = err.message || 'Failed to delete account';
      setError(msg);
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Clear error
  const clearError = () => setError(null);

  // Value object to be provided by the context
  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    deleteAccount,
    clearError,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext; 