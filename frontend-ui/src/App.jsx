import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Shield, ArrowRight, Wallet, RefreshCw, Layers } from 'lucide-react';

function App() {
  // Website State Variables
  const [deals, setDeals] = useState([]);
  const [walletAddress, setWalletAddress] = useState("");
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [seller, setSeller] = useState("");
  const [amount, setAmount] = useState("");

  // 1. Fetch indexed data from our FastAPI Web Server
  const fetchDeals = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://127.0.0.1:8000/api/deals');
      setDeals(response.data);
    } catch (error) {
      console.error("Error fetching data from API gateway:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  // 2. Connect Web3 Browser Wallet (MetaMask)
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setWalletAddress(accounts[0]);
      } catch (err) {
        alert("Wallet connection refused by user.");
      }
    } else {
      alert("No crypto wallet extension detected! Please install MetaMask.");
    }
  };

  return (
    <div style={{ backgroundColor: '#0f172a', color: '#f8fafc', minHeight: '100vh', fontFamily: 'sans-serif', padding: '20px' }}>
      
      {/* HEADER SECTION */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: '15px', marginBottom: '30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Shield size={32} color="#38bdf8" />
          <h1 style={{ fontSize: '24px', margin: 0, fontWeight: 'bold' }}>Settlement Engine Core</h1>
        </div>
        
        <button onClick={connectWallet} style={{ backgroundColor: walletAddress ? '#10b981' : '#3b82f6', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Wallet size={18} />
          {walletAddress ? `${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}` : "Connect System Wallet"}
        </button>
      </header>

      {/* DASHBOARD GRID CONTAINER */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px' }}>
        
        {/* LEFT COLUMN: ACTION CONTROL FORM */}
        <section style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', border: '1px solid #334155' }}>
          <h2 style={{ fontSize: '18px', marginTop: 0, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><Layers size={20} color="#38bdf8" /> Initialize Escrow Deal</h2>
          
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '5px' }}>SELLER WALLET ADDRESS</label>
            <input type="text" placeholder="0x..." value={seller} onChange={(e) => setSeller(e.target.value)} style={{ width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #475569', backgroundColor: '#0f172a', color: 'white' }} />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '5px' }}>SETTLEMENT FUNDING AMOUNT (ETH)</label>
            <input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #475569', backgroundColor: '#0f172a', color: 'white' }} />
          </div>

          <button style={{ width: '100%', backgroundColor: '#64748b', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'not-allowed' }}>
            Lock Funds Into Safebox
          </button>
          <p style={{ fontSize: '11px', color: '#94a3b8', textAlign: 'center', marginTop: '10px' }}>Note: Frontend transaction broadcasts require wallet linkage.</p>
        </section>

        {/* RIGHT COLUMN: LIVE DATA HISTORICAL LEDGER */}
        <section style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', border: '1px solid #334155' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '18px', margin: 0 }}>System Settlement History Ledger</h2>
            <button onClick={fetchDeals} style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <RefreshCw size={16} className={loading ? 'spin-animation' : ''} /> Refresh Ledger
            </button>
          </div>

          {deals.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>No transactions currently indexed in PostgreSQL. Run your simulation script!</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #334155', color: '#94a3b8', textAlign: 'left' }}>
                  <th style={{ padding: '10px' }}>ID</th>
                  <th style={{ padding: '10px' }}>Buyer Address</th>
                  <th style={{ padding: '10px' }}></th>
                  <th style={{ padding: '10px' }}>Seller Address</th>
                  <th style={{ padding: '10px' }}>Amount</th>
                  <th style={{ padding: '10px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {deals.map((deal) => (
                  <tr key={deal.deal_id} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '12px 10px', fontWeight: 'bold', color: '#38bdf8' }}>#{deal.deal_id}</td>
                    <td style={{ padding: '12px 10px', color: '#cbd5e1' }}>{deal.buyer_address.substring(0, 6)}...</td>
                    <td style={{ padding: '12px 10px' }}><ArrowRight size={14} color="#64748b" /></td>
                    <td style={{ padding: '12px 10px', color: '#cbd5e1' }}>{deal.seller_address.substring(0, 6)}...</td>
                    <td style={{ padding: '12px 10px', fontWeight: 'bold', color: '#e2e8f0' }}>{deal.amount_eth} ETH</td>
                    <td style={{ padding: '12px 10px' }}>
                      <span style={{ backgroundColor: '#1e3a8a', color: '#60a5fa', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>{deal.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

      </div>
    </div>
  );
}

export default App;
