// Determine the API URL based on environment
const getApiUrl = () => {
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }

  // If we're in production on GitHub Pages
  if (process.env.NODE_ENV === 'production' && window.location.hostname.includes('github.io')) {
    return 'https://raw.githubusercontent.com/ELHARCHAOUI-SIFEDDINE/resume-builder/main/db.json';
  }
  
  // Default to local JSON server
  return 'http://localhost:3001';
};

export default getApiUrl;
