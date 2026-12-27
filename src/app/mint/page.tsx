"use client";

import { useState } from "react";
import { useAccount, useConnect } from "wagmi";
import { injected } from "wagmi/connectors";
import Image from "next/image";

export default function MintPage() {
  const { isConnected } = useAccount();
  const { connect } = useConnect();
  const [quantity, setQuantity] = useState(1);
  const [isMinting, setIsMinting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const maxMint = 50;
  const price = 0;
  const minted = 0;

  const handleMint = async () => {
    if (!isConnected) {
      connect({ connector: injected() });
      return;
    }
    setIsMinting(true);
    setTimeout(() => {
      setShowSuccess(true);
      setIsMinting(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-lg mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Image src="/images/logo.png" alt="Fracks" width={48} height={48} className="rounded-xl" />
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-2">
            Mint
          </h1>
          <p className="text-sm text-text-secondary">
            Mint your Fracks NFT and receive 1,000 $FRACKS tokens
          </p>
        </div>

        {/* Mint stats */}
        <div className="card mb-6">
          <div className="flex justify-between text-sm mb-3">
            <span className="text-text-muted">Total Minted</span>
            <span className="text-lavender font-medium">{minted}</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: "2%" }} />
          </div>
          <p className="text-xs text-text-muted mt-2 text-right">Unlimited testnet supply</p>
        </div>

        {/* Mint Card */}
        <div className="card glow-purple">
          {showSuccess ? (
            <div className="text-center py-6">
              <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                <span className="text-4xl">✓</span>
              </div>
              <h3 className="font-heading text-xl font-bold text-text-primary mb-2">
                Minted Successfully!
              </h3>
              <p className="text-sm text-accent-green mb-6">
                +{(quantity * 1000).toLocaleString()} $FRACKS received
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => setShowSuccess(false)}
                  className="w-full btn btn-primary py-3"
                >
                  Mint Another
                </button>
                <a href="/activate">
                  <button className="w-full btn btn-secondary py-3">
                    Go to Forge →
                  </button>
                </a>
              </div>
            </div>
          ) : (
            <>
              {/* Quantity Selector */}
              <div className="flex items-center justify-center gap-5 mb-8 pt-2">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-11 h-11 rounded-xl bg-bg-secondary border border-border-card flex items-center justify-center text-lg text-text-secondary hover:text-text-primary hover:border-purple-500/40 transition-all"
                  disabled={isMinting}
                >
                  −
                </button>
                <div className="w-20 h-20 rounded-2xl bg-bg-secondary border border-border-card flex items-center justify-center">
                  <span className="text-3xl font-heading font-bold text-text-primary">{quantity}</span>
                </div>
                <button
                  onClick={() => setQuantity(Math.min(maxMint, quantity + 1))}
                  className="w-11 h-11 rounded-xl bg-bg-secondary border border-border-card flex items-center justify-center text-lg text-text-secondary hover:text-text-primary hover:border-purple-500/40 transition-all"
                  disabled={isMinting}
                >
                  +
                </button>
              </div>

              {/* Info */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Price</span>
                  <span className="text-text-primary">
                    {price === 0 ? "Free (Testnet)" : `${price} ETH`}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Quantity</span>
                  <span className="text-text-primary">{quantity}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Tokens received</span>
                  <span className="text-accent-green font-medium">
                    {(quantity * 1000).toLocaleString()} $FRACKS
                  </span>
                </div>
                <div className="border-t border-border-subtle my-1" />
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-lavender">Total</span>
                  <span className="text-lavender">
                    {price === 0 ? "Free" : `${(price * quantity).toFixed(4)} ETH`}
                  </span>
                </div>
              </div>

              {/* Mint Button */}
              <button
                onClick={handleMint}
                disabled={isMinting}
                className={`w-full btn py-4 text-base ${
                  isMinting ? "btn-secondary" : "btn-primary"
                }`}
              >
                {!isConnected
                  ? "Connect Wallet to Mint"
                  : isMinting
                  ? "Minting..."
                  : `Mint ${quantity} NFT${quantity > 1 ? "s" : ""}`}
              </button>
            </>
          )}
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-3 gap-3 mt-6">
          <div className="stat-card">
            <p className="text-lg font-heading font-bold text-lavender mb-0.5">∞</p>
            <p className="text-[10px] text-text-muted uppercase tracking-wider">Supply</p>
          </div>
          <div className="stat-card">
            <p className="text-lg font-heading font-bold text-accent-green mb-0.5">1,000</p>
            <p className="text-[10px] text-text-muted uppercase tracking-wider">Per Mint</p>
          </div>
          <div className="stat-card">
            <p className="text-lg font-heading font-bold text-accent-cyan mb-0.5">∞</p>
            <p className="text-[10px] text-text-muted uppercase tracking-wider">Per Wallet</p>
          </div>
        </div>
      </div>
    </div>
  );
}
