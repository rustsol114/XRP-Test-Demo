import React, { useState, useEffect } from 'react';
import WalletService from '../utils/walletService';
import './WalletList.css';

const WalletList = () => {
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWallets();
  }, []);

  const loadWallets = () => {
    try {
      const walletList = WalletService.listWallets();
      setWallets(walletList);
    } catch (error) {
      console.error('Error loading wallets:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="wallet-list loading">Loading wallets...</div>;
  }

  if (wallets.length === 0) {
    return (
      <div className="wallet-list empty">
        <p>No wallets found. Create a wallet to get started!</p>
      </div>
    );
  }

  return (
    <div className="wallet-list">
      <h3>Your Wallets</h3>
      <div className="wallets-grid">
        {wallets.map((wallet) => (
          <div key={wallet.walletId} className="wallet-card">
            <div className="wallet-header">
              {/* <span className="wallet-id">{wallet.walletId.substring(0, 20)}...</span> */}
              <span className="wallet-id">{wallet.walletId}</span>
            </div>
            <div className="wallet-details">
              <div className="detail-item">
                <strong>Email:</strong>
                <span>{wallet.email}</span>
              </div>
              <div className="detail-item">
                <strong>Address:</strong>
                <code className="address">{wallet.address}</code>
              </div>
              <div className="detail-item">
                <strong>Created:</strong>
                <span>{new Date(wallet.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WalletList;

