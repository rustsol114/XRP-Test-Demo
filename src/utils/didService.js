import { Wallet } from 'xrpl';
import CryptoJS from 'crypto-js';

/**
 * DID Service for creator verification
 * Uses XRPL wallet for signing and verification
 */
class DIDService {
  /**
   * Create a DID from XRPL wallet address
   * @param {string} walletAddress - XRPL wallet address
   * @returns {string} DID string
   */
  static createDID(walletAddress) {
    // Create a DID using the wallet address
    // Format: did:xrpl:address
    return `did:xrpl:${walletAddress}`;
  }

  /**
   * Sign content with wallet to create verifiable proof
   * @param {string} content - Content to sign
   * @param {string} walletSecret - Wallet secret/seed
   * @param {string} email - Creator's email
   * @returns {Promise<object>} Signed JWT with DID
   */
  static async signContent(content, walletSecret, email) {
    try {
      const wallet = Wallet.fromSeed(walletSecret);
      const did = this.createDID(wallet.address);
      
      // Create a payload with content and creator info
      const payload = {
        content,
        creator: {
          did,
          email,
          address: wallet.address,
        },
        timestamp: new Date().toISOString(),
      };

      // For demo purposes, we'll create a simple signature
      // In production, use proper JWT signing with the wallet's private key
      const signature = this.createSignature(JSON.stringify(payload), walletSecret);
      
      return {
        did,
        payload,
        signature,
        verificationProof: {
          method: 'xrpl',
          address: wallet.address,
        },
      };
    } catch (error) {
      console.error('Error signing content:', error);
      throw new Error('Failed to sign content');
    }
  }

  /**
   * Verify content signature
   * @param {object} signedContent - Signed content object
   * @param {string} expectedAddress - Expected wallet address
   * @returns {boolean} True if verification succeeds
   */
  static verifyContent(signedContent, expectedAddress) {
    try {
      // Verify the DID matches the expected address
      const didAddress = signedContent.did.replace('did:xrpl:', '');
      if (didAddress !== expectedAddress) {
        return false;
      }

      // Verify signature (simplified for demo)
      // In production, implement proper cryptographic verification
      if (!signedContent.signature || !signedContent.payload) {
        return false;
      }

      // Check timestamp is recent (within 24 hours for demo)
      const timestamp = new Date(signedContent.payload.timestamp);
      const now = new Date();
      const hoursDiff = (now - timestamp) / (1000 * 60 * 60);
      if (hoursDiff > 24) {
        console.warn('Signature timestamp is too old');
      }

      return true;
    } catch (error) {
      console.error('Error verifying content:', error);
      return false;
    }
  }

  /**
   * Create a signature for content (simplified for demo)
   * In production, use proper cryptographic signing
   * @param {string} content - Content to sign
   * @param {string} walletSecret - Wallet secret
   * @returns {string} Signature
   */
  static createSignature(content, walletSecret) {
    // Simplified signature creation for demo
    // In production, use proper cryptographic signing with the wallet's private key
    return CryptoJS.SHA256(content + walletSecret).toString();
  }

  /**
   * Get creator information from DID
   * @param {string} did - DID string
   * @returns {object} Creator info
   */
  static parseDID(did) {
    if (!did.startsWith('did:xrpl:')) {
      throw new Error('Invalid DID format');
    }
    const address = did.replace('did:xrpl:', '');
    return {
      did,
      address,
      method: 'xrpl',
    };
  }
}

export default DIDService;

