const crypto = require('crypto');

class HashService {
  static generateSHA256(buffer) {
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }

  static generateSHA256String(text) {
    return crypto.createHash('sha256').update(text).digest('hex');
  }

  static verifyHash(originalHash, newBuffer) {
    const newHash = this.generateSHA256(newBuffer);
    return originalHash === newHash;
  }
}

module.exports = HashService;
