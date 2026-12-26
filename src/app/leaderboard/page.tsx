"use client";

import MinecraftBlock from "@/components/MinecraftBlock";

interface LeaderboardEntry {
  rank: number;
  nftId: number;
  owner: string;
  points: number;
  status: "activated" | "unactivated";
  activatedAt: string;
}

// Mock data for demo
const mockLeaderboard: LeaderboardEntry[] = [
  {
    rank: 1,
    nftId: 42,
    owner: "0x1234...5678",
    points: 2450,
    status: "activated",
    activatedAt: "2024-01-15",
  },
  {
    rank: 2,
    nftId: 7,
    owner: "0xABCD...EF01",
    points: 1820,
    status: "activated",
    activatedAt: "2024-01-16",
  },
  {
    rank: 3,
    nftId: 156,
    owner: "0x9876...5432",
    points: 1340,
    status: "activated",
    activatedAt: "2024-01-17",
  },
  {
    rank: 4,
    nftId: 333,
    owner: "0xFEDC...BA98",
    points: 980,
    status: "activated",
    activatedAt: "2024-01-18",
  },
  {
    rank: 5,
    nftId: 501,
    owner: "0x2468...1357",
    points: 750,
    status: "activated",
    activatedAt: "2024-01-19",
  },
  {
    rank: 6,
    nftId: 88,
    owner: "0xAAAA...BBBB",
    points: 620,
    status: "activated",
    activatedAt: "2024-01-20",
  },
  {
    rank: 7,
    nftId: 777,
    owner: "0xCCCC...DDDD",
    points: 450,
    status: "activated",
    activatedAt: "2024-01-21",
  },
  {
    rank: 8,
    nftId: 100,
    owner: "0xEEEE...FFFF",
    points: 320,
    status: "activated",
    activatedAt: "2024-01-22",
  },
];

function getRankStyle(rank: number) {
  switch (rank) {
    case 1:
      return { color: "text-mc-gold", bg: "bg-mc-gold/10", icon: "👑" };
    case 2:
      return { color: "text-mc-white", bg: "bg-white/5", icon: "🥈" };
    case 3:
      return { color: "text-mc-brown", bg: "bg-mc-brown/10", icon: "🥉" };
    default:
      return { color: "text-mc-stone-light", bg: "", icon: "" };
  }
}

