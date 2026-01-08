/**
 * Logger Utility
 * Centralized logging for the entire backend application
 */

const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logDir = path.join(__dirname, '..', 'logs');
    this.ensureLogDir();
    
    this.colors = {
      reset: '\x1b[0m',
      bright: '\x1b[1m',
      dim: '\x1b[2m',
      red: '\x1b[31m',
      green: '\x1b[32m',
      yellow: '\x1b[33m',
      blue: '\x1b[34m',
      cyan: '\x1b[36m'
    };
  }

  ensureLogDir() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  getTimestamp() {
    return new Date().toISOString();
  }

  getLogFile() {
    const date = new Date();
    const filename = `application_${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}.log`;
    return path.join(this.logDir, filename);
  }

  writeToFile(level, message, meta = null) {
    try {
      const logEntry = {
        timestamp: this.getTimestamp(),
        level,
        message,
        ...(meta && { meta })
      };
      fs.appendFileSync(
        this.getLogFile(),
        JSON.stringify(logEntry) + '\n'
      );
    } catch (error) {
      console.error('Error writing to log file:', error);
    }
  }

  log(level, message, meta = null) {
    const levelColor = {
      'INFO': this.colors.cyan,
      'WARN': this.colors.yellow,
      'ERROR': this.colors.red,
      'DEBUG': this.colors.blue,
      'SUCCESS': this.colors.green
    }[level] || this.colors.reset;

    const timestamp = this.getTimestamp();
    const formattedMessage = `${levelColor}[${timestamp}] ${level}${this.colors.reset} ${message}`;
    
    console.log(formattedMessage);
    this.writeToFile(level, message, meta);
  }

  info(message, meta = null) {
    this.log('INFO', message, meta);
  }

  warn(message, meta = null) {
    this.log('WARN', message, meta);
  }

  error(message, meta = null) {
    this.log('ERROR', message, meta);
  }

  debug(message, meta = null) {
    if (process.env.NODE_ENV === 'development') {
      this.log('DEBUG', message, meta);
    }
  }

  success(message, meta = null) {
    this.log('SUCCESS', message, meta);
  }

  // Request/Response logging
  logRequest(method, path, statusCode, responseTime) {
    this.info(`${method} ${path} - ${statusCode} (${responseTime}ms)`);
  }

  logError(error, context = null) {
    this.error(`${error.message}${context ? ` [${context}]` : ''}`, {
      stack: error.stack,
      code: error.code
    });
  }
}

module.exports = new Logger();
