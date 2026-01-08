/**
 * AI Service Integration
 * Centralized module for all AI service communication
 * Handles chatbot, sentiment analysis, predictions, analytics, and translations
 */

const axios = require('axios');
const logger = require('../utils/logger');

class AIIntegrationService {
  constructor() {
    this.aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    this.timeout = parseInt(process.env.AI_SERVICE_TIMEOUT || '30000');
    this.retryAttempts = 3;
    this.retryDelay = 1000;
  }

  /**
   * Make request to AI service with retry logic
   */
  async request(endpoint, method = 'POST', data = null) {
    let lastError;
    
    for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
      try {
        const url = `${this.aiServiceUrl}${endpoint}`;
        const config = {
          method,
          url,
          timeout: this.timeout,
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        };

        if (data && (method === 'POST' || method === 'PUT')) {
          config.data = data;
        }

        const response = await axios(config);
        return {
          success: true,
          data: response.data,
          status: response.status
        };
      } catch (error) {
        lastError = error;
        logger.warn(`AI service request attempt ${attempt}/${this.retryAttempts} failed: ${error.message}`);
        
        if (attempt < this.retryAttempts) {
          await new Promise(resolve => setTimeout(resolve, this.retryDelay * attempt));
        }
      }
    }

    logger.error(`AI service request failed after ${this.retryAttempts} attempts: ${lastError.message}`);
    return {
      success: false,
      error: lastError.message,
      status: lastError.response?.status || 503
    };
  }

  /**
   * Chat with AI chatbot
   */
  async chat(message, sessionId = null, userId = null) {
    return this.request('/api/chatbot/chat', 'POST', {
      message,
      session_id: sessionId,
      user_id: userId
    });
  }

  /**
   * Analyze sentiment of text
   */
  async analyzeSentiment(text) {
    return this.request('/api/sentiment/analyze', 'POST', {
      text
    });
  }

  /**
   * Predict civic issues based on patterns
   */
  async predictIssues(historicalData = null) {
    return this.request('/api/prediction/predict', 'POST', {
      historical_data: historicalData
    });
  }

  /**
   * Get analytics data
   */
  async getAnalytics(startDate = null, endDate = null) {
    return this.request('/api/analytics/dashboard', 'POST', {
      start_date: startDate,
      end_date: endDate
    });
  }

  /**
   * Translate text between languages
   */
  async translate(text, targetLanguage = 'en') {
    return this.request('/api/translation/translate', 'POST', {
      text,
      target_language: targetLanguage
    });
  }

  /**
   * Get AI service health status
   */
  async getHealth() {
    return this.request('/api/health', 'GET');
  }

  /**
   * Process complaint through AI pipeline
   * Analyzes sentiment, generates summary, and predicts resolution time
   */
  async processComplaint(complaintData) {
    try {
      const { title, description, category } = complaintData;

      // Sentiment analysis
      const sentimentResult = await this.analyzeSentiment(
        `${title} ${description}`
      );

      // Prediction
      const predictionResult = await this.predictIssues({
        category,
        sentiment: sentimentResult.data?.sentiment || 'neutral'
      });

      return {
        success: true,
        sentiment: sentimentResult.data || null,
        prediction: predictionResult.data || null
      };
    } catch (error) {
      logger.error(`Error processing complaint with AI: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get suggested FAQ responses based on user query
   */
  async getFAQSuggestions(query) {
    return this.request('/api/chatbot/faq', 'POST', {
      query
    });
  }
}

module.exports = new AIIntegrationService();
