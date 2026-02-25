/**
 * encryption.js – AES-256-CBC helper utilities.
 * Key and IV are loaded from environment variables and validated at startup (see config/env.js).
 */
const crypto = require('crypto');
const { ENCRYPTION_KEY, ENCRYPTION_IV } = require('../config/env');

const ALGORITHM = 'aes-256-cbc';
const KEY = Buffer.from(ENCRYPTION_KEY); // 32 bytes
const IV = Buffer.from(ENCRYPTION_IV);   // 16 bytes

/**
 * Encrypt a plain-text string → base64 ciphertext.
 * @param {string} plainText
 * @returns {string} base64-encoded ciphertext
 */
const encrypt = (plainText) => {
  if (!plainText) return '';
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, IV);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  return encrypted.toString('base64');
};

/**
 * Decrypt a base64 ciphertext → plain-text string.
 * Returns empty string on failure to avoid crashing on legacy/unencrypted data.
 * @param {string} cipherText
 * @returns {string}
 */
const decrypt = (cipherText) => {
  if (!cipherText) return '';
  try {
    const decipher = crypto.createDecipheriv(ALGORITHM, KEY, IV);
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(cipherText, 'base64')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    // Return empty string rather than leaking error details
    return '';
  }
};

module.exports = { encrypt, decrypt };
