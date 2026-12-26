"use client";

import Link from "next/link";
import StatsBar from "@/components/StatsBar";
import MinecraftBlock from "@/components/MinecraftBlock";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Pixel sky gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #1a0a2e 0%, #16213e 30%, #1a1a2e 60%, #2d1b0e 100%)",
          }}
        />

        {/* Stars */}
        <div className="absolute inset-0 overflow-hidden">
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              className="absolute bg-white"
              style={{
                width: i % 3 === 0 ? 3 : 2,
                height: i % 3 === 0 ? 3 : 2,
                left: `${(i * 37 + 13) % 100}%`,
                top: `${(i * 23 + 7) % 50}%`,
                opacity: 0.3 + (i % 5) * 0.15,
              }}
            />
          ))}
        </div>

        {/* Ground blocks at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-20 mc-grass-bg" />
        <div className="absolute bottom-0 left-0 right-0 h-10 mc-dirt-bg" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-20 sm:py-32 text-center">
          {/* Floating blocks */}
          <div className="flex justify-center gap-3 mb-8">
            <div className="animate-float" style={{ animationDelay: "0s" }}>
              <MinecraftBlock variant="gold" size={48} />
            </div>
            <div className="animate-float" style={{ animationDelay: "0.5s" }}>
              <MinecraftBlock variant="diamond" size={48} />
            </div>
            <div className="animate-float" style={{ animationDelay: "1s" }}>
              <MinecraftBlock variant="obsidian" size={48} />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-5xl text-mc-gold mb-6 tracking-wider">
            FRACKS
          </h1>
          <p className="text-sm sm:text-base text-mc-white mb-4">
            UNLIMITED TESTNET MINT. EARN $FRACKS.
          </p>
          <p className="text-[10px] sm:text-xs text-mc-stone-light mb-10 max-w-lg mx-auto">
            MINT YOUR NFT. BURN TOKENS TO ACTIVATE.
            <br />
            EARN REWARDS. BUILT ON INK CHAIN.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/mint">
              <button className="mc-btn mc-btn-primary text-xs px-8 py-4">
                ⛏️ MINT NOW
              </button>
            </Link>
            <Link href="/activate">
              <button className="mc-btn mc-btn-gold text-xs px-8 py-4">
                🔥 THE FORGE
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-5xl mx-auto px-4 -mt-6 relative z-20">
        <StatsBar />
      </section>

      {/* How It Works */}
      <section className="max-w-5xl mx-auto px-4 py-16 sm:py-24">
        <h2 className="text-xl sm:text-2xl text-mc-gold text-center mb-12">
          HOW IT WORKS
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="mc-panel text-center">
            <div className="flex justify-center mb-4">
              <MinecraftBlock variant="stone" size={56}>
                <span className="text-lg absolute inset-0 flex items-center justify-center">
                  ⛏️
                </span>
              </MinecraftBlock>
            </div>
            <h3 className="text-xs text-mc-green-light mb-3">1. MINT</h3>
            <p className="text-[8px] text-mc-stone-light leading-relaxed">
              MINT YOUR FRACKS NFT AND RECEIVE 1,000 $FRACKS TOKENS
              AUTOMATICALLY
            </p>
          </div>

          <div className="mc-panel text-center">
            <div className="flex justify-center mb-4">
              <MinecraftBlock variant="gold" size={56} glowing>
                <span className="text-lg absolute inset-0 flex items-center justify-center">
                  🔥
                </span>
              </MinecraftBlock>
            </div>
            <h3 className="text-xs text-mc-gold mb-3">2. BURN</h3>
            <p className="text-[8px] text-mc-stone-light leading-relaxed">
              BURN YOUR 1,000 TOKENS IN THE FORGE TO ACTIVATE YOUR NFT
            </p>
          </div>

          <div className="mc-panel text-center">
            <div className="flex justify-center mb-4">
              <MinecraftBlock variant="diamond" size={56}>
                <span className="text-lg absolute inset-0 flex items-center justify-center">
                  ⚡
                </span>
              </MinecraftBlock>
            </div>
            <h3 className="text-xs text-mc-cyan mb-3">3. ACTIVATE</h3>
            <p className="text-[8px] text-mc-stone-light leading-relaxed">
              YOUR NFT IS NOW ACTIVATED AND BEGINS EARNING REWARD POINTS
            </p>
          </div>

          <div className="mc-panel text-center">
            <div className="flex justify-center mb-4">
              <MinecraftBlock variant="obsidian" size={56}>
                <span className="text-lg absolute inset-0 flex items-center justify-center">
                  🏆
                </span>
              </MinecraftBlock>
            </div>
            <h3 className="text-xs text-mc-purple mb-3">4. EARN</h3>
            <p className="text-[8px] text-mc-stone-light leading-relaxed">
              ACCUMULATE POINTS. CLIMB THE LEADERBOARD. UNLOCK REWARDS.
            </p>
          </div>
        </div>
      </section>

      {/* Tokenomics */}
      <section className="mc-dirt-bg py-16 sm:py-24 border-y-4 border-mc-border">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-xl sm:text-2xl text-mc-gold text-center mb-12">
            TOKENOMICS
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="mc-panel text-center">
              <p className="text-2xl text-mc-gold mb-3">∞</p>
              <p className="text-[9px] text-mc-stone-light">TESTNET NFT SUPPLY</p>
            </div>
            <div className="mc-panel text-center">
              <p className="text-2xl text-mc-green-light mb-3">∞</p>
              <p className="text-[9px] text-mc-stone-light">TESTNET TOKEN SUPPLY</p>
            </div>
            <div className="mc-panel text-center">
              <p className="text-2xl text-mc-cyan mb-3">1,000</p>
              <p className="text-[9px] text-mc-stone-light">TOKENS PER NFT</p>
            </div>
          </div>

          <div className="mc-panel mt-8">
            <h3 className="text-xs text-mc-gold mb-6 text-center">
              TOKEN DISTRIBUTION
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[8px] mb-2">
                  <span className="text-mc-green-light">MINTER ALLOCATION</span>
                  <span className="text-mc-white">UNLIMITED (TESTNET)</span>
                </div>
                <div className="mc-progress-bar">
                  <div className="mc-progress-fill" style={{ width: "100%" }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[8px] mb-2">
                  <span className="text-mc-cyan">LIQUIDITY POOL</span>
                  <span className="text-mc-white">56,000 (5.6%)</span>
                </div>
                <div className="mc-progress-bar">
                  <div
                    className="h-full"
                    style={{
                      width: "5.6%",
                      background:
                        "repeating-linear-gradient(90deg, var(--mc-cyan) 0px, var(--mc-cyan) 8px, #1aa0a0 8px, #1aa0a0 16px)",
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[8px] mb-2">
                  <span className="text-mc-gold">TREASURY</span>
                  <span className="text-mc-white">56,000 (5.6%)</span>
                </div>
                <div className="mc-progress-bar">
                  <div
                    className="h-full"
                    style={{
                      width: "5.6%",
                      background:
                        "repeating-linear-gradient(90deg, var(--mc-gold) 0px, var(--mc-gold) 8px, var(--mc-gold-dark) 8px, var(--mc-gold-dark) 16px)",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rules Section */}
      <section className="max-w-5xl mx-auto px-4 py-16 sm:py-24">
        <h2 className="text-xl sm:text-2xl text-mc-gold text-center mb-12">
          THE RULES
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="mc-panel border-l-4 border-l-mc-green">
            <h3 className="text-[10px] text-mc-green-light mb-3">
              ✅ SELL UNACTIVATED NFT
            </h3>
            <p className="text-[8px] text-mc-stone-light">
              NFT AND ITS 1,000 TOKENS MOVE TOGETHER TO THE NEW OWNER
            </p>
          </div>

          <div className="mc-panel border-l-4 border-l-mc-red">
            <h3 className="text-[10px] text-mc-red mb-3">
              🔥 SELL YOUR TOKENS
            </h3>
            <p className="text-[8px] text-mc-stone-light">
              YOUR UNACTIVATED NFT IS AUTOMATICALLY BURNED. NO TAKEBACKS.
            </p>
          </div>

          <div className="mc-panel border-l-4 border-l-mc-gold">
            <h3 className="text-[10px] text-mc-gold mb-3">
              ⚡ BURN 1,000 TOKENS
            </h3>
            <p className="text-[8px] text-mc-stone-light">
              YOUR NFT BECOMES PERMANENTLY ACTIVATED AND STARTS EARNING POINTS
            </p>
          </div>

          <div className="mc-panel border-l-4 border-l-mc-cyan">
            <h3 className="text-[10px] text-mc-cyan mb-3">
              💎 SELL ACTIVATED NFT
            </h3>
            <p className="text-[8px] text-mc-stone-light">
              ACTIVATION STATUS AND ALL POINTS TRANSFER TO THE NEW OWNER
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
