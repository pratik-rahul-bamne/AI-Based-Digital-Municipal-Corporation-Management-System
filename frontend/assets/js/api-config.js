/**
 * API Configuration - ENHANCED
 * Centralized API endpoint and configuration management
 * With automatic backend detection and proper error handling
 */

// Auto-detect backend URL
const detectBackendUrl = () => {
  // Check if explicitly set in window
  if (typeof window !== 'undefined' && window.__API_BASE_URL__) {
    return window.__API_BASE_URL__;
  }
  
  // For development - detect if running behind proxy or locally
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return `${protocol}//localhost:5000`;
  }
  
  // For production - use relative path
  return '';
};

const detectAiUrl = () => {
  if (typeof window !== 'undefined' && window.__AI_API_BASE_URL__) {
    return window.__AI_API_BASE_URL__;
  }
  
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return `${protocol}//localhost:8000`;
  }
  
  return '';
};

const API_CONFIG = {
  // Base URLs with auto-detection
  API_BASE_URL: detectBackendUrl(),
  AI_API_BASE_URL: detectAiUrl(),
  
  // API Timeout (30 seconds)
  TIMEOUT: 30000,
  
  // Retry configuration
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // milliseconds
  
  // Auth endpoints
  AUTH_ENDPOINTS: {
    REGISTER: '/api/auth/register',
    LOGIN: '/api/auth/login',
    REQUEST_OTP: '/api/auth/request-otp',
    VERIFY_OTP: '/api/auth/verify-otp',
    PROFILE: '/api/auth/profile',
    UPDATE_PROFILE: '/api/auth/profile',
    CHANGE_PASSWORD: '/api/auth/change-password',
    LOGOUT: '/api/auth/logout'
  },
  
  // Complaint endpoints
  COMPLAINT_ENDPOINTS: {
    LIST: '/api/complaints',
    CREATE: '/api/complaints',
    GET: '/api/complaints/:id',
    UPDATE: '/api/complaints/:id',
    DELETE: '/api/complaints/:id',
    GET_STATUS: '/api/complaints/:id/status',
    MY_COMPLAINTS: '/api/complaints/my-complaints'
  },
  
  // Notice endpoints
  NOTICE_ENDPOINTS: {
    LIST: '/api/notices',
    GET: '/api/notices/:id'
  },
  
  // Certificate endpoints
  CERTIFICATE_ENDPOINTS: {
    LIST: '/api/certificates',
    CREATE: '/api/certificates',
    GET: '/api/certificates/:id',
    VERIFY: '/api/certificates/:id/verify'
  },
  
  // Feedback endpoints
  FEEDBACK_ENDPOINTS: {
    CREATE: '/api/feedback',
    LIST: '/api/feedback'
  },
  
  // Chatbot endpoints
  CHATBOT_ENDPOINTS: {
    CHAT: '/api/chatbot/chat',
    COMPLAINT_STATUS: '/api/chatbot/complaint-status',
    FAQ: '/api/chatbot/faq',
    FEEDBACK: '/api/chatbot/feedback'
  },
  
  // AI API endpoints
  AI_ENDPOINTS: {
    SENTIMENT: '/api/sentiment/analyze',
    CHATBOT: '/api/chatbot/chat',
    PREDICTION: '/api/prediction/predict',
    ANALYTICS: '/api/analytics/summary',
    ANALYTICS_DASHBOARD: '/api/analytics/dashboard-summary',
    TRANSLATE: '/api/translation/translate'
  },
  
  // Default headers
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  
  // Build full URL with parameter replacement
  buildUrl: function(endpoint, params = {}) {
    if (!endpoint) return this.API_BASE_URL;
    
    // If endpoint is already absolute, return as-is
    if (/^https?:\/\//i.test(endpoint)) {
      let u = endpoint;
      Object.keys(params).forEach(key => {
        u = u.replace(`:${key}`, params[key]);
      });
      return u;
    }
    
    let base = this.API_BASE_URL || '';
    const ep = endpoint.charAt(0) === '/' ? endpoint : `/${endpoint}`;
    let url = base + ep;
    
    // Replace path parameters
    Object.keys(params).forEach(key => {
      url = url.replace(`:${key}`, params[key]);
    });
    
    return url;
  },
  
  // Build AI service URL
  buildAiUrl: function(endpoint, params = {}) {
    if (!endpoint) return this.AI_API_BASE_URL;
    
    if (/^https?:\/\//i.test(endpoint)) {
      let u = endpoint;
      Object.keys(params).forEach(key => {
        u = u.replace(`:${key}`, params[key]);
      });
      return u;
    }
    
    const base = this.AI_API_BASE_URL || '';
    const ep = endpoint.charAt(0) === '/' ? endpoint : `/${endpoint}`;
    let url = base + ep;
    
    Object.keys(params).forEach(key => {
      url = url.replace(`:${key}`, params[key]);
    });
    
    return url;
  }
};

// Expose in browser and Node.js
if (typeof window !== 'undefined') window.API_CONFIG = API_CONFIG;
if (typeof module !== 'undefined' && module.exports) module.exports = API_CONFIG;