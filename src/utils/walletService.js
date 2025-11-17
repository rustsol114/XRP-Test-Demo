import { Wallet } from 'xrpl';
import KeyStorage from './keyStorage';

/**
 * XRPL Wallet Service
 * Handles wallet creation, email linking, and key management
 */
class WalletService {
  /**
   * Create a new XRPL wallet
   * @returns {object} Wallet object with address and secret
   */
  static createWallet() {
    try {
      const wallet = Wallet.generate();
      return {
        address: wallet.address,
        secret: wallet.seed, // This is the private key/seed
        publicKey: wallet.publicKey,
        classicAddress: wallet.classicAddress,
      };
    } catch (error) {
      console.error('Error creating wallet:', error);
      throw new Error('Failed to create wallet');
    }
  }

  /**
   * Link wallet to email and store securely
   * @param {string} email - User's email address
   * @param {string} walletSecret - Wallet secret/seed
   * @param {string} password - Password for encryption
   * @returns {object} Wallet info with ID
   */
  static linkWalletToEmail(email, walletSecret, password) {
    try {
      const wallet = Wallet.fromSeed(walletSecret);
      const walletId = `wallet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Store encrypted private key
      KeyStorage.encryptAndStore(walletId, walletSecret, password);
      
      // Store wallet metadata
      const metadata = {
        email,
        address: wallet.address,
        classicAddress: wallet.classicAddress,
        publicKey: wallet.publicKey,
        createdAt: new Date().toISOString(),
      };
      KeyStorage.storeWalletMetadata(walletId, metadata);
      
      return {
        walletId,
        ...metadata,
      };
    } catch (error) {
      console.error('Error linking wallet to email:', error);
      throw new Error('Failed to link wallet to email');
    }
  }

  /**
   * Retrieve wallet by ID (requires password)
   * @param {string} walletId - Wallet identifier
   * @param {string} password - Password for decryption
   * @returns {object|null} Wallet object or null
   */
  static getWallet(walletId, password) {
    try {
      const secret = KeyStorage.decryptAndRetrieve(walletId, password);
      if (!secret) {
        return null;
      }
      const wallet = Wallet.fromSeed(secret);
      const metadata = KeyStorage.getWalletMetadata(walletId);
      
      return {
        wallet,
        metadata,
        address: wallet.address,
        classicAddress: wallet.classicAddress,
      };
    } catch (error) {
      console.error('Error retrieving wallet:', error);
      return null;
    }
  }

  /**
   * Get wallet metadata without decrypting private key
   * @param {string} walletId - Wallet identifier
   * @returns {object|null}
   */
  static getWalletInfo(walletId) {
    return KeyStorage.getWalletMetadata(walletId);
  }

  /**
   * List all wallets
   * @returns {object[]} Array of wallet metadata
   */
  static listWallets() {
    const walletIds = KeyStorage.listWalletIds();
    return walletIds.map(id => ({
      walletId: id,
      ...KeyStorage.getWalletMetadata(id),
    }));
  }

  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean}
   */
  static validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

export default WalletService;

