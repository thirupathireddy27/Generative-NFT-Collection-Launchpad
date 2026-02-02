'use client';

import { useState, useEffect } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import MyNFTArtifact from '../src/artifacts/contracts/MyNFT.sol/MyNFT.json';
import ContractAddress from '../utils/contract-address.json';
import { generateProof } from '../utils/merkle';
import allowlist from '../utils/allowlist.json';

const CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || ContractAddress.address) as `0x${string}`;

export default function Home() {
  const { address, isConnected } = useAccount();
  const [quantity, setQuantity] = useState(1);
  const { writeContract, data: hash, error: writeError } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Read Contract State
  const { data: totalSupply } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: MyNFTArtifact.abi,
    functionName: 'totalSupply',
    watch: true,
  });

  const { data: saleState } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: MyNFTArtifact.abi,
    functionName: 'saleState',
    watch: true,
  });

  const saleStatusText = 
    saleState === 0 ? 'Paused' :
    saleState === 1 ? 'Allowlist Only' :
    saleState === 2 ? 'Public Sale' : 'Loading...';

  const saleStatusClass = 
    saleState === 2 ? 'status-public' : 
    saleState === 1 ? 'status-allowlist' : 'status-paused';

  const mint = async () => {
    if (!address) return;

    const price = parseEther((0.01 * quantity).toString());

    if (saleState === 1) { // Allowlist
      const proof = generateProof(address, allowlist);
      writeContract({
        address: CONTRACT_ADDRESS,
        abi: MyNFTArtifact.abi,
        functionName: 'allowlistMint',
        args: [proof, BigInt(quantity)],
        value: price,
      });
    } else if (saleState === 2) { // Public
      writeContract({
        address: CONTRACT_ADDRESS,
        abi: MyNFTArtifact.abi,
        functionName: 'publicMint',
        args: [BigInt(quantity)],
        value: price,
      });
    }
  };

  if (!mounted) return null;

  return (
    <main className="main-container">
      {/* Background Decor */}
      <div className="bg-glow-1" />
      <div className="bg-glow-2" />

      {/* Navbar */}
      <nav className="navbar">
        <div className="logo-text">
          Launchpad
        </div>
        <ConnectButton showBalance={false} />
      </nav>

      {/* Hero Section */}
      <div className="hero">
        <div className="hero-content">
          
          {/* Left Side: Info */}
          <div className="text-section">
            <h1 className="title">
              Discover <br />
              <span className="gradient-text">
                Rare Digital Art
              </span>
            </h1>
            <p className="subtitle">
              Join the next generation of digital collectibles. Mint your unique NFT on our exclusive platform today.
            </p>
            
            <div className="stats-row">
               <div className="glass-box">
                  <span className="stat-value">{totalSupply?.toString() || '0'}</span>
                  <span className="stat-label">Minted</span>
               </div>
               <div className="glass-box">
                  <span className="stat-value">10k</span>
                  <span className="stat-label">Supply</span>
               </div>
            </div>
          </div>

          {/* Right Side: Mint Card */}
          <div className="mint-card">
            <div className="card-image">
                 {/* Placeholder Image or Icon */}
                 <div>🎨</div>
            </div>

            <div className="card-body">
                <div className="status-row">
                    <span style={{color: '#cbd5e1'}}>Status</span>
                    <span className={`status-badge ${saleStatusClass}`}>
                        {saleStatusText}
                    </span>
                </div>

                {isConnected ? (
                    <>
                        <div className="controls">
                           <span>Quantity</span>
                           <span>{0.01 * quantity} ETH</span>
                        </div>
                        
                        <div className="quantity-control">
                            <button 
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                className="qty-btn"
                            >-</button>
                            <span className="qty-display">{quantity}</span>
                            <button 
                                onClick={() => setQuantity(Math.min(5, quantity + 1))}
                                className="qty-btn"
                            >+</button>
                        </div>

                        <button 
                            onClick={mint}
                            disabled={isConfirming || saleState === 0}
                            className="mint-btn"
                        >
                            {isConfirming ? 'Minting...' : 'Mint Now'}
                        </button>
                        
                        {writeError && (
                            <p className="error-msg">
                                {writeError.message.split('\n')[0]}
                            </p>
                        )}
                        {isConfirmed && (
                            <p className="success-msg">
                                🎉 Minted Successfully!
                            </p>
                        )}
                    </>
                ) : (
                    <div style={{textAlign: 'center', padding: '16px', color: '#94a3b8', fontSize: '0.875rem'}}>
                        Connect your wallet to start minting.
                    </div>
                )}
            </div>
          </div>

        </div>
      </div>
      
      <footer className="footer">
        &copy; 2024 Generative Launchpad. All rights reserved.
      </footer>
    </main>
  );
}
