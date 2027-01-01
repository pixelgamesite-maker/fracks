import { useState, useEffect } from "react";

const SAMPLE_IMAGES = [
  "/images/sample-1.jpg",
  "/images/sample-2.jpg",
  "/images/sample-3.jpg",
  "/images/sample-4.jpg",
  "/images/sample-5.jpg",
];
import {
  useAccount,
  useReadContract,
  useReadContracts,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import { formatUnits, parseUnits } from "viem";
import {
  CONTRACTS,
  FRACKS_NFT_ABI,
  FRACKS_TOKEN_ABI,
  FRACKS_FORGE_ABI,
} from "../lib/contracts";

/** Current unix time in seconds, re-rendering every `intervalMs` for live counters. */
function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  useEffect(() => {
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

interface NFTData {
  tokenId: bigint;
  status: number; // 0=UNACTIVATED, 1=ACTIVATED, 2=RETIRED
  points: bigint;
  mintedAt: bigint;
  activatedAt: bigint;
}

export default function TestnetPage() {
  const { address, isConnected } = useAccount();
  const { openConnectModal } = useConnectModal();

  const [quantity, setQuantity] = useState(1);
  const [showcaseIdx, setShowcaseIdx] = useState(0);

  // Auto-rotate showcase images
  useEffect(() => {
    const id = setInterval(() => {
      setShowcaseIdx((prev) => (prev + 1) % SAMPLE_IMAGES.length);
    }, 3000);
    return () => clearInterval(id);
  }, []);
  const [showMintSuccess, setShowMintSuccess] = useState(false);
  const [selectedNFT, setSelectedNFT] = useState<NFTData | null>(null);

  const maxPerWallet = 3;

  // --- Read contract data ---

  const { data: totalSupply, refetch: refetchSupply } = useReadContract({
    address: CONTRACTS.nft as `0x${string}`,
    abi: FRACKS_NFT_ABI,
    functionName: "totalSupply",
  });

  const { data: mintActive } = useReadContract({
    address: CONTRACTS.nft as `0x${string}`,
    abi: FRACKS_NFT_ABI,
    functionName: "mintActive",
  });

  const { data: tokenBalance, refetch: refetchTokenBalance } = useReadContract({
    address: CONTRACTS.token as `0x${string}`,
    abi: FRACKS_TOKEN_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: userNFTsRaw, refetch: refetchNFTs } = useReadContract({
    address: CONTRACTS.nft as `0x${string}`,
    abi: FRACKS_NFT_ABI,
    functionName: "getNFTsByOwner",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: CONTRACTS.token as `0x${string}`,
    abi: FRACKS_TOKEN_ABI,
    functionName: "allowance",
    args: address ? [address, CONTRACTS.forge as `0x${string}`] : undefined,
    query: { enabled: !!address },
  });

  // Parse NFT data from two-array return: [tokenIds[], data[]]
  const userNFTs: NFTData[] = (() => {
    if (!userNFTsRaw) return [];
    const [tokenIds, data] = userNFTsRaw as [bigint[], { status: number; points: bigint; activatedAt: bigint; mintedAt: bigint }[]];
    if (!tokenIds || !data) return [];
    return tokenIds.map((tokenId, i) => ({
      tokenId,
      status: data[i].status,
      points: data[i].points,
      activatedAt: data[i].activatedAt,
      mintedAt: data[i].mintedAt,
    }));
  })();

  // Pending points for selected NFT
  const { data: pendingPoints, refetch: refetchPendingPoints } =
    useReadContract({
      address: CONTRACTS.forge as `0x${string}`,
      abi: FRACKS_FORGE_ABI,
      functionName: "pendingPoints",
      args: selectedNFT ? [selectedNFT.tokenId] : undefined,
      query: { enabled: !!selectedNFT && selectedNFT.status === 1 },
    });

  // --- Live points counter (mirrors the contract: pointsPerDay accrual) ---
  const now = useNow(1000);

  // Base accrual rate (owner-adjustable on-chain, so read it live).
  const { data: pointsPerDay } = useReadContract({
    address: CONTRACTS.forge as `0x${string}`,
    abi: FRACKS_FORGE_ABI,
    functionName: "pointsPerDay",
  });

  // The per-NFT accrual clock: lastClaimTime, batched for every active NFT.
  const activeTokenIds = userNFTs
    .filter((n) => n.status === 1)
    .map((n) => n.tokenId);

  const { data: lastClaims, refetch: refetchLastClaims } = useReadContracts({
    contracts: activeTokenIds.map((tokenId) => ({
      address: CONTRACTS.forge as `0x${string}`,
      abi: FRACKS_FORGE_ABI,
      functionName: "lastClaimTime" as const,
      args: [tokenId] as const,
    })),
    query: { enabled: activeTokenIds.length > 0 },
  });

  const lastClaimMap: Record<number, bigint> = {};
  activeTokenIds.forEach((tokenId, i) => {
    const r = lastClaims?.[i];
    if (r && r.status === "success") {
      lastClaimMap[Number(tokenId)] = r.result as bigint;
    }
  });

  // Live total points for one NFT: stored points + accrual since last claim.
  const livePoints = (nft: NFTData): number => {
    const base = Number(nft.points);
    const last = lastClaimMap[Number(nft.tokenId)];
    if (nft.status !== 1 || last === undefined || last === 0n) return base;
    const rate = Number(pointsPerDay ?? 10n); // points per day
    const elapsed = Math.max(0, now - Number(last));
    return base + (rate * elapsed) / 86_400;
  };

  // --- Write contract calls ---

  const {
    writeContract: writeMint,
    data: mintHash,
    isPending: isMintPending,
    error: mintError,
    reset: resetMint,
  } = useWriteContract();

  const {
    writeContract: writeApprove,
    data: approveHash,
    isPending: isApprovePending,
    error: approveError,
    reset: resetApprove,
  } = useWriteContract();

  const {
    writeContract: writeActivate,
    data: activateHash,
    isPending: isActivatePending,
    error: activateError,
    reset: resetActivate,
  } = useWriteContract();

  const {
    writeContract: writeClaim,
    data: claimHash,
    isPending: isClaimPending,
    error: claimError,
    reset: resetClaim,
  } = useWriteContract();

  // --- Wait for tx receipts ---

  const { isLoading: mintConfirming, isSuccess: mintConfirmed } =
    useWaitForTransactionReceipt({ hash: mintHash });

  const { isLoading: approveConfirming, isSuccess: approveConfirmed } =
    useWaitForTransactionReceipt({ hash: approveHash });

  const { isLoading: activateConfirming, isSuccess: activateConfirmed } =
    useWaitForTransactionReceipt({ hash: activateHash });

  const { isLoading: claimConfirming, isSuccess: claimConfirmed } =
    useWaitForTransactionReceipt({ hash: claimHash });

  // --- Effects: refetch on confirmations ---

  useEffect(() => {
    if (mintConfirmed) {
      setShowMintSuccess(true);
      refetchSupply();
      refetchTokenBalance();
      refetchNFTs();
    }
  }, [mintConfirmed]);

  useEffect(() => {
    if (approveConfirmed) {
      refetchAllowance();
    }
  }, [approveConfirmed]);

  useEffect(() => {
    if (activateConfirmed) {
      refetchNFTs();
      refetchTokenBalance();
      setSelectedNFT(null);
    }
  }, [activateConfirmed]);

  useEffect(() => {
    if (claimConfirmed) {
      refetchNFTs();
      refetchPendingPoints();
      refetchLastClaims();
    }
  }, [claimConfirmed]);

  // --- Handlers ---

  const handleMint = () => {
    if (!isConnected) {
      openConnectModal?.();
      return;
    }
    resetMint();
    writeMint({
      address: CONTRACTS.nft as `0x${string}`,
      abi: FRACKS_NFT_ABI,
      functionName: "mint",
      args: [BigInt(quantity)],
    });
  };

  const activationCost = parseUnits("1000", 18);
  const needsApproval =
    allowance !== undefined && (allowance as bigint) < activationCost;

  const handleApprove = () => {
    resetApprove();
    writeApprove({
      address: CONTRACTS.token as `0x${string}`,
      abi: FRACKS_TOKEN_ABI,
      functionName: "approve",
      args: [CONTRACTS.forge as `0x${string}`, activationCost],
    });
  };

  const handleActivate = () => {
    if (!selectedNFT) return;
    resetActivate();
    writeActivate({
      address: CONTRACTS.forge as `0x${string}`,
      abi: FRACKS_FORGE_ABI,
      functionName: "activate",
      args: [selectedNFT.tokenId],
    });
  };

  const handleClaim = (tokenId: bigint) => {
    resetClaim();
    writeClaim({
      address: CONTRACTS.forge as `0x${string}`,
      abi: FRACKS_FORGE_ABI,
      functionName: "claimPoints",
      args: [tokenId],
    });
  };

  // --- Mint limit ---
  const owned = userNFTs.length;
  const mintableLeft = Math.max(0, maxPerWallet - owned);
  const maxQty = Math.max(1, mintableLeft);
  const walletFull = isConnected && owned >= maxPerWallet;

  // Clamp quantity when limit changes
  useEffect(() => {
    setQuantity((q) => Math.min(Math.max(1, q), maxQty));
  }, [maxQty]);

  const statusLabel = (s: number) =>
    s === 0 ? "Inactive" : s === 1 ? "Active" : "Retired";
  const statusColor = (s: number) =>
    s === 1
      ? "bg-accent-cyan/15 text-accent-cyan"
      : s === 2
      ? "bg-red-500/15 text-red-400"
      : "bg-bg-secondary text-text-muted";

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
          {isConnected && tokenBalance !== undefined && (
            <p className="text-xs text-accent-green mt-2">
              Balance: {Number(formatUnits(tokenBalance as bigint, 18)).toLocaleString()} $FRACKS
            </p>
          )}
          <a
            href="https://faucet.inkfnd.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 mt-3 px-4 py-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-sm text-purple-300 hover:bg-purple-500/20 hover:border-purple-500/50 transition-all"
          >
            <span>🚰</span> Claim Faucet Tokens
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
          </a>
        </div>

        {/* MINT SECTION */}
        <div className="mb-10">
          <h2 className="font-heading text-sm font-bold text-text-muted uppercase tracking-wider mb-4">
            Mint
          </h2>

          {/* NFT Showcase */}
          <div className="relative w-full aspect-square max-w-xs mx-auto mb-6 rounded-2xl overflow-hidden border border-border-card">
            {SAMPLE_IMAGES.map((src, i) => (
              <img
                key={src}
                src={src}
                alt={`Fracks sample ${i + 1}`}
                className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
                style={{ opacity: i === showcaseIdx ? 1 : 0 }}
              />
            ))}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {SAMPLE_IMAGES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setShowcaseIdx(i)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === showcaseIdx ? "bg-white scale-110" : "bg-white/40"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="card glow-purple">
            {showMintSuccess ? (
              <div className="text-center py-6">
                <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                  <span className="text-4xl font-bold text-purple-400">
                    &#10003;
                  </span>
                </div>
                <h3 className="font-heading text-xl font-bold text-text-primary mb-2">
                  Minted Successfully!
                </h3>
                <p className="text-sm text-accent-green mb-6">
                  +{(quantity * 1000).toLocaleString()} $FRACKS received
                </p>
                <button
                  onClick={() => {
                    resetMint();
                    setShowMintSuccess(false);
                  }}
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
                    disabled={isMintPending}
                  >
                    &minus;
                  </button>
                  <div className="w-20 h-20 rounded-2xl bg-bg-secondary border border-border-card flex items-center justify-center">
                    <span className="text-3xl font-heading font-bold text-text-primary">
                      {quantity}
                    </span>
                  </div>
                  <button
                    onClick={() => setQuantity(Math.min(maxQty, quantity + 1))}
                    className="w-11 h-11 rounded-xl bg-bg-secondary border border-border-card flex items-center justify-center text-lg text-text-secondary hover:text-text-primary hover:border-purple-500/40 transition-all"
                    disabled={isMintPending}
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
                  disabled={isMintPending || mintConfirming || walletFull || (mintActive !== undefined && !(mintActive as boolean))}
                  className={`w-full btn py-4 text-base ${
                    isMintPending || mintConfirming ? "btn-secondary" : "btn-primary"
                  }`}
                >
                  {!isConnected
                    ? "Connect Wallet to Mint"
                    : walletFull
                    ? `Max ${maxPerWallet} NFTs per wallet reached`
                    : isMintPending
                    ? "Confirm in Wallet..."
                    : mintConfirming
                    ? "Minting..."
                    : mintActive === false
                    ? "Minting Paused"
                    : `Mint ${quantity} NFT${quantity > 1 ? "s" : ""}`}
                </button>

                {mintError && (
                  <p className="text-xs text-red-400 mt-3 text-center">
                    {(mintError as any).shortMessage ?? "Transaction failed. Try again."}
                  </p>
                )}
              </>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="stat-card">
              <p className="text-lg font-heading font-bold text-lavender mb-0.5">
                {totalSupply !== undefined
                  ? Number(totalSupply).toLocaleString()
                  : "--"}
              </p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">
                Minted
              </p>
            </div>
            <div className="stat-card">
              <p className="text-lg font-heading font-bold text-accent-green mb-0.5">
                1,000
              </p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">
                Per Mint
              </p>
            </div>
            <div className="stat-card">
              <p className="text-lg font-heading font-bold text-accent-cyan mb-0.5">
                {maxPerWallet}
              </p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">
                Per Wallet
              </p>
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
              {!isConnected ? (
                <div className="card text-center py-10">
                  <div className="text-2xl mb-3 text-text-muted">--</div>
                  <p className="text-sm text-text-muted">
                    Connect wallet to view your NFTs
                  </p>
                </div>
              ) : userNFTs.length === 0 ? (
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
                      key={Number(nft.tokenId)}
                      onClick={() => {
                        if (nft.status === 0) {
                          setSelectedNFT(nft);
                        }
                      }}
                      className={`card transition-all ${
                        nft.status === 0 ? "cursor-pointer" : ""
                      } ${
                        selectedNFT &&
                        Number(selectedNFT.tokenId) === Number(nft.tokenId)
                          ? "border-purple-500/50 bg-purple-500/5"
                          : ""
                      } ${nft.status === 2 ? "opacity-40" : ""}`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-12 h-12 rounded-xl overflow-hidden shrink-0 border ${
                            nft.status === 1
                              ? "border-accent-cyan/30"
                              : nft.status === 2
                              ? "border-border-card opacity-50"
                              : "border-border-card"
                          }`}
                        >
                          <img
                            src="/images/logo.png"
                            alt={`Fracks #${String(Number(nft.tokenId)).padStart(3, "0")}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-text-primary">
                              Fracks #
                              {String(Number(nft.tokenId)).padStart(3, "0")}
                            </span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColor(
                                nft.status
                              )}`}
                            >
                              {statusLabel(nft.status)}
                            </span>
                          </div>
                          <div className="flex gap-4 text-xs text-text-muted">
                            <span>
                              Rewards:{" "}
                              <span className="text-lavender tabular-nums">
                                {nft.status === 1
                                  ? livePoints(nft).toLocaleString(undefined, {
                                      minimumFractionDigits: 4,
                                      maximumFractionDigits: 4,
                                    })
                                  : Number(nft.points).toLocaleString()}
                              </span>
                            </span>
                          </div>
                        </div>
                        {nft.status === 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleClaim(nft.tokenId);
                            }}
                            disabled={isClaimPending}
                            className="btn btn-primary text-xs px-3 py-1.5"
                          >
                            {isClaimPending ? "..." : "Claim"}
                          </button>
                        )}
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
                      <span className="text-sm font-heading font-bold text-sunset-pink">
                        BURN
                      </span>
                    </div>
                    <p className="text-sm text-text-muted">
                      Select an inactive NFT to activate it
                    </p>
                  </div>
                ) : activateConfirmed ? (
                  <div className="text-center py-10">
                    <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center">
                      <span className="text-sm font-heading font-bold text-accent-cyan">
                        ACTIVE
                      </span>
                    </div>
                    <h3 className="font-heading text-xl font-bold text-text-primary mb-2">
                      Activated!
                    </h3>
                    <p className="text-sm text-text-secondary">
                      Fracks #
                      {String(Number(selectedNFT.tokenId)).padStart(3, "0")} is
                      now earning Rewards
                    </p>
                  </div>
                ) : (
                  <div className="py-4">
                    <div className="text-center mb-6">
                      <div
                        className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center transition-all duration-500 ${
                          isActivatePending || isApprovePending
                            ? "bg-sunset-pink/20 border border-sunset-pink/40 scale-110"
                            : "bg-bg-secondary border border-border-card"
                        }`}
                      >
                        <span className="text-sm font-heading font-bold">
                          {isActivatePending || isApprovePending ? (
                            <span className="text-sunset-pink">BURN</span>
                          ) : (
                            <span className="text-text-muted">FORGE</span>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="text-center">
                        <span className="text-sm font-medium text-text-primary">
                          Fracks #
                          {String(Number(selectedNFT.tokenId)).padStart(
                            3,
                            "0"
                          )}
                        </span>
                      </div>
                      <div className="bg-bg-secondary/50 rounded-xl p-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-text-muted">
                            Tokens to burn
                          </span>
                          <span className="text-accent-red font-medium">
                            -1,000 $FRACKS
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-text-muted">Result</span>
                          <span className="text-accent-cyan font-medium">
                            NFT Activated
                          </span>
                        </div>
                      </div>

                      {needsApproval ? (
                        <button
                          onClick={handleApprove}
                          disabled={isApprovePending}
                          className="w-full btn btn-primary py-3.5 mt-2"
                        >
                          {isApprovePending
                            ? "Approve in Wallet..."
                            : "Approve $FRACKS"}
                        </button>
                      ) : (
                        <button
                          onClick={handleActivate}
                          disabled={isActivatePending}
                          className="w-full btn btn-primary py-3.5 mt-2"
                        >
                          {isActivatePending
                            ? "Confirm in Wallet..."
                            : "Burn & Activate"}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="card mt-4 border-l-2 border-accent-gold">
                <div className="flex gap-3">
                  <span className="text-accent-gold shrink-0 text-xs font-bold">
                    NOTE
                  </span>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Burning tokens is permanent and cannot be undone. Once
                    activated, your NFT will begin earning Rewards immediately.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card mt-8 border-l-2 border-purple-400">
          <div className="flex gap-3">
            <span className="text-purple-400 shrink-0 text-xs font-bold">
              INFO
            </span>
            <p className="text-sm text-text-secondary leading-relaxed">
              This is a testnet deployment. No real funds are required. Rewards
              earned on testnet will count towards your mainnet whitelist
              allocation.
            </p>
          </div>
        </div>

        {/* Tokenomics */}
        <div className="mt-16">
          <div className="text-center mb-10">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-text-primary mb-2">
              Tokenomics
            </h2>
            <p className="text-text-secondary text-xs">
              Testnet token distribution
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="stat-card">
              <p className="text-2xl font-heading font-bold text-lavender mb-0.5">
                &infin;
              </p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">
                NFT Supply
              </p>
            </div>
            <div className="stat-card">
              <p className="text-2xl font-heading font-bold text-accent-green mb-0.5">
                &infin;
              </p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">
                Token Supply
              </p>
            </div>
            <div className="stat-card">
              <p className="text-2xl font-heading font-bold text-accent-cyan mb-0.5">
                1,000
              </p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">
                Per NFT
              </p>
            </div>
          </div>

          <div className="card">
            <h3 className="font-heading text-sm font-bold text-text-primary mb-6 text-center uppercase tracking-wider">
              Distribution
            </h3>
            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-text-secondary">
                    Minter Allocation
                  </span>
                  <span className="text-lavender font-medium">
                    Unlimited (Testnet)
                  </span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: "100%" }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-text-secondary">Liquidity Pool</span>
                  <span className="text-accent-cyan font-medium">
                    56,000 (5.6%)
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: "5.6%",
                      background:
                        "linear-gradient(90deg, #22d3ee, #06b6d4)",
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-text-secondary">Treasury</span>
                  <span className="text-accent-gold font-medium">
                    56,000 (5.6%)
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: "5.6%",
                      background:
                        "linear-gradient(90deg, #fbbf24, #f59e0b)",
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
