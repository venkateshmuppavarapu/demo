import React, { useState } from 'react';
import { Search, Wallet, TrendingUp, Clock, Hash, ArrowRight, ArrowLeft, DollarSign } from 'lucide-react';

const ETHERSCAN_API_KEY = "GV1TPS3BW57UNFRUU5DV7ZCMZB5DICKMUM";

const WalletExplorer = () => {
  const [wallet, setWallet] = useState('');
  const [chain, setChain] = useState('eth');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const validateAddress = (address, chainType) => {
    if (chainType === 'eth') {
      return /^0x[a-fA-F0-9]{40}$/.test(address);
    } else if (chainType === 'sol') {
      return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
    }
    return false;
  };

  const fetchEthereum = async (walletAddress) => {
    try {
      const balanceRes = await fetch(
        `https://api.etherscan.io/api?module=account&action=balance&address=${walletAddress}&tag=latest&apikey=${ETHERSCAN_API_KEY}`
      );
      const balanceData = await balanceRes.json();
      
      if (balanceData.status !== "1") {
        throw new Error(balanceData.message || "Failed to fetch balance");
      }

      const balanceEth = (balanceData.result / 1e18).toFixed(6);

      const txRes = await fetch(
        `https://api.etherscan.io/api?module=account&action=txlist&address=${walletAddress}&startblock=0&endblock=99999999&sort=desc&apikey=${ETHERSCAN_API_KEY}`
      );
      const txData = await txRes.json();
      
      if (txData.status !== "1") {
        throw new Error(txData.message || "Failed to fetch transactions");
      }

      const transactions = txData.result.slice(0, 5).map(tx => ({
        hash: tx.hash,
        from: tx.from,
        to: tx.to,
        value: (tx.value / 1e18).toFixed(6),
        timestamp: new Date(tx.timeStamp * 1000).toLocaleString(),
        type: tx.from.toLowerCase() === walletAddress.toLowerCase() ? 'outgoing' : 'incoming'
      }));

      return {
        balance: balanceEth,
        currency: 'ETH',
        transactions
      };
    } catch (error) {
      throw new Error(`Ethereum API error: ${error.message}`);
    }
  };

  const fetchSolana = async (walletAddress) => {
    try {
      const balanceRes = await fetch(
        `https://public-api.solscan.io/account/${walletAddress}`
      );
      
      if (!balanceRes.ok) {
        throw new Error("Failed to fetch account data");
      }
      
      const balanceData = await balanceRes.json();
      const balanceSol = (balanceData.lamports / 1e9).toFixed(6);

      const txRes = await fetch(
        `https://public-api.solscan.io/account/transactions?account=${walletAddress}&limit=5`
      );
      
      if (!txRes.ok) {
        throw new Error("Failed to fetch transactions");
      }
      
      const txData = await txRes.json();

      const transactions = (txData || []).map(tx => ({
        hash: tx.txHash,
        slot: tx.slot,
        timestamp: new Date(tx.blockTime * 1000).toLocaleString(),
        status: tx.status || 'Success'
      }));

      return {
        balance: balanceSol,
        currency: 'SOL',
        transactions
      };
    } catch (error) {
      throw new Error(`Solana API error: ${error.message}`);
    }
  };

  const exploreWallet = async () => {
    if (!wallet.trim()) {
      setError('Please enter a wallet address');
      return;
    }

    if (!validateAddress(wallet.trim(), chain)) {
      setError(`Invalid ${chain.toUpperCase()} address format`);
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      let data;
      if (chain === 'eth') {
        data = await fetchEthereum(wallet.trim());
      } else if (chain === 'sol') {
        data = await fetchSolana(wallet.trim());
      }
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      exploreWallet();
    }
  };

  const truncateAddress = (address, length = 16) => {
    if (!address) return '';
    return `${address.substring(0, length)}...`;
  };

  // Inline styles
  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 50%, #4f46e5 100%)',
      padding: '20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    },
    mainWrapper: {
      maxWidth: '600px',
      margin: '0 auto'
    },
    header: {
      textAlign: 'center',
      marginBottom: '40px'
    },
    headerTitle: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: '15px',
      marginBottom: '15px'
    },
    title: {
      fontSize: '2.5rem',
      fontWeight: 'bold',
      color: 'white',
      margin: 0
    },
    subtitle: {
      color: '#bfdbfe',
      margin: 0
    },
    mainCard: {
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(20px)',
      borderRadius: '24px',
      padding: '40px',
      boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
      border: '1px solid rgba(255, 255, 255, 0.2)'
    },
    inputSection: {
      marginBottom: '40px'
    },
    inputGroup: {
      marginBottom: '25px'
    },
    label: {
      display: 'block',
      color: 'white',
      fontWeight: '600',
      marginBottom: '12px',
      fontSize: '0.9rem',
      textTransform: 'uppercase',
      letterSpacing: '0.05em'
    },
    select: {
      width: '100%',
      padding: '16px',
      background: 'rgba(255, 255, 255, 0.9)',
      border: '2px solid transparent',
      borderRadius: '12px',
      color: '#374151',
      fontWeight: '500',
      fontSize: '16px',
      outline: 'none',
      transition: 'all 0.2s ease'
    },
    input: {
      width: '100%',
      padding: '16px',
      background: 'rgba(255, 255, 255, 0.9)',
      border: '2px solid transparent',
      borderRadius: '12px',
      color: '#374151',
      fontWeight: '500',
      fontSize: '16px',
      outline: 'none',
      transition: 'all 0.2s ease',
      boxSizing: 'border-box'
    },
    button: {
      width: '100%',
      background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
      color: 'white',
      fontWeight: 'bold',
      padding: '16px 24px',
      borderRadius: '12px',
      border: 'none',
      cursor: 'pointer',
      fontSize: '16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      transition: 'all 0.2s ease',
      marginTop: '15px'
    },
    buttonDisabled: {
      opacity: '0.6',
      cursor: 'not-allowed'
    },
    spinner: {
      width: '20px',
      height: '20px',
      border: '2px solid white',
      borderTop: '2px solid transparent',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    errorBox: {
      background: 'rgba(239, 68, 68, 0.2)',
      border: '1px solid rgba(239, 68, 68, 0.5)',
      borderRadius: '12px',
      padding: '16px',
      marginBottom: '24px'
    },
    errorText: {
      color: '#fca5a5',
      fontWeight: '500',
      textAlign: 'center',
      margin: 0
    },
    resultsSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: '24px'
    },
    balanceCard: {
      background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.2), rgba(16, 185, 129, 0.2))',
      border: '1px solid rgba(34, 197, 94, 0.3)',
      borderRadius: '16px',
      padding: '24px'
    },
    balanceHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px',
      marginBottom: '8px'
    },
    balanceTitle: {
      fontSize: '1.5rem',
      fontWeight: 'bold',
      color: 'white',
      margin: 0
    },
    balanceAmount: {
      fontSize: '2.5rem',
      fontWeight: 'bold',
      color: '#86efac',
      textAlign: 'center',
      margin: 0
    },
    transactionsCard: {
      background: 'rgba(255, 255, 255, 0.05)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '16px',
      padding: '24px'
    },
    transactionsHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      marginBottom: '24px'
    },
    transactionsTitle: {
      fontSize: '1.25rem',
      fontWeight: 'bold',
      color: 'white',
      margin: 0
    },
    emptyState: {
      textAlign: 'center',
      padding: '40px 0'
    },
    emptyText: {
      color: '#d1d5db',
      fontWeight: '500',
      margin: '16px 0 0 0'
    },
    transactionsList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    transactionCard: {
      background: 'rgba(255, 255, 255, 0.05)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '12px',
      padding: '20px',
      transition: 'all 0.2s ease'
    },
    transactionGrid: {
      display: 'grid',
      gap: '12px'
    },
    transactionField: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    fieldLabel: {
      fontWeight: '500',
      fontSize: '0.9rem'
    },
    fieldValue: {
      fontFamily: 'monospace',
      fontSize: '0.9rem',
      color: 'white'
    },
    statusDot: {
      width: '12px',
      height: '12px',
      borderRadius: '50%'
    },
    footer: {
      textAlign: 'center',
      marginTop: '40px'
    },
    footerText: {
      color: '#bfdbfe',
      fontSize: '0.9rem',
      margin: 0
    }
  };

  return (
    <div style={styles.container}>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          .transaction-card:hover {
            background: rgba(255, 255, 255, 0.1) !important;
          }
          
          .explore-button:hover:not(:disabled) {
            background: linear-gradient(135deg, #2563eb, #7c3aed) !important;
            transform: translateY(-2px);
            box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
          }
          
          .input-focus:focus {
            border-color: #3b82f6 !important;
            background: white !important;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
          }
        `}
      </style>

      <div style={styles.mainWrapper}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerTitle}>
            <Wallet size={40} color="white" />
            <h1 style={styles.title}>Mini Wallet Explorer</h1>
          </div>
          <p style={styles.subtitle}>Explore Ethereum and Solana wallet balances and transactions</p>
        </div>

        {/* Main Card */}
        <div style={styles.mainCard}>
          {/* Input Section */}
          <div style={styles.inputSection}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Select Blockchain</label>
              <select
                value={chain}
                onChange={(e) => setChain(e.target.value)}
                style={styles.select}
                className="input-focus"
              >
                <option value="eth">🟦 Ethereum (ETH)</option>
                <option value="sol">🟣 Solana (SOL)</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Wallet Address</label>
              <input
                type="text"
                value={wallet}
                onChange={(e) => setWallet(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={chain === 'eth' ? 'Enter Ethereum address (0x...)' : 'Enter Solana address (base58...)'}
                style={styles.input}
                className="input-focus"
              />
            </div>

            <button
              onClick={exploreWallet}
              disabled={loading}
              style={{
                ...styles.button,
                ...(loading ? styles.buttonDisabled : {})
              }}
              className="explore-button"
            >
              {loading ? (
                <>
                  <div style={styles.spinner}></div>
                  Exploring...
                </>
              ) : (
                <>
                  <Search size={20} />
                  Explore Wallet
                </>
              )}
            </button>
          </div>

          {/* Error Display */}
          {error && (
            <div style={styles.errorBox}>
              <p style={styles.errorText}>{error}</p>
            </div>
          )}

          {/* Results Display */}
          {result && (
            <div style={styles.resultsSection}>
              {/* Balance Section */}
              <div style={styles.balanceCard}>
                <div style={styles.balanceHeader}>
                  <DollarSign size={32} color="#86efac" />
                  <h3 style={styles.balanceTitle}>Balance</h3>
                </div>
                <p style={styles.balanceAmount}>
                  {result.balance} {result.currency}
                </p>
              </div>

              {/* Transactions Section */}
              <div style={styles.transactionsCard}>
                <div style={styles.transactionsHeader}>
                  <Clock size={24} color="#93c5fd" />
                  <h3 style={styles.transactionsTitle}>Recent Transactions</h3>
                </div>

                {result.transactions.length === 0 ? (
                  <div style={styles.emptyState}>
                    <TrendingUp size={48} color="#9ca3af" />
                    <p style={styles.emptyText}>No transactions found</p>
                  </div>
                ) : (
                  <div style={styles.transactionsList}>
                    {result.transactions.map((tx, index) => (
                      <div
                        key={index}
                        style={styles.transactionCard}
                        className="transaction-card"
                      >
                        <div style={styles.transactionGrid}>
                          <div style={styles.transactionField}>
                            <Hash size={16} color="#93c5fd" />
                            <span style={{...styles.fieldLabel, color: '#bfdbfe'}}>Hash:</span>
                            <span style={styles.fieldValue}>
                              {truncateAddress(tx.hash, 20)}
                            </span>
                          </div>

                          {chain === 'eth' && (
                            <>
                              <div style={styles.transactionField}>
                                <ArrowRight size={16} color="#fdba74" />
                                <span style={{...styles.fieldLabel, color: '#fed7aa'}}>From:</span>
                                <span style={styles.fieldValue}>
                                  {truncateAddress(tx.from)}
                                </span>
                              </div>

                              <div style={styles.transactionField}>
                                <ArrowLeft size={16} color="#86efac" />
                                <span style={{...styles.fieldLabel, color: '#bbf7d0'}}>To:</span>
                                <span style={styles.fieldValue}>
                                  {truncateAddress(tx.to)}
                                </span>
                              </div>

                              <div style={styles.transactionField}>
                                <DollarSign size={16} color="#fde047" />
                                <span style={{...styles.fieldLabel, color: '#fef08a'}}>Value:</span>
                                <span style={{
                                  fontWeight: 'bold',
                                  color: tx.type === 'incoming' ? '#86efac' : '#fca5a5'
                                }}>
                                  {tx.type === 'incoming' ? '+' : '-'}{tx.value} ETH
                                </span>
                              </div>
                            </>
                          )}

                          {chain === 'sol' && tx.slot && (
                            <div style={styles.transactionField}>
                              <TrendingUp size={16} color="#c4b5fd" />
                              <span style={{...styles.fieldLabel, color: '#ddd6fe'}}>Slot:</span>
                              <span style={styles.fieldValue}>
                                {tx.slot.toLocaleString()}
                              </span>
                            </div>
                          )}

                          <div style={styles.transactionField}>
                            <Clock size={16} color="#d1d5db" />
                            <span style={{...styles.fieldLabel, color: '#e5e7eb'}}>Time:</span>
                            <span style={{...styles.fieldValue, fontFamily: 'inherit'}}>{tx.timestamp}</span>
                          </div>

                          {tx.status && (
                            <div style={styles.transactionField}>
                              <div style={{
                                ...styles.statusDot,
                                backgroundColor: tx.status === 'Success' ? '#22c55e' : '#ef4444'
                              }}></div>
                              <span style={{...styles.fieldLabel, color: '#e5e7eb'}}>Status:</span>
                              <span style={{
                                fontWeight: '500',
                                color: tx.status === 'Success' ? '#86efac' : '#fca5a5'
                              }}>
                                {tx.status}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <p style={styles.footerText}>
            Built with React • Powered by Etherscan & Solscan APIs
          </p>
        </div>
      </div>
    </div>
  );
};

export default WalletExplorer;