import { useState } from "react";
import { Link } from "react-router-dom";
import WhitelistModal from "../components/WhitelistModal";

export default function Home() {
  const [wlOpen, setWlOpen] = useState(false);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden min-h-[90vh] flex items-center">
        {/* Animated banner styles */}
        <style>{`
          @keyframes kenBurns {
            0%   { transform: scale(1.0) translate(0, 0); }
            25%  { transform: scale(1.08) translate(-1%, -0.5%); }
            50%  { transform: scale(1.12) translate(0.5%, -1%); }
            75%  { transform: scale(1.06) translate(-0.5%, 0.5%); }
            100% { transform: scale(1.0) translate(0, 0); }
          }
          @keyframes floatOrb {
            0%, 100% { transform: translateY(0) scale(1); opacity: 0.3; }
            50%      { transform: translateY(-30px) scale(1.1); opacity: 0.6; }
          }
          @keyframes shimmer {
            0%   { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
          .hero-banner { animation: kenBurns 25s ease-in-out infinite; will-change: transform; }
          .orb { position: absolute; border-radius: 50%; filter: blur(60px); pointer-events: none; }
          .orb-1 { width: 300px; height: 300px; background: rgba(139, 92, 246, 0.15); top: 10%; left: -5%; animation: floatOrb 8s ease-in-out infinite; }
          .orb-2 { width: 200px; height: 200px; background: rgba(236, 72, 153, 0.12); bottom: 20%; right: -3%; animation: floatOrb 10s ease-in-out infinite 2s; }
          .orb-3 { width: 250px; height: 250px; background: rgba(34, 211, 238, 0.1); top: 50%; left: 40%; animation: floatOrb 12s ease-in-out infinite 4s; }
          .hero-shimmer {
            position: absolute; inset: 0; pointer-events: none;
            background: linear-gradient(90deg, transparent 0%, rgba(139,92,246,0.04) 25%, rgba(255,255,255,0.03) 50%, rgba(139,92,246,0.04) 75%, transparent 100%);
            background-size: 200% 100%;
            animation: shimmer 8s linear infinite;
          }
        `}</style>

        <div className="absolute inset-0">
          <img
            src="/images/banner.jpg"
            alt="Fracks Banner"
            className="w-full h-full object-cover hero-banner"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-bg-primary/40 via-bg-primary/20 to-bg-primary" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-transparent to-transparent" />
          {/* Floating orbs */}
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
          {/* Shimmer overlay */}
          <div className="hero-shimmer" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-32 text-center">
          <div className="flex justify-center mb-8 animate-fade-in-up">
            <img
              src="/images/logo.png"
              alt="Frack Studio"
              width={80}
              height={80}
              className="rounded-2xl"
            />
          </div>

          <p
            className="text-sm uppercase tracking-[0.25em] text-purple-300/80 mb-4 font-medium animate-fade-in-up"
            style={{ animationDelay: "0.05s" }}
          >
            Introducing
          </p>
          <h1
            className="font-heading text-5xl sm:text-7xl font-bold text-white mb-5 tracking-tight animate-fade-in-up"
            style={{ animationDelay: "0.1s" }}
          >
            Frack Studio
          </h1>
          <p
            className="text-lg sm:text-xl text-purple-200 max-w-2xl mx-auto leading-relaxed animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
            Art &amp; Tech studio building on Ink Chain
          </p>
          <div
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-10 animate-fade-in-up"
            style={{ animationDelay: "0.3s" }}
          >
            <Link to="/testnet">
              <button className="btn btn-primary text-base px-8 py-3.5">
                Testnet
              </button>
            </Link>
            <button onClick={() => setWlOpen(true)} className="btn btn-secondary text-base px-8 py-3.5">
              Get on the List
            </button>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <div className="text-center mb-14">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary mb-3">
            The Studio
          </h2>
        </div>

        <div className="space-y-6 text-text-secondary text-base leading-relaxed">
          <p>
            Frack Studio is an Art &amp; Tech studio building on Ink Chain, focused on bridging
            the gap between art and technology by creating meaningful use cases for digital art
            and delivering real value to holders.
          </p>
          <p>
            The studio aims to redefine how art exists in Web3, moving beyond collectibles by
            giving artwork purpose, functionality, and a place within a broader ecosystem.
          </p>
        </div>
      </section>

      {/* First Product */}
      <section className="bg-bg-secondary/50 py-20 sm:py-28 border-y border-border-subtle">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <p className="text-xs uppercase tracking-[0.2em] text-purple-400/80 mb-3 font-medium">
              First Product
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary mb-3">
              Fracks
            </h2>
            <p className="text-text-secondary text-sm">Launching soon</p>
          </div>

          <div className="space-y-6 text-text-secondary text-base leading-relaxed mb-14">
            <p>
              Fracks is a collection of NFTs with a built-in token economy. Each mint gives holders
              1,000 $FRACKS tokens and an NFT that starts inactive. Holders choose what to do next:
              burn the tokens to activate their NFT and begin earning reward points, or trade them freely.
            </p>
            <p>
              The catch: if you sell your tokens before activating, your NFT is automatically
              burned. No warnings, no takebacks. But once activated, your NFT is permanent,
              tradable, and carries its earned points with it to the next owner.
            </p>
          </div>

          {/* Mechanics */}
          <div className="mb-14">
            <h3 className="font-heading text-lg font-bold text-text-primary mb-6 text-center">
              How It Works
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                {
                  step: "01",
                  title: "Mint",
                  desc: "Mint a Fracks NFT. You receive the NFT and 1,000 $FRACKS tokens in one transaction.",
                  color: "text-purple-400",
                },
                {
                  step: "02",
                  title: "Decide",
                  desc: "Keep your tokens and trade freely, or burn them to activate your NFT. The choice is yours.",
                  color: "text-sunset-pink",
                },
                {
                  step: "03",
                  title: "Activate",
                  desc: "Burn 1,000 $FRACKS to permanently activate your NFT. It begins earning reward points immediately.",
                  color: "text-accent-cyan",
                },
                {
                  step: "04",
                  title: "Earn",
                  desc: "Activated NFTs accumulate points over time. Points determine your allocation for future drops and rewards.",
                  color: "text-accent-gold",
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
          </div>

          {/* The Rules */}
          <div>
            <h3 className="font-heading text-lg font-bold text-text-primary mb-6 text-center">
              The Rules
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                {
                  icon: "\u2713",
                  title: "Sell Unactivated NFT",
                  desc: "NFT and its 1,000 tokens move together to the new owner.",
                  accent: "border-accent-green",
                  iconColor: "text-accent-green bg-accent-green/10",
                },
                {
                  icon: "\u2715",
                  title: "Sell Your Tokens",
                  desc: "Your unactivated NFT is automatically burned. No takebacks.",
                  accent: "border-accent-red",
                  iconColor: "text-accent-red bg-accent-red/10",
                },
                {
                  icon: "\u26A1",
                  title: "Burn 1,000 Tokens",
                  desc: "Your NFT becomes permanently activated and starts earning points.",
                  accent: "border-accent-gold",
                  iconColor: "text-accent-gold bg-accent-gold/10",
                },
                {
                  icon: "\u2192",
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
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center">
        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary mb-4">
          Join the Waitlist
        </h2>
        <p className="text-text-secondary text-sm mb-8 max-w-md mx-auto">
          Testnet points will count towards your mainnet whitelist allocation
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/testnet">
            <button className="btn btn-primary text-base px-8 py-3.5">
              Try on Testnet
            </button>
          </Link>
          <button onClick={() => setWlOpen(true)} className="btn btn-secondary text-base px-8 py-3.5">
            Get on the List
          </button>
        </div>
      </section>

      <WhitelistModal open={wlOpen} onClose={() => setWlOpen(false)} />
    </div>
  );
}
