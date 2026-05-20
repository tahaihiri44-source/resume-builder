import axios from 'axios';
import getApiUrl from '../utils/apiConfig';

const API_URL = getApiUrl();

// Detect if we're running on GitHub Pages
const isGitHubPages = window.location.hostname.includes('github.io');

// Helper to manage the JWT token
const TokenService = {
  getToken: () => localStorage.getItem('jwt_token'),
  setToken: (token) => localStorage.setItem('jwt_token', token),
  removeToken: () => localStorage.removeItem('jwt_token'),
  setUser: (user) => localStorage.setItem('user', JSON.stringify(user)),
  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
  removeUser: () => localStorage.removeItem('user')
};

// GitHub Pages: users stored in localStorage (API is read-only on static deploy)
const GitHubPagesStorage = {
  getUsers: () => {
    const users = localStorage.getItem('gh_pages_users');
    if (!users) {
      return [];
    }
    return JSON.parse(users);
  },
  saveUser: (user) => {
    const users = GitHubPagesStorage.getUsers();
    users.push(user);
    localStorage.setItem('gh_pages_users', JSON.stringify(users));
    return user;
  },
  findUserByEmail: (email) => {
    const users = GitHubPagesStorage.getUsers();
    return users.find(user => user.email === email);
  },
  updateUser: (userId, updates) => {
    const users = GitHubPagesStorage.getUsers();
    const index = users.findIndex(u => String(u.id) === String(userId));
    if (index === -1) {
      throw { message: 'User not found' };
    }
    users[index] = { ...users[index], ...updates };
    localStorage.setItem('gh_pages_users', JSON.stringify(users));
    return users[index];
  },
  deleteUser: (userId) => {
    const users = GitHubPagesStorage.getUsers().filter(u => String(u.id) !== String(userId));
    localStorage.setItem('gh_pages_users', JSON.stringify(users));
  }
};

const deleteUserData = async (userId) => {
  try {
    const { data: resumes } = await axios.get(`${API_URL}/resumes?userId=${userId}`);
    await Promise.all(resumes.map(r => axios.delete(`${API_URL}/resumes/${r.id}`)));
  } catch (e) {
    console.warn('Could not delete user resumes:', e);
  }
};

