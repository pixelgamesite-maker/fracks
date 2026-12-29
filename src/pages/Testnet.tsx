import { useState } from "react";
import { useAccount, useConnect } from "wagmi";
import { injected } from "wagmi/connectors";

interface NFTItem {
  id: number;
  status: "unactivated" | "activated";
  points: number;
  tokenBalance: number;
}

export default function TestnetPage() {
  const { isConnected } = useAccount();
  const { connect } = useConnect();

  const [quantity, setQuantity] = useState(1);
  const [isMinting, setIsMinting] = useState(false);
  const [showMintSuccess, setShowMintSuccess] = useState(false);

  const [selectedNFT, setSelectedNFT] = useState<NFTItem | null>(null);
  const [isBurning, setIsBurning] = useState(false);
  const [burnComplete, setBurnComplete] = useState(false);

  const maxMint = 50;

  const handleMint = async () => {
    if (!isConnected) {
      connect({ connector: injected() });
      return;
    }
    setIsMinting(true);
    setTimeout(() => {
      setShowMintSuccess(true);
      setIsMinting(false);
    }, 2000);
  };

  const handleBurn = async () => {
    if (!selectedNFT) return;
    setIsBurning(true);
    setTimeout(() => {
      setIsBurning(false);
      setBurnComplete(true);
    }, 3000);
  };

  const userNFTs: NFTItem[] = [];

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-2">
            Testnet
          </h1>
          <p className="text-sm text-text-secondary">
            Mint, activate, and earn on Ink Sepolia
          </p>
        </div>

        {/* MINT SECTION */}
        <div className="mb-10">
          <h2 className="font-heading text-sm font-bold text-text-muted uppercase tracking-wider mb-4">
            Mint
          </h2>

          <div className="card glow-purple">
            {showMintSuccess ? (
              <div className="text-center py-6">
                <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                  <span className="text-4xl font-bold text-purple-400">&#10003;</span>
                </div>
                <h3 className="font-heading text-xl font-bold text-text-primary mb-2">
                  Minted Successfully!
                </h3>
                <p className="text-sm text-accent-green mb-6">
                  +{(quantity * 1000).toLocaleString()} $FRACKS received
                </p>
                <button
                  onClick={() => setShowMintSuccess(false)}
                  className="w-full btn btn-primary py-3"
                >
                  Mint Another
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-center gap-5 mb-8 pt-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-11 h-11 rounded-xl bg-bg-secondary border border-border-card flex items-center justify-center text-lg text-text-secondary hover:text-text-primary hover:border-purple-500/40 transition-all"
                    disabled={isMinting}
                  >
                    &minus;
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

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Price</span>
                    <span className="text-text-primary">Free (Testnet)</span>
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
                </div>

                <button
                  onClick={handleMint}
                  disabled={isMinting}
                  className={`w-full btn py-4 text-base ${isMinting ? "btn-secondary" : "btn-primary"}`}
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

          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="stat-card">
              <p className="text-lg font-heading font-bold text-lavender mb-0.5">&infin;</p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">Supply</p>
            </div>
            <div className="stat-card">
              <p className="text-lg font-heading font-bold text-accent-green mb-0.5">1,000</p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">Per Mint</p>
            </div>
            <div className="stat-card">
              <p className="text-lg font-heading font-bold text-accent-cyan mb-0.5">&infin;</p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">Per Wallet</p>
            </div>
          </div>
        </div>

        {/* FORGE SECTION */}
        <div>
          <h2 className="font-heading text-sm font-bold text-text-muted uppercase tracking-wider mb-4">
            Forge
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div>
              <p className="text-xs text-text-muted mb-3">Your NFTs</p>
              {userNFTs.length === 0 ? (
                <div className="card text-center py-10">
                  <div className="text-2xl mb-3 text-text-muted">--</div>
                  <p className="text-sm text-text-muted">
                    No NFTs yet. Mint above to get started.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {userNFTs.map((nft) => (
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
                          <span className="text-sm font-bold">
                            {nft.status === "activated" ? "ON" : "OFF"}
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
                            <span>Tokens: <span className={nft.tokenBalance > 0 ? "text-accent-green" : "text-text-muted"}>{nft.tokenBalance.toLocaleString()}</span></span>
                            <span>Points: <span className="text-lavender">{nft.points}</span></span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-xs text-text-muted mb-3">Activate</p>
              <div className="card">
                {!selectedNFT ? (
                  <div className="text-center py-14">
                    <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-sunset-pink/10 border border-sunset-pink/20 flex items-center justify-center">
                      <span className="text-sm font-heading font-bold text-sunset-pink">BURN</span>
                    </div>
                    <p className="text-sm text-text-muted">
                      Select an inactive NFT to activate it
                    </p>
                  </div>
                ) : burnComplete ? (
                  <div className="text-center py-10">
                    <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center">
                      <span className="text-sm font-heading font-bold text-accent-cyan">ACTIVE</span>
                    </div>
                    <h3 className="font-heading text-xl font-bold text-text-primary mb-2">
                      Activated!
                    </h3>
                    <p className="text-sm text-text-secondary">
                      Fracks #{String(selectedNFT.id).padStart(3, "0")} is now earning points
                    </p>
                  </div>
                ) : (
                  <div className="py-4">
                    <div className="text-center mb-6">
                      <div className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center transition-all duration-500 ${
                        isBurning
                          ? "bg-sunset-pink/20 border border-sunset-pink/40 scale-110"
                          : "bg-bg-secondary border border-border-card"
                      }`}>
                        <span className="text-sm font-heading font-bold">{isBurning ? <span className="text-sunset-pink">BURN</span> : <span className="text-text-muted">FORGE</span>}</span>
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
                          <span className="text-accent-red font-medium">-1,000 $FRACKS</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-text-muted">Result</span>
                          <span className="text-accent-cyan font-medium">NFT Activated</span>
                        </div>
                      </div>

                      {isBurning ? (
                        <div className="text-center pt-2">
                          <p className="text-sm text-sunset-pink animate-pulse mb-3">Forging...</p>
                          <div className="progress-bar mx-auto max-w-xs">
                            <div
                              className="h-full rounded-full transition-all duration-[3000ms]"
                              style={{ width: "100%", background: "linear-gradient(90deg, #f87171, #ec4899)" }}
                            />
                          </div>
                        </div>
                      ) : (
                        <button onClick={handleBurn} className="w-full btn btn-primary py-3.5 mt-2">
                          Burn & Activate
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="card mt-4 border-l-2 border-accent-gold">
                <div className="flex gap-3">
                  <span className="text-accent-gold shrink-0 text-xs font-bold">NOTE</span>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Burning tokens is permanent and cannot be undone. Once activated, your NFT will begin earning points immediately.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card mt-8 border-l-2 border-purple-400">
          <div className="flex gap-3">
            <span className="text-purple-400 shrink-0 text-xs font-bold">INFO</span>
            <p className="text-sm text-text-secondary leading-relaxed">
              This is a testnet deployment. No real funds are required. Points earned on testnet will count towards your mainnet whitelist allocation.
            </p>
          </div>
        </div>

        {/* Tokenomics */}
        <div className="mt-16">
          <div className="text-center mb-10">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-text-primary mb-2">
              Tokenomics
            </h2>
            <p className="text-text-secondary text-xs">Testnet token distribution</p>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="stat-card">
              <p className="text-2xl font-heading font-bold text-lavender mb-0.5">&infin;</p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">NFT Supply</p>
            </div>
            <div className="stat-card">
              <p className="text-2xl font-heading font-bold text-accent-green mb-0.5">&infin;</p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">Token Supply</p>
            </div>
            <div className="stat-card">
              <p className="text-2xl font-heading font-bold text-accent-cyan mb-0.5">1,000</p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">Per NFT</p>
            </div>
          </div>

          <div className="card">
            <h3 className="font-heading text-sm font-bold text-text-primary mb-6 text-center uppercase tracking-wider">
              Distribution
            </h3>
            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-text-secondary">Minter Allocation</span>
                  <span className="text-lavender font-medium">Unlimited (Testnet)</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: "100%" }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-text-secondary">Liquidity Pool</span>
                  <span className="text-accent-cyan font-medium">56,000 (5.6%)</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: "5.6%",
                      background: "linear-gradient(90deg, #22d3ee, #06b6d4)",
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-text-secondary">Treasury</span>
                  <span className="text-accent-gold font-medium">56,000 (5.6%)</span>
                </div>
                <div className="progress-bar">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: "5.6%",
                      background: "linear-gradient(90deg, #fbbf24, #f59e0b)",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
