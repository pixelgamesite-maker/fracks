import { useState, useEffect, useMemo } from "react";
import { useReadContract, useReadContracts } from "wagmi";
import { formatUnits } from "viem";
import {
  CONTRACTS,
  FRACKS_NFT_ABI,
  FRACKS_FORGE_ABI,
} from "../lib/contracts";
import { getProfilesByWallets } from "../lib/supabase";

interface LeaderboardEntry {
  owner: string;
  username: string | null;
  nftCount: number;
  points: number;
  pendingPoints: number;
  totalPoints: number;
  earliestActivation: number;
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [usernameMap, setUsernameMap] = useState<Record<string, string>>({});

  // Read total supply
  const { data: totalSupply } = useReadContract({
    address: CONTRACTS.nft as `0x${string}`,
    abi: FRACKS_NFT_ABI,
    functionName: "totalSupply",
  });

  // Read forge stats
  const { data: forgeStats } = useReadContract({
    address: CONTRACTS.forge as `0x${string}`,
    abi: FRACKS_FORGE_ABI,
    functionName: "getStats",
  });

  const supply = totalSupply ? Number(totalSupply) : 0;

  // Batch read: for each token index, get tokenId, then NFT data + owner + pending points
  // Step 1: get all tokenIds via tokenByIndex
  const tokenByIndexContracts = useMemo(() => {
    if (supply === 0) return [];
    return Array.from({ length: Math.min(supply, 200) }, (_, i) => ({
      address: CONTRACTS.nft as `0x${string}`,
      abi: FRACKS_NFT_ABI,
      functionName: "tokenByIndex" as const,
      args: [BigInt(i)] as const,
    }));
  }, [supply]);

  const { data: tokenIdsData } = useReadContracts({
    contracts: tokenByIndexContracts,
    query: { enabled: tokenByIndexContracts.length > 0 },
  });

  // Extract token IDs
  const tokenIds = useMemo(() => {
    if (!tokenIdsData) return [];
    return tokenIdsData
      .filter((r) => r.status === "success")
      .map((r) => Number(r.result));
  }, [tokenIdsData]);

  // Step 2: batch read NFT data + owner + pending points for each token
  const detailContracts = useMemo(() => {
    if (tokenIds.length === 0) return [];
    const calls: any[] = [];
    for (const id of tokenIds) {
      // getNFTData
      calls.push({
        address: CONTRACTS.nft as `0x${string}`,
        abi: FRACKS_NFT_ABI,
        functionName: "getNFTData",
        args: [BigInt(id)],
      });
      // ownerOf
      calls.push({
        address: CONTRACTS.nft as `0x${string}`,
        abi: FRACKS_NFT_ABI,
        functionName: "ownerOf",
        args: [BigInt(id)],
      });
      // pendingPoints
      calls.push({
        address: CONTRACTS.forge as `0x${string}`,
        abi: FRACKS_FORGE_ABI,
        functionName: "pendingPoints",
        args: [BigInt(id)],
      });
    }
    return calls;
  }, [tokenIds]);

  const { data: detailsData } = useReadContracts({
    contracts: detailContracts,
    query: { enabled: detailContracts.length > 0 },
  });

  // Parse results into leaderboard entries
  useEffect(() => {
    if (!detailsData || tokenIds.length === 0) {
      if (supply === 0) setLoading(false);
      return;
    }

    // Aggregate by wallet
    const walletMap = new Map<string, {
      owner: string;
      nftCount: number;
      points: number;
      pendingPoints: number;
      earliestActivation: number;
    }>();
    const ownerSet = new Set<string>();

    for (let i = 0; i < tokenIds.length; i++) {
      const nftDataResult = detailsData[i * 3];
      const ownerResult = detailsData[i * 3 + 1];
      const pendingResult = detailsData[i * 3 + 2];

      if (
        nftDataResult?.status !== "success" ||
        ownerResult?.status !== "success"
      )
        continue;

      const nftData = nftDataResult.result as any;
      const owner = ownerResult.result as string;
      const pending =
        pendingResult?.status === "success"
          ? Number(pendingResult.result)
          : 0;

      // Only show activated NFTs (status === 1)
      if (Number(nftData.status) !== 1) continue;

      const claimed = Number(nftData.points);
      const activatedAt = Number(nftData.activatedAt);
      const key = owner.toLowerCase();
      ownerSet.add(key);

      const existing = walletMap.get(key);
      if (existing) {
        existing.nftCount += 1;
        existing.points += claimed;
        existing.pendingPoints += pending;
        existing.earliestActivation = Math.min(existing.earliestActivation, activatedAt);
      } else {
        walletMap.set(key, {
          owner,
          nftCount: 1,
          points: claimed,
          pendingPoints: pending,
          earliestActivation: activatedAt,
        });
      }
    }

    const results: LeaderboardEntry[] = Array.from(walletMap.values()).map((w) => ({
      owner: w.owner,
      username: null,
      nftCount: w.nftCount,
      points: w.points,
      pendingPoints: w.pendingPoints,
      totalPoints: w.points + w.pendingPoints,
      earliestActivation: w.earliestActivation,
    }));

    // Sort by total points descending
    results.sort((a, b) => b.totalPoints - a.totalPoints);

    setEntries(results);
    setLoading(false);

    // Fetch usernames for all owners
    const wallets = Array.from(ownerSet);
    if (wallets.length > 0) {
      getProfilesByWallets(wallets).then((map) => {
        setUsernameMap(map);
      });
    }
  }, [detailsData, tokenIds, supply]);

