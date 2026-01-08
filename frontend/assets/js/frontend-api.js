/**
 * Enhanced Frontend API Helper
 * Handles all API communication with retry logic, proper error handling, and authentication
 */

const FrontendAPI = (function() {
  const API = (typeof window !== 'undefined' && window.API_CONFIG) || null;
  const STORAGE_KEY = 'sm_token';
  const USER_STORAGE_KEY = 'sm_user';
  
  // Token management
  const getToken = () => {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  };
  
  const setToken = (token) => {
    try {
      if (token) {
        localStorage.setItem(STORAGE_KEY, token);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {}
  };
  
  const getUser = () => {
    try {
      const user = localStorage.getItem(USER_STORAGE_KEY);
      return user ? JSON.parse(user) : null;
    } catch (e) {
      return null;
    }
  };
  
  const setUser = (user) => {
    try {
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch (e) {}
  };
  
  const clearAuthData = () => {
    setToken(null);
    setUser(null);
  };
  
  // Request with retry logic
  const request = async (method, endpoint, options = {}) => {
    const {
      params = {},
      body = null,
      headers = {},
      timeout = (API && API.TIMEOUT) || 30000,
      retries = 0,
      maxRetries = (API && API.RETRY_ATTEMPTS) || 3
    } = options;
    
    const url = (API && API.buildUrl) ? API.buildUrl(endpoint, params) : endpoint;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    const finalHeaders = {
      ...(API && API.DEFAULT_HEADERS),
      ...headers
    };
    
    const token = getToken();
    if (token) {
      finalHeaders['Authorization'] = `Bearer ${token}`;
    }
    
    const fetchOptions = {
      method,
      signal: controller.signal,
      headers: finalHeaders
    };
    
    // Handle body
    if (body) {
      if (body instanceof FormData) {
        // Don't set Content-Type for FormData - browser will set it with boundary
        delete fetchOptions.headers['Content-Type'];
        fetchOptions.body = body;
      } else {
        if (!finalHeaders['Content-Type']) {
          finalHeaders['Content-Type'] = 'application/json';
        }
        fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
      }
    }
    
    try {
      const response = await fetch(url, fetchOptions);
      clearTimeout(timeoutId);
      
      const text = await response.text();
      let data = null;
      
      try {
        data = text ? JSON.parse(text) : null;
      } catch (e) {
        data = text;
      }
      
      // Handle 401 - Unauthorized (clear token and user)
      if (response.status === 401) {
        clearAuthData();
      }
      
      return {
        ok: response.ok,
        status: response.status,
        data,
        headers: response.headers
      };
    } catch (err) {
      clearTimeout(timeoutId);
      
      if (err.name === 'AbortError') {
        return {
          ok: false,
          status: 0,
          error: 'timeout',
          message: 'Request timeout - server may be unresponsive'
        };
      }
      
      // Retry logic for network errors
      if (retries < maxRetries) {
        const delay = (API && API.RETRY_DELAY) || 1000;
        await new Promise(resolve => setTimeout(resolve, delay * (retries + 1)));
        return request(method, endpoint, { ...options, retries: retries + 1 });
      }
      
      return {
        ok: false,
        status: 0,
        error: 'network_error',
        message: 'Network error - please check your connection'
      };
    }
  };
  
  // ===== AUTH APIs =====
  const login = (payload) => {
    return request('POST', (API && API.AUTH_ENDPOINTS.LOGIN) || '/api/auth/login', {
      body: payload
    });
  };
  
  const register = (payload) => {
    return request('POST', (API && API.AUTH_ENDPOINTS.REGISTER) || '/api/auth/register', {
      body: payload
    });
  };
  
  const logout = async () => {
    await request('POST', (API && API.AUTH_ENDPOINTS.LOGOUT) || '/api/auth/logout', {});
    clearAuthData();
  };
  
  const getProfile = () => {
    return request('GET', (API && API.AUTH_ENDPOINTS.PROFILE) || '/api/auth/profile');
  };
  
  const updateProfile = (payload) => {
    return request('PUT', (API && API.AUTH_ENDPOINTS.UPDATE_PROFILE) || '/api/auth/profile', {
      body: payload
    });
  };
  
  const changePassword = (payload) => {
    return request('PUT', (API && API.AUTH_ENDPOINTS.CHANGE_PASSWORD) || '/api/auth/change-password', {
      body: payload
    });
  };
  
  const requestOTP = (payload) => {
    return request('POST', (API && API.AUTH_ENDPOINTS.REQUEST_OTP) || '/api/auth/request-otp', {
      body: payload
    });
  };
  
  const verifyOTP = (payload) => {
    return request('POST', (API && API.AUTH_ENDPOINTS.VERIFY_OTP) || '/api/auth/verify-otp', {
      body: payload
    });
  };
  
  // ===== COMPLAINT APIs =====
  const submitComplaint = (formData) => {
    return request('POST', (API && API.COMPLAINT_ENDPOINTS.CREATE) || '/api/complaints', {
      body: formData
    });
  };
  
  const getComplaints = () => {
    return request('GET', (API && API.COMPLAINT_ENDPOINTS.LIST) || '/api/complaints');
  };
  
  const getMyComplaints = () => {
    return request('GET', (API && API.COMPLAINT_ENDPOINTS.MY_COMPLAINTS) || '/api/complaints/my-complaints');
  };
  
  const getComplaint = (id) => {
    return request('GET', (API && API.COMPLAINT_ENDPOINTS.GET) || `/api/complaints/${id}`, {
      params: { id }
    });
  };
  
  const updateComplaint = (id, payload) => {
    return request('PUT', (API && API.COMPLAINT_ENDPOINTS.UPDATE) || `/api/complaints/${id}`, {
      params: { id },
      body: payload
    });
  };
  
  const updateComplaintStatus = (id, payload) => {
    return request('PUT', (API && API.COMPLAINT_ENDPOINTS.GET_STATUS) || `/api/complaints/${id}/status`, {
      params: { id },
      body: payload
    });
  };
  
  // ===== NOTICE APIs =====
  const getNotices = () => {
    return request('GET', (API && API.NOTICE_ENDPOINTS.LIST) || '/api/notices');
  };
  
  const getNotice = (id) => {
    return request('GET', (API && API.NOTICE_ENDPOINTS.GET) || `/api/notices/${id}`, {
      params: { id }
    });
  };
  
  // ===== CERTIFICATE APIs =====
  const getCertificates = () => {
    return request('GET', (API && API.CERTIFICATE_ENDPOINTS.LIST) || '/api/certificates');
  };
  
  const createCertificate = (payload) => {
    return request('POST', (API && API.CERTIFICATE_ENDPOINTS.CREATE) || '/api/certificates', {
      body: payload
    });
  };
  
  const getCertificate = (id) => {
    return request('GET', (API && API.CERTIFICATE_ENDPOINTS.GET) || `/api/certificates/${id}`, {
      params: { id }
    });
  };
  
  const verifyCertificate = (id, payload) => {
    return request('POST', (API && API.CERTIFICATE_ENDPOINTS.VERIFY) || `/api/certificates/${id}/verify`, {
      params: { id },
      body: payload
    });
  };
  
  // ===== FEEDBACK APIs =====
  const submitFeedback = (payload) => {
    return request('POST', (API && API.FEEDBACK_ENDPOINTS.CREATE) || '/api/feedback', {
      body: payload
    });
  };
  
  const getFeedback = () => {
    return request('GET', (API && API.FEEDBACK_ENDPOINTS.LIST) || '/api/feedback');
  };
  
  // ===== CHATBOT APIs =====
  const sendChatMessage = (payload) => {
    return request('POST', (API && API.CHATBOT_ENDPOINTS.CHAT) || '/api/chatbot/chat', {
      body: payload
    });
  };
  
  const getComplaintStatus = (complaintId) => {
    return request('POST', (API && API.CHATBOT_ENDPOINTS.COMPLAINT_STATUS) || '/api/chatbot/complaint-status', {
      body: { complaint_id: complaintId }
    });
  };
  
  // ===== AI APIs =====
  const getAiDashboardSummary = () => {
    if (!API || !API.AI_API_BASE_URL) {
      return Promise.resolve({
        ok: false,
        error: 'ai_not_configured',
        message: 'AI service not configured'
      });
    }
    const url = API.buildAiUrl(API.AI_ENDPOINTS.ANALYTICS_DASHBOARD);
    return request('GET', url);
  };
  
  const analyzeSentiment = (text) => {
    if (!API || !API.AI_API_BASE_URL) {
      return Promise.resolve({
        ok: false,
        error: 'ai_not_configured'
      });
    }
    const url = API.buildAiUrl(API.AI_ENDPOINTS.SENTIMENT);
    return request('POST', url, {
      body: { text }
    });
  };
  
  const getAiPrediction = (payload) => {
    if (!API || !API.AI_API_BASE_URL) {
      return Promise.resolve({
        ok: false,
        error: 'ai_not_configured'
      });
    }
    const url = API.buildAiUrl(API.AI_ENDPOINTS.PREDICTION);
    return request('POST', url, {
      body: payload
    });
  };
  
  // Public API
  return {
    // Auth
    login,
    register,
    logout,
    getProfile,
    updateProfile,
    changePassword,
    requestOTP,
    verifyOTP,
    
    // Token & User
    getToken,
    setToken,
    getUser,
    setUser,
    clearAuthData,
    
    // Complaints
    submitComplaint,
    getComplaints,
    getMyComplaints,
    getComplaint,
    updateComplaint,
    updateComplaintStatus,
    
    // Notices
    getNotices,
    getNotice,
    
    // Certificates
    getCertificates,
    createCertificate,
    getCertificate,
    verifyCertificate,
    
    // Feedback
    submitFeedback,
    getFeedback,
    
    // Chatbot
    sendChatMessage,
    getComplaintStatus,
    
    // AI
    getAiDashboardSummary,
    analyzeSentiment,
    getAiPrediction
  };
})();

if (typeof window !== 'undefined') window.FrontendAPI = FrontendAPI;
if (typeof module !== 'undefined' && module.exports) module.exports = FrontendAPI;