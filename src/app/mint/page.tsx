"use client";

import { useState } from "react";
import { useAccount, useConnect } from "wagmi";
import { injected } from "wagmi/connectors";
import MinecraftBlock from "@/components/MinecraftBlock";

export default function MintPage() {
  const { isConnected } = useAccount();
  const { connect } = useConnect();
  const [quantity, setQuantity] = useState(1);
  const [isMinting, setIsMinting] = useState(false);
  const [showChest, setShowChest] = useState(false);

  const maxMint = 50; // Unlimited per wallet on testnet, UI cap at 50
  const price = 0; // Free mint for testnet
  const minted = 0; // Will be read from contract

  const handleMint = async () => {
    if (!isConnected) {
      connect({ connector: injected() });
      return;
    }
    setIsMinting(true);
    // Simulate mint animation
    setTimeout(() => {
      setShowChest(true);
      setIsMinting(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen relative">
      {/* Background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #1a0a2e 0%, #0d1117 50%, #2d1b0e 100%)",
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12 sm:py-20">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-2xl sm:text-4xl text-mc-gold mb-4">
            ⛏️ THE MINE
          </h1>
          <p className="text-[10px] text-mc-stone-light">
            MINT YOUR FRACKS NFT AND RECEIVE 1,000 $FRACKS TOKENS
          </p>
        </div>

        {/* Mint Stats */}
        <div className="mc-panel mb-8">
          <div className="flex justify-between text-[9px] mb-3">
            <span className="text-mc-stone-light">TOTAL MINTED</span>
            <span className="text-mc-gold">
              {minted} (UNLIMITED TESTNET)
            </span>
          </div>
          <div className="mc-progress-bar">
            <div
              className="mc-progress-fill"
              style={{ width: "100%" }}
            />
          </div>
        </div>

        {/* Mint Card */}
        <div className="mc-panel max-w-lg mx-auto">
          {/* Chest / NFT Preview */}
          <div className="flex justify-center mb-8">
            {showChest ? (
              <div className="text-center">
                <div className="animate-float">
                  <MinecraftBlock variant="diamond" size={96} glowing>
                    <span className="text-3xl absolute inset-0 flex items-center justify-center">
                      💎
                    </span>
                  </MinecraftBlock>
                </div>
                <p className="text-xs text-mc-gold mt-4">NFT MINTED!</p>
                <p className="text-[8px] text-mc-green-light mt-2">
                  +1,000 $FRACKS RECEIVED
                </p>
              </div>
            ) : (
              <div className="relative">
                {/* Crafting table / chest visual */}
                <div
                  className={`transition-transform duration-500 ${
                    isMinting ? "scale-110" : ""
                  }`}
                >
                  <MinecraftBlock
                    variant={isMinting ? "gold" : "stone"}
                    size={96}
                    glowing={isMinting}
                  >
                    <span className="text-3xl absolute inset-0 flex items-center justify-center">
                      {isMinting ? "⚡" : "📦"}
                    </span>
                  </MinecraftBlock>
                </div>
                {isMinting && (
                  <p className="text-[8px] text-mc-gold text-center mt-3 animate-pulse">
                    MINING...
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Quantity Selector */}
          {!showChest && (
            <>
              <div className="flex items-center justify-center gap-4 mb-6">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="mc-btn mc-btn-secondary text-xs w-10 h-10 flex items-center justify-center p-0"
                  disabled={isMinting}
                >
                  -
                </button>
                <div className="mc-slot">
                  <span className="text-lg text-mc-white">{quantity}</span>
                </div>
                <button
                  onClick={() =>
                    setQuantity(Math.min(maxMint, quantity + 1))
                  }
                  className="mc-btn mc-btn-secondary text-xs w-10 h-10 flex items-center justify-center p-0"
                  disabled={isMinting}
                >
                  +
                </button>
              </div>

              {/* Info */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-[8px]">
                  <span className="text-mc-stone-light">PRICE</span>
                  <span className="text-mc-white">
                    {price === 0 ? "FREE (TESTNET)" : `${price} ETH`}
                  </span>
                </div>
                <div className="flex justify-between text-[8px]">
                  <span className="text-mc-stone-light">QUANTITY</span>
                  <span className="text-mc-white">{quantity}</span>
                </div>
                <div className="flex justify-between text-[8px]">
                  <span className="text-mc-stone-light">TOKENS RECEIVED</span>
                  <span className="text-mc-green-light">
                    {(quantity * 1000).toLocaleString()} $FRACKS
                  </span>
                </div>
                <div className="border-t border-mc-stone-dark my-2" />
                <div className="flex justify-between text-[9px]">
                  <span className="text-mc-gold">TOTAL</span>
                  <span className="text-mc-gold">
                    {price === 0
                      ? "FREE"
                      : `${(price * quantity).toFixed(4)} ETH`}
                  </span>
                </div>
              </div>

              {/* Mint Button */}
              <button
                onClick={handleMint}
                disabled={isMinting}
                className={`w-full mc-btn text-xs py-4 ${
                  isMinting ? "mc-btn-secondary" : "mc-btn-primary"
                }`}
              >
                {!isConnected
                  ? "CONNECT WALLET TO MINT"
                  : isMinting
                  ? "MINING..."
                  : `⛏️ MINT ${quantity} NFT${quantity > 1 ? "S" : ""}`}
              </button>
            </>
          )}

          {showChest && (
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setShowChest(false)}
                className="w-full mc-btn mc-btn-primary text-xs py-3"
              >
                MINT ANOTHER
              </button>
              <a href="/activate">
                <button className="w-full mc-btn mc-btn-gold text-xs py-3">
                  🔥 GO TO THE FORGE
                </button>
              </a>
            </div>
          )}
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
          <div className="mc-panel text-center">
            <p className="text-lg text-mc-gold mb-1">∞</p>
            <p className="text-[8px] text-mc-stone-light">TESTNET SUPPLY</p>
          </div>
          <div className="mc-panel text-center">
            <p className="text-lg text-mc-green-light mb-1">1,000</p>
            <p className="text-[8px] text-mc-stone-light">TOKENS PER MINT</p>
          </div>
          <div className="mc-panel text-center">
            <p className="text-lg text-mc-cyan mb-1">∞</p>
            <p className="text-[8px] text-mc-stone-light">NO WALLET LIMIT</p>
          </div>
        </div>
      </div>
    </div>
  );
}
