"use client";

import { useState } from "react";
import { useAccount, useConnect } from "wagmi";
import { injected } from "wagmi/connectors";
import MinecraftBlock from "@/components/MinecraftBlock";

interface NFTItem {
  id: number;
  status: "unactivated" | "activated";
  points: number;
  tokenBalance: number;
}

// Mock data for demo
const mockNFTs: NFTItem[] = [
  { id: 1, status: "unactivated", points: 0, tokenBalance: 1000 },
  { id: 2, status: "activated", points: 450, tokenBalance: 0 },
  { id: 3, status: "unactivated", points: 0, tokenBalance: 1000 },
];

export default function ActivatePage() {
  const { isConnected } = useAccount();
  const { connect } = useConnect();
  const [selectedNFT, setSelectedNFT] = useState<NFTItem | null>(null);
  const [isBurning, setIsBurning] = useState(false);
  const [burnComplete, setBurnComplete] = useState(false);

  const handleBurn = async () => {
    if (!selectedNFT) return;
    setIsBurning(true);
    // Simulate burn animation
    setTimeout(() => {
      setIsBurning(false);
      setBurnComplete(true);
    }, 3000);
  };

  return (
    <div className="min-h-screen relative">
      {/* Background - forge/lava theme */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #1a0505 0%, #2d0a0a 30%, #3d1510 60%, #2d1b0e 100%)",
        }}
      />

      {/* Lava glow effect at bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32"
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, rgba(255, 100, 0, 0.1) 50%, rgba(255, 60, 0, 0.2) 100%)",
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-12 sm:py-20">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-2xl sm:text-4xl text-mc-gold mb-4">
            🔥 THE FORGE
          </h1>
          <p className="text-[10px] text-mc-stone-light max-w-md mx-auto">
            BURN YOUR 1,000 $FRACKS TOKENS TO ACTIVATE YOUR NFT AND START
            EARNING REWARD POINTS
          </p>
        </div>

        {!isConnected ? (
          <div className="mc-panel max-w-md mx-auto text-center">
            <MinecraftBlock variant="stone" size={80}>
              <span className="text-2xl absolute inset-0 flex items-center justify-center">
                🔒
              </span>
            </MinecraftBlock>
            <p className="text-xs text-mc-stone-light my-6">
              CONNECT YOUR WALLET TO VIEW YOUR NFTS
            </p>
            <button
              onClick={() => connect({ connector: injected() })}
              className="mc-btn mc-btn-primary text-xs"
            >
              CONNECT WALLET
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* NFT Inventory */}
            <div>
              <h2 className="text-sm text-mc-gold mb-4">YOUR INVENTORY</h2>
              <div className="space-y-4">
                {mockNFTs.map((nft) => (
                  <div
                    key={nft.id}
                    onClick={() => {
                      if (nft.status === "unactivated") {
                        setSelectedNFT(nft);
                        setBurnComplete(false);
                      }
                    }}
                    className={`mc-panel cursor-pointer transition-all ${
                      selectedNFT?.id === nft.id
                        ? "border-mc-gold"
                        : "hover:border-mc-stone-light"
                    } ${nft.status === "activated" ? "opacity-70" : ""}`}
                  >
                    <div className="flex items-center gap-4">
                      <MinecraftBlock
                        variant={
                          nft.status === "activated" ? "diamond" : "stone"
                        }
                        size={56}
                        glowing={nft.status === "activated"}
                      >
                        <span className="text-lg absolute inset-0 flex items-center justify-center">
                          {nft.status === "activated" ? "⚡" : "📦"}
                        </span>
                      </MinecraftBlock>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs text-mc-white">
                            FRACKS #{String(nft.id).padStart(3, "0")}
                          </span>
                          <span
                            className={`text-[7px] px-2 py-0.5 ${
                              nft.status === "activated"
                                ? "bg-mc-cyan text-white"
                                : "bg-mc-stone-dark text-mc-stone-light"
                            }`}
                          >
                            {nft.status.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex gap-4 text-[8px]">
                          <span className="text-mc-stone-light">
                            TOKENS:{" "}
                            <span
                              className={
                                nft.tokenBalance > 0
                                  ? "text-mc-green-light"
                                  : "text-mc-stone-dark"
                              }
                            >
                              {nft.tokenBalance.toLocaleString()}
                            </span>
                          </span>
                          <span className="text-mc-stone-light">
                            POINTS:{" "}
                            <span className="text-mc-gold">{nft.points}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Forge / Burn Area */}
            <div>
              <h2 className="text-sm text-mc-gold mb-4">THE FURNACE</h2>
              <div className="mc-panel">
                {!selectedNFT ? (
                  <div className="text-center py-12">
                    <MinecraftBlock variant="stone" size={80}>
                      <span className="text-2xl absolute inset-0 flex items-center justify-center">
                        🔥
                      </span>
                    </MinecraftBlock>
                    <p className="text-[9px] text-mc-stone-light mt-6">
                      SELECT AN UNACTIVATED NFT TO BURN ITS TOKENS
                    </p>
                  </div>
                ) : burnComplete ? (
                  <div className="text-center py-8">
                    <div className="animate-float">
                      <MinecraftBlock variant="diamond" size={96} glowing>
                        <span className="text-3xl absolute inset-0 flex items-center justify-center">
                          ⚡
                        </span>
                      </MinecraftBlock>
                    </div>
                    <p className="text-sm text-mc-gold mt-6 mb-2">
                      NFT ACTIVATED!
                    </p>
                    <p className="text-[8px] text-mc-stone-light mb-6">
                      FRACKS #{String(selectedNFT.id).padStart(3, "0")} IS NOW
                      EARNING POINTS
                    </p>
                    <a href="/leaderboard">
                      <button className="mc-btn mc-btn-gold text-[9px]">
                        VIEW LEADERBOARD
                      </button>
                    </a>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    {/* Furnace animation */}
                    <div
                      className={`transition-all duration-500 ${
                        isBurning ? "scale-110" : ""
                      }`}
                    >
                      <MinecraftBlock
                        variant={isBurning ? "gold" : "stone"}
                        size={96}
                        glowing={isBurning}
                      >
                        <span className="text-3xl absolute inset-0 flex items-center justify-center">
                          {isBurning ? "🔥" : "⚒️"}
                        </span>
                      </MinecraftBlock>
                    </div>

                    <div className="mt-6 space-y-3">
                      <p className="text-xs text-mc-white">
                        FRACKS #{String(selectedNFT.id).padStart(3, "0")}
                      </p>

                      <div className="mc-panel bg-black/30 p-3">
                        <div className="flex justify-between text-[8px] mb-2">
                          <span className="text-mc-stone-light">
                            TOKENS TO BURN
                          </span>
                          <span className="text-mc-red">
                            -1,000 $FRACKS
                          </span>
                        </div>
                        <div className="flex justify-between text-[8px]">
                          <span className="text-mc-stone-light">RESULT</span>
                          <span className="text-mc-cyan">
                            NFT ACTIVATED ⚡
                          </span>
                        </div>
                      </div>

                      {isBurning ? (
                        <div>
                          <p className="text-[9px] text-mc-gold animate-pulse mb-3">
                            FORGING...
                          </p>
                          <div className="mc-progress-bar mx-auto max-w-xs">
                            <div
                              className="h-full transition-all duration-3000"
                              style={{
                                width: "100%",
                                background:
                                  "repeating-linear-gradient(90deg, #b02e26 0px, #b02e26 8px, #ff4400 8px, #ff4400 16px)",
                                animation: "none",
                              }}
                            />
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={handleBurn}
                          className="mc-btn mc-btn-danger text-[9px] w-full mt-4"
                        >
                          🔥 BURN 1,000 TOKENS & ACTIVATE
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Warning */}
              <div className="mc-panel mt-4 border-l-4 border-l-mc-gold">
                <p className="text-[7px] text-mc-gold mb-1">⚠️ WARNING</p>
                <p className="text-[7px] text-mc-stone-light">
                  BURNING TOKENS IS PERMANENT AND CANNOT BE UNDONE. ONCE
                  ACTIVATED, YOUR NFT WILL BEGIN EARNING POINTS IMMEDIATELY.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
