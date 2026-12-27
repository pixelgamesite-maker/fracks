"use client";

import { useState } from "react";
import { useAccount, useConnect } from "wagmi";
import { injected } from "wagmi/connectors";

interface NFTItem {
  id: number;
  status: "unactivated" | "activated";
  points: number;
  tokenBalance: number;
}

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
    setTimeout(() => {
      setIsBurning(false);
      setBurnComplete(true);
    }, 3000);
  };

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-2">
            The Forge
          </h1>
          <p className="text-sm text-text-secondary max-w-md mx-auto">
            Burn 1,000 $FRACKS tokens to activate your NFT and start earning reward points.
          </p>
        </div>

        {!isConnected ? (
          <div className="card max-w-md mx-auto text-center py-12">
            <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-purple-400">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
            </div>
            <p className="text-sm text-text-secondary mb-6">
              Connect your wallet to view your NFTs
            </p>
            <button
              onClick={() => connect({ connector: injected() })}
              className="btn btn-primary"
            >
              Connect Wallet
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* NFT Inventory */}
            <div>
              <h2 className="font-heading text-sm font-bold text-text-muted uppercase tracking-wider mb-4">
                Your NFTs
              </h2>
              <div className="space-y-3">
                {mockNFTs.map((nft) => (
                  <div
                    key={nft.id}
                    onClick={() => {
                      if (nft.status === "unactivated") {
                        setSelectedNFT(nft);
                        setBurnComplete(false);
                      }
                    }}
                    className={`card cursor-pointer transition-all ${
                      selectedNFT?.id === nft.id
                        ? "border-purple-500/50 bg-purple-500/5"
                        : ""
                    } ${nft.status === "activated" ? "opacity-60" : ""}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        nft.status === "activated"
                          ? "bg-accent-cyan/10 border border-accent-cyan/20"
                          : "bg-bg-secondary border border-border-card"
                      }`}>
                        <span className="text-lg">
                          {nft.status === "activated" ? "⚡" : "◇"}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-text-primary">
                            Fracks #{String(nft.id).padStart(3, "0")}
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            nft.status === "activated"
                              ? "bg-accent-cyan/15 text-accent-cyan"
                              : "bg-bg-secondary text-text-muted"
                          }`}>
                            {nft.status === "activated" ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <div className="flex gap-4 text-xs text-text-muted">
                          <span>
                            Tokens:{" "}
                            <span className={nft.tokenBalance > 0 ? "text-accent-green" : "text-text-muted"}>
                              {nft.tokenBalance.toLocaleString()}
                            </span>
                          </span>
                          <span>
                            Points:{" "}
                            <span className="text-lavender">{nft.points}</span>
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
              <h2 className="font-heading text-sm font-bold text-text-muted uppercase tracking-wider mb-4">
                Forge
              </h2>
              <div className="card">
                {!selectedNFT ? (
                  <div className="text-center py-14">
                    <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-sunset-pink/10 border border-sunset-pink/20 flex items-center justify-center">
                      <span className="text-2xl">🔥</span>
                    </div>
                    <p className="text-sm text-text-muted">
                      Select an inactive NFT to activate it
                    </p>
                  </div>
                ) : burnComplete ? (
                  <div className="text-center py-10">
                    <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center">
                      <span className="text-3xl">⚡</span>
                    </div>
                    <h3 className="font-heading text-xl font-bold text-text-primary mb-2">
                      Activated!
                    </h3>
                    <p className="text-sm text-text-secondary mb-6">
                      Fracks #{String(selectedNFT.id).padStart(3, "0")} is now earning points
                    </p>
                    <a href="/leaderboard">
                      <button className="btn btn-primary">
                        View Leaderboard
                      </button>
                    </a>
                  </div>
                ) : (
                  <div className="py-4">
                    <div className="text-center mb-6">
                      <div className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center transition-all duration-500 ${
                        isBurning
                          ? "bg-sunset-pink/20 border border-sunset-pink/40 scale-110"
                          : "bg-bg-secondary border border-border-card"
                      }`}>
                        <span className="text-3xl">{isBurning ? "🔥" : "⚒️"}</span>
                      </div>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="text-center">
                        <span className="text-sm font-medium text-text-primary">
                          Fracks #{String(selectedNFT.id).padStart(3, "0")}
                        </span>
                      </div>

                      <div className="bg-bg-secondary/50 rounded-xl p-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-text-muted">Tokens to burn</span>
                          <span className="text-accent-red font-medium">−1,000 $FRACKS</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-text-muted">Result</span>
                          <span className="text-accent-cyan font-medium">NFT Activated ⚡</span>
                        </div>
                      </div>

                      {isBurning ? (
                        <div className="text-center pt-2">
                          <p className="text-sm text-sunset-pink animate-pulse mb-3">Forging...</p>
                          <div className="progress-bar mx-auto max-w-xs">
                            <div
                              className="h-full rounded-full transition-all duration-[3000ms]"
                              style={{
                                width: "100%",
                                background: "linear-gradient(90deg, #f87171, #ec4899)",
                              }}
                            />
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={handleBurn}
                          className="w-full btn btn-primary py-3.5 mt-2"
                        >
                          Burn & Activate
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Warning */}
              <div className="card mt-4 border-l-2 border-accent-gold">
                <div className="flex gap-3">
                  <span className="text-accent-gold shrink-0">⚠</span>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Burning tokens is permanent and cannot be undone. Once activated,
                    your NFT will begin earning points immediately.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
