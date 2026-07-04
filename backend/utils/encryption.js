const crypto = require('crypto');

// Ensure key is 32 bytes
const getEncryptionKey = () => {
  const rawKey = process.env.ENCRYPTION_KEY || 'default_secret_key_for_dev_only_32';
  return crypto.createHash('sha256').update(rawKey).digest(); // Returns a 32-byte Buffer
};

/**
 * Encrypt a text string
 * @param {string} text 
 * @returns {string} iv:encryptedText
 */
const encrypt = (text) => {
  if (!text) return '';
  try {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', getEncryptionKey(), iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${iv.toString('hex')}:${encrypted}`;
  } catch (error) {
    console.error('Encryption error:', error);
    return '';
  }
};

/**
 * Decrypt an encrypted text string
 * @param {string} encryptedText 
 * @returns {string} original text
 */
const decrypt = (encryptedText) => {
  if (!encryptedText) return '';
  try {
    const textParts = encryptedText.split(':');
    if (textParts.length !== 2) return ''; // Not encrypted properly
    const iv = Buffer.from(textParts.shift(), 'hex');
    const encryptedData = Buffer.from(textParts.join(':'), 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', getEncryptionKey(), iv);
    let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('Decryption error:', error);
    return '';
  }
};

module.exports = { encrypt, decrypt };
