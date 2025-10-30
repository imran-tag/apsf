// API Configuration
// This file helps manage API URLs for local development and production

const config = {
    // Change this to your Vercel deployment URL after deploying
    production: 'https://your-project.vercel.app/api',
    development: 'http://localhost:5000/api'
};

// Auto-detect environment
const API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? config.development
    : config.production;

// Export for use in other files
window.API_URL = API_URL;

console.log('🌐 API URL:', API_URL);
