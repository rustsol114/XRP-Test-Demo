import CryptoJS from 'crypto-js';

/**
 * Secure key storage utility
 * Uses AES encryption with a user-provided password
 * Keys are encrypted before storage in localStorage
 */
class KeyStorage {
  /**
   * Encrypt and store a private key
   * @param {string} keyName - Identifier for the key
   * @param {string} privateKey - The private key to encrypt
   * @param {string} password - Password for encryption
   */
  static encryptAndStore(keyName, privateKey, password) {
    try {
      const encrypted = CryptoJS.AES.encrypt(privateKey, password).toString();
      localStorage.setItem(`encrypted_${keyName}`, encrypted);
      return true;
    } catch (error) {
      console.error('Error encrypting key:', error);
      return false;
    }
  }

  /**
   * Retrieve and decrypt a private key
   * @param {string} keyName - Identifier for the key
   * @param {string} password - Password for decryption
   * @returns {string|null} Decrypted private key or null if failed
   */
  static decryptAndRetrieve(keyName, password) {
    try {
      const encrypted = localStorage.getItem(`encrypted_${keyName}`);
      if (!encrypted) {
        return null;
      }
      const decrypted = CryptoJS.AES.decrypt(encrypted, password);
      const privateKey = decrypted.toString(CryptoJS.enc.Utf8);
      return privateKey || null;
    } catch (error) {
      console.error('Error decrypting key:', error);
      return null;
    }
  }

  /**
   * Check if a key exists
   * @param {string} keyName - Identifier for the key
   * @returns {boolean}
   */
  static keyExists(keyName) {
    return localStorage.getItem(`encrypted_${keyName}`) !== null;
  }

  /**
   * Remove a stored key
   * @param {string} keyName - Identifier for the key
   */
  static removeKey(keyName) {
    localStorage.removeItem(`encrypted_${keyName}`);
  }

  /**
   * Store wallet metadata (public address, email) without encryption
   * @param {string} walletId - Unique identifier for the wallet
   * @param {object} metadata - Wallet metadata
   */
  static storeWalletMetadata(walletId, metadata) {
    localStorage.setItem(`wallet_${walletId}`, JSON.stringify(metadata));
  }

  /**
   * Retrieve wallet metadata
   * @param {string} walletId - Unique identifier for the wallet
   * @returns {object|null}
   */
  static getWalletMetadata(walletId) {
    const data = localStorage.getItem(`wallet_${walletId}`);
    return data ? JSON.parse(data) : null;
  }

  /**
   * List all stored wallet IDs
   * @returns {string[]}
   */
  static listWalletIds() {
    const wallets = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('wallet_')) {
        wallets.push(key.replace('wallet_', ''));
      }
    }
    return wallets;
  }
}

export default KeyStorage;

