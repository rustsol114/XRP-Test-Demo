import React, { useState } from 'react';
import DIDService from '../utils/didService';
import WalletService from '../utils/walletService';
import KeyStorage from '../utils/keyStorage';
import './DIDVerifier.css';

const DIDVerifier = () => {
  const [content, setContent] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [walletId, setWalletId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [signedContent, setSignedContent] = useState(null);

  const handleSignContent = async (e) => {
    e.preventDefault();
    setError('');
    setVerificationResult(null);
    setSignedContent(null);

    if (!content || !email || !password || !walletId) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      // Get wallet
      const wallet = WalletService.getWallet(walletId, password);
      if (!wallet) {
        setError('Invalid wallet ID or password');
        return;
      }

      // Verify email matches
      const walletInfo = WalletService.getWalletInfo(walletId);
      if (walletInfo.email !== email) {
        setError('Email does not match the wallet');
        return;
      }

      // Sign content with DID
      const signed = await DIDService.signContent(
        content,
        KeyStorage.decryptAndRetrieve(walletId, password),
        email
      );

      setSignedContent(signed);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to sign content');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyContent = () => {
    if (!signedContent) {
      setError('Please sign content first');
      return;
    }

    try {
      const walletInfo = WalletService.getWalletInfo(walletId);
      if (!walletInfo) {
        setError('Wallet not found');
        return;
      }

      const isValid = DIDService.verifyContent(
        signedContent,
        walletInfo.address
      );

      setVerificationResult({
        isValid,
        did: signedContent.did,
        creator: signedContent.payload.creator,
        timestamp: signedContent.payload.timestamp,
      });
    } catch (err) {
      setError(err.message || 'Failed to verify content');
      setVerificationResult({ isValid: false });
    }
  };

  return (
    <div className="did-verifier">
      <h2>DID Creator Verification</h2>
      
      <form onSubmit={handleSignContent} className="verifier-form">
        <div className="form-group">
          <label htmlFor="walletId">Wallet ID</label>
          <input
            type="text"
            id="walletId"
            value={walletId}
            onChange={(e) => setWalletId(e.target.value)}
            placeholder="Enter your wallet ID"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="verifyEmail">Email</label>
          <input
            type="email"
            id="verifyEmail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your.email@example.com"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="verifyPassword">Password</label>
          <input
            type="password"
            id="verifyPassword"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Wallet encryption password"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="content">Content to Sign</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Enter content to sign and verify..."
            rows="4"
            required
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        <button type="submit" disabled={loading} className="sign-button">
          {loading ? 'Signing...' : 'Sign Content'}
        </button>
      </form>

      {signedContent && (
        <div className="signed-content">
          <h3>Content Signed</h3>
          <div className="signed-info">
            <div className="info-item">
              <strong>DID:</strong>
              <code>{signedContent.did}</code>
            </div>
            <div className="info-item">
              <strong>Creator Address:</strong>
              <code className="address">{signedContent.payload.creator.address}</code>
            </div>
            <div className="info-item">
              <strong>Creator Email:</strong>
              <span>{signedContent.payload.creator.email}</span>
            </div>
            <div className="info-item">
              <strong>Timestamp:</strong>
              <span>{new Date(signedContent.payload.timestamp).toLocaleString()}</span>
            </div>
            <div className="info-item">
              <strong>Signature:</strong>
              <code className="signature">{signedContent.signature.substring(0, 32)}...</code>
            </div>
          </div>
          
          <button
            type="button"
            onClick={handleVerifyContent}
            className="verify-button"
          >
            Verify Signature
          </button>
        </div>
      )}

      {verificationResult && (
        <div className={`verification-result ${verificationResult.isValid ? 'valid' : 'invalid'}`}>
          <h3>
            {verificationResult.isValid ? '✓ Verification Successful' : '✗ Verification Failed'}
          </h3>
          <div className="result-details">
            <div className="info-item">
              <strong>DID:</strong>
              <code>{verificationResult.did}</code>
            </div>
            <div className="info-item">
              <strong>Creator:</strong>
              <span>{verificationResult.creator.email}</span>
            </div>
            <div className="info-item">
              <strong>Verified At:</strong>
              <span>{new Date().toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DIDVerifier;

