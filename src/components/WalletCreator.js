import React, { useState } from 'react';
import WalletService from '../utils/walletService';
import './WalletCreator.css';

const WalletCreator = ({ onWalletCreated }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [walletInfo, setWalletInfo] = useState(null);

  const handleCreateWallet = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setWalletInfo(null);

    // Validation
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (!WalletService.validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      // Create new wallet
      const newWallet = WalletService.createWallet();
      
      // Link wallet to email and store securely
      const walletData = WalletService.linkWalletToEmail(
        email,
        newWallet.secret,
        password
      );

      setWalletInfo({
        ...walletData,
        secret: newWallet.secret, // Show once for user to save
      });

      setSuccess('Wallet created and linked to email successfully!');
      
      // Clear form
      setEmail('');
      setPassword('');
      setConfirmPassword('');

      // Notify parent component
      if (onWalletCreated) {
        onWalletCreated(walletData);
      }
    } catch (err) {
      setError(err.message || 'Failed to create wallet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wallet-creator">
      <h2>Create XRPL Wallet</h2>
      <form onSubmit={handleCreateWallet} className="wallet-form">
        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your.email@example.com"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Encryption Password</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            required
            minLength={8}
          />
          <small>This password encrypts your private key. Keep it safe!</small>
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm Password</label>
          <input
            type="password"
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            required
            minLength={8}
          />
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <button type="submit" disabled={loading} className="create-button">
          {loading ? 'Creating...' : 'Create Wallet'}
        </button>
      </form>

      {walletInfo && (
        <div className="wallet-info">
          <h3>Wallet Created Successfully!</h3>
          <div className="info-item">
            <strong>Wallet ID:</strong>
            <code>{walletInfo.walletId}</code>
          </div>
          <div className="info-item">
            <strong>Email:</strong>
            <span>{walletInfo.email}</span>
          </div>
          <div className="info-item">
            <strong>XRPL Address:</strong>
            <code className="address">{walletInfo.address}</code>
          </div>
          <div className="info-item">
            <strong>Classic Address:</strong>
            <code className="address">{walletInfo.classicAddress}</code>
          </div>
          
          <div className="secret-warning">
            <p>⚠️ <strong>IMPORTANT:</strong> Save your wallet secret securely!</p>
            <button
              type="button"
              onClick={() => setShowSecret(!showSecret)}
              className="toggle-secret"
            >
              {showSecret ? 'Hide' : 'Show'} Secret
            </button>
            {showSecret && (
              <div className="secret-display">
                <code>{walletInfo.secret}</code>
                <p className="warning-text">
                  This is your private key. Never share it with anyone!
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletCreator;

