const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'predictions.log');

function ensureLogDir() {
  try {
    if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
  } catch (e) {
    // ignore
  }
}

function writeLog(line) {
  try {
    ensureLogDir();
    const ts = new Date().toISOString();
    fs.appendFileSync(LOG_FILE, `${ts} - ${line}\n`);
  } catch (e) {
    console.warn('Failed to write prediction log:', e && e.message ? e.message : e);
  }
}

module.exports = { writeLog };
