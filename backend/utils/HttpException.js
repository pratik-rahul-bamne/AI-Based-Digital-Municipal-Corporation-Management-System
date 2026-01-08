/**
 * HTTP Exception class for consistent error responses
 */
class HttpException extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }
}

module.exports = HttpException;
