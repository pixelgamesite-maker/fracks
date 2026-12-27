"use client";

import Link from "next/link";
import Image from "next/image";
import StatsBar from "@/components/StatsBar";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden min-h-[90vh] flex items-center">
        {/* Banner background */}
        <div className="absolute inset-0">
          <Image
            src="/images/banner.jpg"
            alt="Fracks Banner"
            fill
            className="object-cover"
            priority
          />
          {/* Gradient overlay for readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-bg-primary/40 via-bg-primary/20 to-bg-primary" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-32 text-center">
          {/* Logo */}
          <div className="flex justify-center mb-8 animate-fade-in-up">
            <Image
              src="/images/logo.png"
              alt="Fracks"
              width={80}
              height={80}
              className="rounded-2xl"
            />
          </div>

          {/* Title */}
          <h1
            className="font-heading text-5xl sm:text-7xl font-bold text-white mb-5 tracking-tight animate-fade-in-up"
            style={{ animationDelay: "0.1s" }}
          >
            Fracks
          </h1>
          <p
            className="text-lg sm:text-xl text-purple-200 mb-4 font-medium animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
            Mint. Burn. Activate. Earn.
          </p>
          {/* CTA */}
          <div
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-10 animate-fade-in-up"
            style={{ animationDelay: "0.3s" }}
          >
            <Link href="/mint">
              <button className="btn btn-primary text-base px-8 py-3.5">
                Mint Now
              </button>
            </Link>
            <Link href="/leaderboard">
              <button className="btn btn-secondary text-base px-8 py-3.5">
                Leaderboard
              </button>
            </Link>
          </div>
          <div
            className="flex flex-col sm:flex-row gap-3 justify-center items-center mt-4 animate-fade-in-up"
            style={{ animationDelay: "0.4s" }}
          >
            <Link href="/testnet">
              <button className="btn btn-ghost text-sm px-6 py-2.5">
                Testnet Guide
              </button>
            </Link>
            <Link href="/whitelist">
              <button className="btn btn-ghost text-sm px-6 py-2.5">
                WL Application
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 -mt-8 relative z-20">
        <StatsBar />
      </section>

      {/* How It Works */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <div className="text-center mb-14">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary mb-3">
            How It Works
          </h2>
          <p className="text-text-secondary text-sm">Four steps to start earning</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: "01",
              title: "Mint",
              desc: "Mint your Fracks NFT and receive 1,000 $FRACKS tokens automatically.",
              color: "text-purple-400",
              bg: "from-purple-500/10 to-transparent",
            },
            {
              step: "02",
              title: "Burn",
              desc: "Burn your 1,000 tokens in the Forge to activate your NFT.",
              color: "text-sunset-pink",
              bg: "from-pink-glow/10 to-transparent",
            },
            {
              step: "03",
              title: "Activate",
              desc: "Your NFT is now permanently activated and begins earning reward points.",
              color: "text-accent-cyan",
              bg: "from-accent-cyan/10 to-transparent",
            },
            {
              step: "04",
              title: "Earn",
              desc: "Accumulate points, climb the leaderboard, and unlock rewards.",
              color: "text-accent-gold",
              bg: "from-accent-gold/10 to-transparent",
            },
          ].map((item) => (
            <div key={item.step} className="card group">
              <div className={`text-xs font-heading font-bold ${item.color} mb-3 opacity-60`}>
                {item.step}
              </div>
              <h3 className={`font-heading text-lg font-bold ${item.color} mb-2`}>
                {item.title}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Tokenomics */}
      <section className="bg-bg-secondary/50 py-20 sm:py-28 border-y border-border-subtle">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary mb-3">
              Tokenomics
            </h2>
            <p className="text-text-secondary text-sm">Testnet token distribution</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
            <div className="stat-card">
              <p className="text-3xl font-heading font-bold text-lavender mb-1">∞</p>
              <p className="text-xs text-text-muted uppercase tracking-wider">NFT Supply</p>
            </div>
            <div className="stat-card">
              <p className="text-3xl font-heading font-bold text-accent-green mb-1">∞</p>
              <p className="text-xs text-text-muted uppercase tracking-wider">Token Supply</p>
            </div>
            <div className="stat-card">
              <p className="text-3xl font-heading font-bold text-accent-cyan mb-1">1,000</p>
              <p className="text-xs text-text-muted uppercase tracking-wider">Tokens per NFT</p>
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
      </section>

      {/* Rules Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <div className="text-center mb-14">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary mb-3">
            The Rules
          </h2>
          <p className="text-text-secondary text-sm">How the token-NFT binding works</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {[
            {
              icon: "✓",
              title: "Sell Unactivated NFT",
              desc: "NFT and its 1,000 tokens move together to the new owner.",
              accent: "border-accent-green",
              iconColor: "text-accent-green bg-accent-green/10",
            },
            {
              icon: "✕",
              title: "Sell Your Tokens",
              desc: "Your unactivated NFT is automatically burned. No takebacks.",
              accent: "border-accent-red",
              iconColor: "text-accent-red bg-accent-red/10",
            },
            {
              icon: "⚡",
              title: "Burn 1,000 Tokens",
              desc: "Your NFT becomes permanently activated and starts earning points.",
              accent: "border-accent-gold",
              iconColor: "text-accent-gold bg-accent-gold/10",
            },
            {
              icon: "→",
              title: "Sell Activated NFT",
              desc: "Activation status and all earned points transfer to the new owner.",
              accent: "border-accent-cyan",
              iconColor: "text-accent-cyan bg-accent-cyan/10",
            },
          ].map((rule) => (
            <div
              key={rule.title}
              className={`card border-l-2 ${rule.accent}`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-bold text-sm ${rule.iconColor}`}>
                  {rule.icon}
                </div>
                <div>
                  <h3 className="font-heading text-sm font-bold text-text-primary mb-1.5">
                    {rule.title}
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    {rule.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
