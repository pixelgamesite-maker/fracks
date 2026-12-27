"use client";

interface LeaderboardEntry {
  rank: number;
  nftId: number;
  owner: string;
  points: number;
  activatedAt: string;
}

const mockLeaderboard: LeaderboardEntry[] = [
  { rank: 1, nftId: 42, owner: "0x1234...5678", points: 2450, activatedAt: "2024-01-15" },
  { rank: 2, nftId: 7, owner: "0xABCD...EF01", points: 1820, activatedAt: "2024-01-16" },
  { rank: 3, nftId: 156, owner: "0x9876...5432", points: 1340, activatedAt: "2024-01-17" },
  { rank: 4, nftId: 333, owner: "0xFEDC...BA98", points: 980, activatedAt: "2024-01-18" },
  { rank: 5, nftId: 501, owner: "0x2468...1357", points: 750, activatedAt: "2024-01-19" },
  { rank: 6, nftId: 88, owner: "0xAAAA...BBBB", points: 620, activatedAt: "2024-01-20" },
  { rank: 7, nftId: 777, owner: "0xCCCC...DDDD", points: 450, activatedAt: "2024-01-21" },
  { rank: 8, nftId: 100, owner: "0xEEEE...FFFF", points: 320, activatedAt: "2024-01-22" },
];

function getRankDisplay(rank: number) {
  switch (rank) {
    case 1: return { badge: "🥇", color: "text-accent-gold" };
    case 2: return { badge: "🥈", color: "text-text-secondary" };
    case 3: return { badge: "🥉", color: "text-sunset-orange" };
    default: return { badge: "", color: "text-text-muted" };
  }
}

export default function LeaderboardPage() {
  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-2">
            Leaderboard
          </h1>
          <p className="text-sm text-text-secondary">
            Top activated Fracks by points earned
          </p>
        </div>

        {/* Top 3 */}
        <div className="grid grid-cols-3 gap-3 sm:gap-5 mb-10">
          {/* 2nd */}
          <div className="card text-center pt-8 pb-5 mt-6">
            <div className="text-2xl mb-3">🥈</div>
            <p className="text-xs text-text-muted mb-1">
              #{String(mockLeaderboard[1].nftId).padStart(3, "0")}
            </p>
            <p className="text-lg font-heading font-bold text-text-primary">
              {mockLeaderboard[1].points.toLocaleString()}
            </p>
            <p className="text-[10px] text-text-muted mt-0.5">points</p>
          </div>

          {/* 1st */}
          <div className="card text-center pt-8 pb-5 border-accent-gold/30 glow-purple">
            <div className="text-3xl mb-3">🥇</div>
            <p className="text-xs text-text-muted mb-1">
              #{String(mockLeaderboard[0].nftId).padStart(3, "0")}
            </p>
            <p className="text-2xl font-heading font-bold text-accent-gold">
              {mockLeaderboard[0].points.toLocaleString()}
            </p>
            <p className="text-[10px] text-text-muted mt-0.5">points</p>
          </div>

          {/* 3rd */}
          <div className="card text-center pt-8 pb-5 mt-6">
            <div className="text-2xl mb-3">🥉</div>
            <p className="text-xs text-text-muted mb-1">
              #{String(mockLeaderboard[2].nftId).padStart(3, "0")}
            </p>
            <p className="text-lg font-heading font-bold text-text-primary">
              {mockLeaderboard[2].points.toLocaleString()}
            </p>
            <p className="text-[10px] text-text-muted mt-0.5">points</p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { label: "Activated", value: "156", color: "text-purple-400" },
            { label: "Tokens Burned", value: "156K", color: "text-sunset-pink" },
            { label: "Total Points", value: "8,730", color: "text-accent-cyan" },
            { label: "Supply", value: "∞", color: "text-lavender" },
          ].map((stat) => (
            <div key={stat.label} className="stat-card">
              <p className={`text-lg font-heading font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="card overflow-x-auto p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border-subtle">
                <th className="text-left text-xs text-text-muted font-medium py-3.5 px-4">Rank</th>
                <th className="text-left text-xs text-text-muted font-medium py-3.5 px-4">NFT</th>
                <th className="text-left text-xs text-text-muted font-medium py-3.5 px-4 hidden sm:table-cell">Owner</th>
                <th className="text-left text-xs text-text-muted font-medium py-3.5 px-4">Status</th>
                <th className="text-right text-xs text-text-muted font-medium py-3.5 px-4">Points</th>
              </tr>
            </thead>
            <tbody>
              {mockLeaderboard.map((entry) => {
                const rank = getRankDisplay(entry.rank);
                return (
                  <tr
                    key={entry.nftId}
                    className="border-b border-border-subtle/50 hover:bg-purple-500/5 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <span className={`text-sm font-medium ${rank.color}`}>
                        {rank.badge} {entry.rank}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-sm text-text-primary font-medium">
                        #{String(entry.nftId).padStart(3, "0")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 hidden sm:table-cell">
                      <span className="text-sm text-text-muted font-mono">
                        {entry.owner}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-[11px] px-2.5 py-1 rounded-full bg-accent-cyan/10 text-accent-cyan font-medium">
                        Active
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className={`text-sm font-heading font-bold ${rank.color}`}>
                        {entry.points.toLocaleString()}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Testnet Note */}
        <div className="card mt-6 border-l-2 border-accent-gold">
          <div className="flex gap-3">
            <span className="text-accent-gold shrink-0">📋</span>
            <p className="text-sm text-text-secondary leading-relaxed">
              This is the Ink Sepolia testnet leaderboard. Points earned here
              will be used for mainnet whitelist allocation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
