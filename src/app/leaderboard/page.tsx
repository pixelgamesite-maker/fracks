"use client";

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

        {/* Empty State */}
        <div className="card text-center py-16">
          <div className="text-4xl mb-4">🏆</div>
          <h2 className="font-heading text-xl font-bold text-text-primary mb-2">
            No entries yet
          </h2>
          <p className="text-sm text-text-muted max-w-sm mx-auto">
            Mint an NFT, burn your tokens to activate, and start earning points to appear here.
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 mb-8">
          {[
            { label: "Activated", value: "0", color: "text-purple-400" },
            { label: "Tokens Burned", value: "0", color: "text-sunset-pink" },
            { label: "Total Points", value: "0", color: "text-accent-cyan" },
            { label: "Supply", value: "∞", color: "text-lavender" },
          ].map((stat) => (
            <div key={stat.label} className="stat-card">
              <p className={`text-lg font-heading font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-[10px] text-text-muted uppercase tracking-wider mt-0.5">{stat.label}</p>
            </div>
          ))}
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