export const authService = {
  // Register new user
  register: async (userData) => {
    try {
      // Special handling for GitHub Pages
      if (isGitHubPages) {
        // Check if email already exists
        const existingUser = GitHubPagesStorage.findUserByEmail(userData.email);
        if (existingUser) {
          throw { message: 'Email already in use. Please use a different email.' };
        }
        
        // Create new user with ID
        const newUser = {
          ...userData,
          id: 'user-' + Date.now(),
          role: 'user',
          createdAt: new Date().toISOString(),
          isPremium: true // Make all GitHub Pages users premium for demo purposes
        };
        
        // Save to local storage
        GitHubPagesStorage.saveUser(newUser);
        
        // Create token
        const token = btoa(JSON.stringify({ id: newUser.id, email: newUser.email }));
        
        // Save user without password
        const { password, ...userWithoutPassword } = newUser;
        
        // Store token and user info
        TokenService.setToken(token);
        TokenService.setUser(userWithoutPassword);
        
        return userWithoutPassword;
      }
      
      // Normal API-based registration for non-GitHub Pages
      // Check if email already exists
      const emailCheckResponse = await axios.get(`${API_URL}/users?email=${userData.email}`);
      
      if (emailCheckResponse.data.length > 0) {
        throw { message: 'Email already in use. Please use a different email.' };
      }
      
      // Create new user - in a real app, we'd hash the password here
      // For demo purposes, we're storing passwords in plain text
      const newUser = {
        ...userData,
        role: 'user',
        createdAt: new Date().toISOString(),
        isPremium: false
      };
      
      const { data } = await axios.post(`${API_URL}/users`, newUser);
      
      const token = btoa(JSON.stringify({ id: data.id, email: data.email }));
      const { password, ...userWithoutPassword } = data;
      
      TokenService.setToken(token);
      TokenService.setUser(userWithoutPassword);
      
      return userWithoutPassword;
    } catch (error) {
      if (error.code === 'ERR_NETWORK') {
        throw { message: 'Network error: Cannot connect to server. Please check your connection or try again later.' };
      }
      throw error.response?.data || { message: error.message || 'Registration failed' };
    }
  },

  // Login user
  login: async (credentials) => {
    try {
      if (isGitHubPages) {
        const user = GitHubPagesStorage.findUserByEmail(credentials.email);
        
        if (!user) {
          throw { message: 'Invalid email or password' };
        }
        
        // Verify password
        if (user.password !== credentials.password) {
          throw { message: 'Invalid email or password' };
        }
        
        // Create a simple token
        const token = btoa(JSON.stringify({ id: user.id, email: user.email }));
        
        // Remove password from user object before returning
        const { password, ...userWithoutPassword } = user;
        
        // Store token and user info
        TokenService.setToken(token);
        TokenService.setUser(userWithoutPassword);
        
        return userWithoutPassword;
      }
      
      // Find user with matching email
      const { data: users } = await axios.get(`${API_URL}/users?email=${credentials.email}`);
      
      if (users.length === 0) {
        throw { message: 'Invalid email or password' };
      }
      
      const user = users[0];
      
      // In a real app, we'd verify the hashed password here
      // For demo purposes, we're checking the plain text password
      if (user.password !== credentials.password) {
        throw { message: 'Invalid email or password' };
      }
      
      // Create a simple token
      const token = btoa(JSON.stringify({ id: user.id, email: user.email }));
      
      // Remove password from user object before returning
      const { password, ...userWithoutPassword } = user;
      
      // Store token and user info
      TokenService.setToken(token);
      TokenService.setUser(userWithoutPassword);
      
      return userWithoutPassword;
    } catch (error) {
      if (error.code === 'ERR_NETWORK') {
        throw { message: 'Cannot connect to server. Run npm run dev to start the API.' };
      }
      throw error.response?.data || { message: error.message || 'Login failed' };
    }
  },

  // Logout user
  logout: () => {
    TokenService.removeToken();
    TokenService.removeUser();
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!TokenService.getToken() && !!TokenService.getUser();
  },

  // Get current user
  getCurrentUser: async () => {
    const user = TokenService.getUser();
    return user;
  },

  updateProfile: async (userId, { name, email }) => {
    try {
      if (isGitHubPages) {
        const existing = GitHubPagesStorage.findUserByEmail(email);
        if (existing && String(existing.id) !== String(userId)) {
          throw { message: 'Email already in use. Please use a different email.' };
        }
        const updated = GitHubPagesStorage.updateUser(userId, { name, email });
        const { password, ...userWithoutPassword } = updated;
        TokenService.setUser(userWithoutPassword);
        return userWithoutPassword;
      }

      const emailCheck = await axios.get(`${API_URL}/users?email=${email}`);
      if (emailCheck.data.some(u => String(u.id) !== String(userId))) {
        throw { message: 'Email already in use. Please use a different email.' };
      }

      const { data } = await axios.patch(`${API_URL}/users/${userId}`, { name, email });
      const { password, ...userWithoutPassword } = data;
      TokenService.setUser(userWithoutPassword);
      return userWithoutPassword;
    } catch (error) {
      throw error.response?.data || { message: error.message || 'Failed to update profile' };
    }
  },

  changePassword: async (userId, currentPassword, newPassword) => {
    try {
      if (isGitHubPages) {
        const users = GitHubPagesStorage.getUsers();
        const user = users.find(u => String(u.id) === String(userId));
        if (!user || user.password !== currentPassword) {
          throw { message: 'Current password is incorrect' };
        }
        GitHubPagesStorage.updateUser(userId, { password: newPassword });
        return;
      }

      const { data: user } = await axios.get(`${API_URL}/users/${userId}`);
      if (user.password !== currentPassword) {
        throw { message: 'Current password is incorrect' };
      }
      await axios.patch(`${API_URL}/users/${userId}`, { password: newPassword });
    } catch (error) {
      throw error.response?.data || { message: error.message || 'Failed to update password' };
    }
  },

  deleteAccount: async (userId) => {
    try {
      if (isGitHubPages) {
        GitHubPagesStorage.deleteUser(userId);
        TokenService.removeToken();
        TokenService.removeUser();
        return;
      }

      await deleteUserData(userId);
      await axios.delete(`${API_URL}/users/${userId}`);
      TokenService.removeToken();
      TokenService.removeUser();
    } catch (error) {
      throw error.response?.data || { message: error.message || 'Failed to delete account' };
    }
  }
};

// Axios interceptor to automatically add auth token to requests
axios.interceptors.request.use(
  (config) => {
    const token = TokenService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default authService;