export default function LeaderboardPage() {
  return (
    <div className="min-h-screen relative">
      {/* Background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #0d1117 0%, #161b22 50%, #2d1b0e 100%)",
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-12 sm:py-20">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-2xl sm:text-4xl text-mc-gold mb-4">
            🏆 LEADERBOARD
          </h1>
          <p className="text-[10px] text-mc-stone-light">
            TOP ACTIVATED FRACKS BY POINTS EARNED
          </p>
        </div>

        {/* Top 3 Podium */}
        <div className="flex justify-center items-end gap-3 mb-10">
          {/* 2nd Place */}
          <div className="text-center">
            <MinecraftBlock variant="stone" size={56}>
              <span className="text-lg absolute inset-0 flex items-center justify-center">
                🥈
              </span>
            </MinecraftBlock>
            <div className="mc-panel mt-2 p-3">
              <p className="text-[8px] text-mc-white">
                #{String(mockLeaderboard[1].nftId).padStart(3, "0")}
              </p>
              <p className="text-xs text-mc-white mt-1">
                {mockLeaderboard[1].points.toLocaleString()}
              </p>
              <p className="text-[7px] text-mc-stone-light">PTS</p>
            </div>
          </div>

          {/* 1st Place */}
          <div className="text-center -mt-6">
            <div className="animate-float">
              <MinecraftBlock variant="gold" size={72} glowing>
                <span className="text-2xl absolute inset-0 flex items-center justify-center">
                  👑
                </span>
              </MinecraftBlock>
            </div>
            <div className="mc-panel mt-2 p-3 border-mc-gold">
              <p className="text-[8px] text-mc-gold">
                #{String(mockLeaderboard[0].nftId).padStart(3, "0")}
              </p>
              <p className="text-sm text-mc-gold mt-1">
                {mockLeaderboard[0].points.toLocaleString()}
              </p>
              <p className="text-[7px] text-mc-stone-light">PTS</p>
            </div>
          </div>

          {/* 3rd Place */}
          <div className="text-center">
            <MinecraftBlock variant="dirt" size={56}>
              <span className="text-lg absolute inset-0 flex items-center justify-center">
                🥉
              </span>
            </MinecraftBlock>
            <div className="mc-panel mt-2 p-3">
              <p className="text-[8px] text-mc-white">
                #{String(mockLeaderboard[2].nftId).padStart(3, "0")}
              </p>
              <p className="text-xs text-mc-brown mt-1">
                {mockLeaderboard[2].points.toLocaleString()}
              </p>
              <p className="text-[7px] text-mc-stone-light">PTS</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="mc-panel text-center p-3">
            <p className="text-sm text-mc-gold">156</p>
            <p className="text-[7px] text-mc-stone-light mt-1">ACTIVATED</p>
          </div>
          <div className="mc-panel text-center p-3">
            <p className="text-sm text-mc-green-light">156K</p>
            <p className="text-[7px] text-mc-stone-light mt-1">TOKENS BURNED</p>
          </div>
          <div className="mc-panel text-center p-3">
            <p className="text-sm text-mc-cyan">8,730</p>
            <p className="text-[7px] text-mc-stone-light mt-1">TOTAL POINTS</p>
          </div>
          <div className="mc-panel text-center p-3">
            <p className="text-sm text-mc-purple">∞</p>
            <p className="text-[7px] text-mc-stone-light mt-1">TESTNET SUPPLY</p>
          </div>
        </div>

        {/* Full Leaderboard Table */}
        <div className="mc-panel overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-mc-stone-dark">
                <th className="text-left text-[8px] text-mc-stone-light py-3 px-2">
                  RANK
                </th>
                <th className="text-left text-[8px] text-mc-stone-light py-3 px-2">
                  NFT
                </th>
                <th className="text-left text-[8px] text-mc-stone-light py-3 px-2 hidden sm:table-cell">
                  OWNER
                </th>
                <th className="text-left text-[8px] text-mc-stone-light py-3 px-2">
                  STATUS
                </th>
                <th className="text-right text-[8px] text-mc-stone-light py-3 px-2">
                  POINTS
                </th>
              </tr>
            </thead>
            <tbody>
              {mockLeaderboard.map((entry) => {
                const style = getRankStyle(entry.rank);
                return (
                  <tr
                    key={entry.nftId}
                    className={`border-b border-mc-stone-dark/30 ${style.bg} hover:bg-white/5 transition-colors`}
                  >
                    <td className="py-3 px-2">
                      <span className={`text-xs ${style.color}`}>
                        {style.icon} {entry.rank}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <span className="text-[9px] text-mc-white">
                        FRACKS #{String(entry.nftId).padStart(3, "0")}
                      </span>
                    </td>
                    <td className="py-3 px-2 hidden sm:table-cell">
                      <span className="text-[8px] text-mc-stone-light">
                        {entry.owner}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <span className="text-[7px] px-2 py-0.5 bg-mc-cyan text-white">
                        ACTIVATED
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <span className={`text-xs ${style.color}`}>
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
        <div className="mc-panel mt-8 border-l-4 border-l-mc-gold text-center">
          <p className="text-[8px] text-mc-gold mb-1">📋 TESTNET NOTE</p>
          <p className="text-[7px] text-mc-stone-light">
            THIS IS THE INK SEPOLIA TESTNET LEADERBOARD. POINTS EARNED HERE
            WILL BE USED FOR MAINNET WHITELIST ALLOCATION.
          </p>
        </div>
      </div>
    </div>
  );
}
