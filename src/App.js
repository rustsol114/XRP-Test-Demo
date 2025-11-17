import React, { useState } from 'react';
import WalletCreator from './components/WalletCreator';
import WalletList from './components/WalletList';
import DIDVerifier from './components/DIDVerifier';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('create');
  const [walletsUpdated, setWalletsUpdated] = useState(0);

  const handleWalletCreated = () => {
    // Trigger wallet list refresh
    setWalletsUpdated(prev => prev + 1);
    // Switch to wallets tab
    setActiveTab('wallets');
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>XRPL Wallet & DID Demo</h1>
        <p className="subtitle">Secure Wallet Creation, Email Linking, and Creator Verification</p>
      </header>

      <nav className="App-nav">
        <button
          className={activeTab === 'create' ? 'nav-button active' : 'nav-button'}
          onClick={() => setActiveTab('create')}
        >
          Create Wallet
        </button>
        <button
          className={activeTab === 'wallets' ? 'nav-button active' : 'nav-button'}
          onClick={() => setActiveTab('wallets')}
        >
          My Wallets
        </button>
        <button
          className={activeTab === 'verify' ? 'nav-button active' : 'nav-button'}
          onClick={() => setActiveTab('verify')}
        >
          DID Verification
        </button>
      </nav>

      <main className="App-main">
        {activeTab === 'create' && (
          <WalletCreator onWalletCreated={handleWalletCreated} />
        )}
        {activeTab === 'wallets' && (
          <WalletList key={walletsUpdated} />
        )}
        {activeTab === 'verify' && (
          <DIDVerifier />
        )}
      </main>

      <footer className="App-footer">
        <p>
          <strong>Security Note:</strong> This is a demo application. 
          Private keys are encrypted and stored locally in your browser. 
          Always use strong passwords and keep your wallet secrets secure.
        </p>
      </footer>
    </div>
  );
}

export default App;
