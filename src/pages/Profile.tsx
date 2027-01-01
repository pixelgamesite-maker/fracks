import { useState, useEffect } from "react";
import { useAccount, useReadContract } from "wagmi";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import { formatUnits } from "viem";
import {
  CONTRACTS,
  FRACKS_NFT_ABI,
  FRACKS_TOKEN_ABI,
} from "../lib/contracts";
import {
  getOrCreateProfile,
  updateUsername,
  checkUsernameAvailable,
} from "../lib/supabase";

interface InkNFT {
  tokenId: string;
  name: string;
  image: string;
  collection: string;
}

export default function ProfilePage() {
  const { address, isConnected } = useAccount();
  const { openConnectModal } = useConnectModal();

  const [username, setUsername] = useState("");
  const [savedUsername, setSavedUsername] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [profileLoaded, setProfileLoaded] = useState(false);

  // Ink mainnet NFTs
  const [inkNFTs, setInkNFTs] = useState<InkNFT[]>([]);
  const [loadingNFTs, setLoadingNFTs] = useState(false);

  // Testnet data
  const { data: tokenBalance } = useReadContract({
    address: CONTRACTS.token as `0x${string}`,
    abi: FRACKS_TOKEN_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: userNFTsRaw } = useReadContract({
    address: CONTRACTS.nft as `0x${string}`,
    abi: FRACKS_NFT_ABI,
    functionName: "getNFTsByOwner",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const userNFTs = (() => {
    if (!userNFTsRaw) return [];
    const [tokenIds, data] = userNFTsRaw as [
      bigint[],
      { status: number; points: bigint; activatedAt: bigint; mintedAt: bigint }[]
    ];
    if (!tokenIds || !data) return [];
    return tokenIds.map((tokenId, i) => ({
      tokenId,
      status: data[i].status,
      points: data[i].points,
    }));
  })();

  const activatedCount = userNFTs.filter((n) => n.status === 1).length;
  const totalPoints = userNFTs.reduce((sum, n) => sum + Number(n.points), 0);

  // Load or create profile on wallet connect
  useEffect(() => {
    if (!address) {
      setProfileLoaded(false);
      setSavedUsername("");
      setUsername("");
      return;
    }

    getOrCreateProfile(address).then((profile) => {
      if (profile?.username) {
        setSavedUsername(profile.username);
        setUsername(profile.username);
      }
      setProfileLoaded(true);
    });
  }, [address]);

  // Fetch Ink mainnet NFTs
  useEffect(() => {
    if (!address) return;
    setLoadingNFTs(true);

    // Use Ink mainnet block explorer API (Blockscout)
    fetch(
      `https://explorer.inkonchain.com/api/v2/addresses/${address}/nft?type=ERC-721`
    )
      .then((r) => r.json())
      .then((data) => {
        if (data.items && Array.isArray(data.items)) {
          const nfts: InkNFT[] = data.items.map((item: any) => ({
            tokenId: item.id || item.token_id || "?",
            name:
              item.metadata?.name ||
              `${item.token?.name || "NFT"} #${item.id || item.token_id || "?"}`,
            image:
              item.metadata?.image ||
              item.image_url ||
              "",
            collection: item.token?.name || "Unknown",
          }));
          setInkNFTs(nfts);
        }
      })
      .catch(() => {
        // API might not be available, that's fine
      })
      .finally(() => setLoadingNFTs(false));
  }, [address]);

  const handleSaveUsername = async () => {
    setError("");
    setSuccess("");

    const trimmed = username.trim();
    if (!trimmed) {
      setError("Username cannot be empty");
      return;
    }
    if (trimmed.length < 3) {
      setError("Username must be at least 3 characters");
      return;
    }
    if (trimmed.length > 20) {
      setError("Username must be 20 characters or less");
      return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
      setError("Only letters, numbers, and underscores allowed");
      return;
    }

    if (trimmed === savedUsername) {
      setEditing(false);
      return;
    }

    setSaving(true);

    // Check availability
    const available = await checkUsernameAvailable(trimmed);
    if (!available) {
      setError("Username already taken");
      setSaving(false);
      return;
    }

    const { error: dbError } = await updateUsername(address!, trimmed);
    if (dbError) {
      setError(
        dbError.code === "23505"
          ? "Username already taken"
          : "Failed to save. Try again."
      );
    } else {
      setSavedUsername(trimmed);
      setSuccess("Username saved");
      setEditing(false);
      setTimeout(() => setSuccess(""), 3000);
    }

    setSaving(false);
  };

  const truncated = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : "";

  if (!isConnected) {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-2">
              Profile
            </h1>
            <p className="text-sm text-text-secondary">
              Connect your wallet to view your profile
            </p>
          </div>
          <div className="card text-center py-16">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-purple-400"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <p className="text-sm text-text-muted mb-6">
              Connect your wallet to create a profile and set your leaderboard
              username
            </p>
            <button
              onClick={openConnectModal}
              className="btn btn-primary text-base px-8 py-3.5"
            >
              Connect Wallet
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-2">
            Profile
          </h1>
          <p className="text-sm text-text-secondary">{truncated}</p>
        </div>

        {/* Username Section */}
        <div className="mb-8">
          <h2 className="font-heading text-sm font-bold text-text-muted uppercase tracking-wider mb-4">
            Display Name
          </h2>
          <div className="card">
            {!profileLoaded ? (
              <div className="text-center py-6">
                <p className="text-sm text-text-muted">Loading profile...</p>
              </div>
            ) : editing || !savedUsername ? (
              <div className="space-y-4">
                <p className="text-sm text-text-secondary">
                  {savedUsername
                    ? "Update your display name for the leaderboard"
                    : "Set a username so your name shows on the leaderboard instead of your wallet address"}
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSaveUsername();
                      }
                    }}
                    maxLength={20}
                    className="flex-1 bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors"
                  />
                  <button
                    onClick={handleSaveUsername}
                    disabled={saving}
                    className="btn btn-primary text-sm py-3 px-6 shrink-0"
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                  {savedUsername && (
                    <button
                      onClick={() => {
                        setEditing(false);
                        setUsername(savedUsername);
                        setError("");
                      }}
                      className="btn btn-ghost text-sm py-3 px-4 shrink-0"
                    >
                      Cancel
                    </button>
                  )}
                </div>
                {error && (
                  <p className="text-xs text-accent-red">{error}</p>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-heading font-bold text-text-primary">
                    {savedUsername}
                  </p>
                  <p className="text-xs text-text-muted mt-1">
                    This name shows on the leaderboard
                  </p>
                </div>
                <button
                  onClick={() => setEditing(true)}
                  className="btn btn-ghost text-sm py-2 px-4"
                >
                  Edit
                </button>
              </div>
            )}
            {success && (
              <p className="text-xs text-accent-green mt-3">{success}</p>
            )}
          </div>
        </div>

        {/* Testnet Stats */}
        <div className="mb-8">
          <h2 className="font-heading text-sm font-bold text-text-muted uppercase tracking-wider mb-4">
            Testnet Stats
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="stat-card">
              <p className="text-lg font-heading font-bold text-lavender mb-0.5">
                {userNFTs.length}
              </p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">
                NFTs Owned
              </p>
            </div>
            <div className="stat-card">
              <p className="text-lg font-heading font-bold text-accent-cyan mb-0.5">
                {activatedCount}
              </p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">
                Activated
              </p>
            </div>
            <div className="stat-card">
              <p className="text-lg font-heading font-bold text-accent-gold mb-0.5">
                {totalPoints.toLocaleString()}
              </p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">
                Rewards
              </p>
            </div>
            <div className="stat-card">
              <p className="text-lg font-heading font-bold text-accent-green mb-0.5">
                {tokenBalance !== undefined
                  ? Number(
                      formatUnits(tokenBalance as bigint, 18)
                    ).toLocaleString()
                  : "--"}
              </p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider">
                $FRACKS
              </p>
            </div>
          </div>
        </div>

        {/* Ink Mainnet NFTs */}
        <div>
          <h2 className="font-heading text-sm font-bold text-text-muted uppercase tracking-wider mb-4">
            Ink Chain NFTs (Mainnet)
          </h2>

          {loadingNFTs ? (
            <div className="card text-center py-12">
              <p className="text-sm text-text-muted">Loading NFTs...</p>
            </div>
          ) : inkNFTs.length === 0 ? (
            <div className="card text-center py-12">
              <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-bg-secondary border border-border-card flex items-center justify-center">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-text-muted"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="m21 15-5-5L5 21" />
                </svg>
              </div>
              <p className="text-sm text-text-muted">
                No NFTs found on Ink Chain mainnet
              </p>
              <p className="text-xs text-text-muted/60 mt-2">
                NFTs on Ink mainnet will appear here
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {inkNFTs.map((nft, i) => (
                <div key={i} className="card group overflow-hidden p-0">
                  {nft.image ? (
                    <div className="aspect-square bg-bg-secondary">
                      <img
                        src={
                          nft.image.startsWith("ipfs://")
                            ? nft.image.replace(
                                "ipfs://",
                                "https://ipfs.io/ipfs/"
                              )
                            : nft.image
                        }
                        alt={nft.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>
                  ) : (
                    <div className="aspect-square bg-bg-secondary flex items-center justify-center">
                      <span className="text-2xl text-text-muted">?</span>
                    </div>
                  )}
                  <div className="p-3">
                    <p className="text-sm font-medium text-text-primary truncate">
                      {nft.name}
                    </p>
                    <p className="text-[10px] text-text-muted mt-0.5 truncate">
                      {nft.collection}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