  // Parse forge stats
  const stats = forgeStats
    ? {
        totalActivations: Number((forgeStats as any)[0]),
        totalTokensBurned: Number(
          formatUnits((forgeStats as any)[1] as bigint, 18)
        ),
        totalPointsDistributed: Number((forgeStats as any)[2]),
        pointsPerDay: Number((forgeStats as any)[3]),
      }
    : null;

  const displayName = (entry: LeaderboardEntry) => {
    const uname = usernameMap[entry.owner.toLowerCase()];
    if (uname) return uname;
    return `${entry.owner.slice(0, 6)}...${entry.owner.slice(-4)}`;
  };

  const rankStyle = (rank: number) => {
    if (rank === 0)
      return "bg-accent-gold/10 border-accent-gold/30 text-accent-gold";
    if (rank === 1)
      return "bg-purple-400/10 border-purple-400/30 text-purple-400";
    if (rank === 2)
      return "bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan";
    return "bg-bg-secondary border-border-card text-text-muted";
  };

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-2">
            Leaderboard
          </h1>
          <p className="text-sm text-text-secondary">
            Top wallets by Rewards earned
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <div className="stat-card">
            <p className="text-lg font-heading font-bold text-purple-400">
              {stats ? stats.totalActivations : "--"}
            </p>
            <p className="text-[10px] text-text-muted uppercase tracking-wider mt-0.5">
              Activated
            </p>
          </div>
          <div className="stat-card">
            <p className="text-lg font-heading font-bold text-sunset-pink">
              {stats
                ? Math.floor(stats.totalTokensBurned).toLocaleString()
                : "--"}
            </p>
            <p className="text-[10px] text-text-muted uppercase tracking-wider mt-0.5">
              Tokens Burned
            </p>
          </div>
          <div className="stat-card">
            <p className="text-lg font-heading font-bold text-accent-cyan">
              {stats ? stats.totalPointsDistributed.toLocaleString() : "--"}
            </p>
            <p className="text-[10px] text-text-muted uppercase tracking-wider mt-0.5">
              Rewards Claimed
            </p>
          </div>
          <div className="stat-card">
            <p className="text-lg font-heading font-bold text-lavender">
              {supply > 0 ? supply : "--"}
            </p>
            <p className="text-[10px] text-text-muted uppercase tracking-wider mt-0.5">
              Total Supply
            </p>
          </div>
        </div>

        {/* Leaderboard Table */}
        {loading ? (
          <div className="card text-center py-16">
            <p className="text-sm text-text-muted">
              Loading leaderboard data from chain...
            </p>
          </div>
        ) : entries.length === 0 ? (
          <div className="card text-center py-16">
            <h2 className="font-heading text-xl font-bold text-text-primary mb-2">
              No activated NFTs yet
            </h2>
            <p className="text-sm text-text-muted max-w-sm mx-auto">
              Mint an NFT, burn your tokens to activate, and start earning
              Rewards to appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Header */}
            <div className="px-4 py-2 flex items-center gap-4 text-[10px] text-text-muted uppercase tracking-wider">
              <span className="w-10 text-center">Rank</span>
              <span className="flex-1">Holder</span>
              <span className="w-16 text-right">NFTs</span>
              <span className="w-24 text-right">Rewards</span>
            </div>

            {entries.map((entry, i) => (
              <div
                key={entry.owner}
                className={`card flex items-center gap-4 py-3 ${
                  i < 3 ? "border border-opacity-30" : ""
                }`}
              >
                {/* Rank */}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${rankStyle(
                    i
                  )}`}
                >
                  <span className="text-sm font-heading font-bold">
                    {i + 1}
                  </span>
                </div>

                {/* Name */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">
                    {displayName(entry)}
                  </p>
                  {usernameMap[entry.owner.toLowerCase()] && (
                    <p className="text-[10px] text-text-muted truncate">
                      {entry.owner.slice(0, 6)}...{entry.owner.slice(-4)}
                    </p>
                  )}
                </div>

                {/* NFT Count */}
                <div className="w-16 text-right">
                  <span className="text-xs text-text-secondary">
                    {entry.nftCount} {entry.nftCount === 1 ? "NFT" : "NFTs"}
                  </span>
                </div>

                {/* Points */}
                <div className="w-24 text-right">
                  <p className="text-sm font-heading font-bold text-lavender">
                    {entry.totalPoints.toLocaleString()}
                  </p>
                  {entry.pendingPoints > 0 && (
                    <p className="text-[10px] text-accent-green">
                      +{entry.pendingPoints} pending
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="card mt-6 border-l-2 border-accent-gold">
          <div className="flex gap-3">
            <span className="text-accent-gold shrink-0 text-xs font-bold">
              NOTE
            </span>
            <p className="text-sm text-text-secondary leading-relaxed">
              This is the Ink Sepolia testnet leaderboard. Rewards earned here
              will be used for mainnet whitelist allocation. Set your username in
              your Profile to display your name instead of your wallet.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
