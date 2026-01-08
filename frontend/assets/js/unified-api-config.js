/**
 * Unified API Configuration
 * Routes all API calls through the System Entry Point (port 3000)
 * which proxies to backend (5000) and AI service (8000)
 */

const UNIFIED_API_CONFIG = {
  // System Entry Point (Single point of entry)
  SYSTEM_BASE_URL: (() => {
    if (typeof window === 'undefined') return 'http://localhost:3000';
    
    const hostname = window.location.hostname;
    const protocol = window.location.protocol;
    const port = window.location.port;
    
    // If running on port 3000, use it directly
    if (port === '3000' || !port) {
      return `${protocol}//${hostname}:3000`;
    }
    
    // Otherwise, connect to port 3000
    return `${protocol}//${hostname}:3000`;
  })(),

  // Timeout configuration
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,

  // Backend API endpoints (proxied through /api/*)
  BACKEND_ENDPOINTS: {
    AUTH: {
      REGISTER: '/api/auth/register',
      LOGIN: '/api/auth/login',
      REQUEST_OTP: '/api/auth/request-otp',
      VERIFY_OTP: '/api/auth/verify-otp',
      PROFILE: '/api/auth/profile',
      UPDATE_PROFILE: '/api/auth/profile',
      CHANGE_PASSWORD: '/api/auth/change-password',
      LOGOUT: '/api/auth/logout'
    },
    COMPLAINTS: {
      LIST: '/api/complaints',
      CREATE: '/api/complaints',
      GET: '/api/complaints/:id',
      UPDATE: '/api/complaints/:id',
      DELETE: '/api/complaints/:id',
      GET_STATUS: '/api/complaints/:id/status',
      MY_COMPLAINTS: '/api/complaints/my-complaints',
      STATS: '/api/complaints/stats/overview'
    },
    NOTICES: {
      LIST: '/api/notices',
      GET: '/api/notices/:id'
    },
    CERTIFICATES: {
      LIST: '/api/certificates',
      CREATE: '/api/certificates',
      GET: '/api/certificates/:id',
      VERIFY: '/api/certificates/:id/verify'
    },
    FEEDBACK: {
      CREATE: '/api/feedback',
      LIST: '/api/feedback'
    },
    CHATBOT: {
      LOG: '/api/chatbot/log',
      LOGS: '/api/chatbot/logs',
      MY_LOGS: '/api/chatbot/my-logs',
      CONVERSATION: '/api/chatbot/conversation/:sessionId',
      STATS: '/api/chatbot/stats/overview'
    }
  },

  // AI Service endpoints (proxied through /ai/*)
  AI_ENDPOINTS: {
    CHATBOT: {
      CHAT: '/ai/api/chatbot/chat',
      FAQ: '/ai/api/chatbot/faq'
    },
    SENTIMENT: {
      ANALYZE: '/ai/api/sentiment/analyze'
    },
    PREDICTION: {
      PREDICT: '/ai/api/prediction/predict'
    },
    ANALYTICS: {
      DASHBOARD: '/ai/api/analytics/dashboard',
      SUMMARY: '/ai/api/analytics/summary'
    },
    TRANSLATION: {
      TRANSLATE: '/ai/api/translation/translate'
    }
  },

  // System endpoints
  SYSTEM_ENDPOINTS: {
    HEALTH: '/health',
    STATUS: '/api/v1/status',
    DOCS: '/docs'
  },

  // Default headers
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },

  /**
   * Build URL for API endpoint
   * @param {string} endpoint - The endpoint path
   * @param {object} params - Path parameters for replacement
   * @returns {string} Complete URL
   */
  buildUrl: function(endpoint, params = {}) {
    if (!endpoint) return this.SYSTEM_BASE_URL;

    // Handle absolute URLs
    if (/^https?:\/\//i.test(endpoint)) {
      let url = endpoint;
      Object.keys(params).forEach(key => {
        url = url.replace(`:${key}`, params[key]);
      });
      return url;
    }

    // Build relative URL through system entry point
    const url = this.SYSTEM_BASE_URL + endpoint;
    let finalUrl = url;

    // Replace path parameters
    Object.keys(params).forEach(key => {
      finalUrl = finalUrl.replace(`:${key}`, params[key]);
    });

    return finalUrl;
  },

  /**
   * Get backend API URL
   */
  getBackendUrl: function(endpoint, params = {}) {
    return this.buildUrl(endpoint, params);
  },

  /**
   * Get AI service URL
   */
  getAiUrl: function(endpoint, params = {}) {
    return this.buildUrl(endpoint, params);
  },

  /**
   * Get health check URL
   */
  getHealthCheckUrl: function() {
    return this.buildUrl(this.SYSTEM_ENDPOINTS.HEALTH);
  },

  /**
   * Get system status URL
   */
  getStatusUrl: function() {
    return this.buildUrl(this.SYSTEM_ENDPOINTS.STATUS);
  }
};

// Expose in browser
if (typeof window !== 'undefined') {
  window.UNIFIED_API_CONFIG = UNIFIED_API_CONFIG;
  // Maintain backward compatibility
  window.API_CONFIG = UNIFIED_API_CONFIG;
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UNIFIED_API_CONFIG;
}
