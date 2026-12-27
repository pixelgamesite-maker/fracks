"use client";

import Link from "next/link";

export default function TestnetPage() {
  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-2">
            Ink Sepolia Testnet
          </h1>
          <p className="text-sm text-text-secondary">
            Get set up on the testnet to start minting
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-5">
          {/* Step 1 */}
          <div className="card border-l-2 border-purple-400">
            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-heading font-bold text-sm text-purple-400 bg-purple-400/10">
                1
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-text-primary mb-1.5">
                  Add Ink Sepolia to your wallet
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed mb-3">
                  Open MetaMask and add a custom network with these details:
                </p>
                <div className="bg-bg-primary/50 rounded-lg p-4 space-y-2 text-sm font-mono">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Network Name</span>
                    <span className="text-text-primary">Ink Sepolia</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">RPC URL</span>
                    <span className="text-accent-cyan text-xs break-all">rpc-gel-sepolia.inkonchain.com</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Chain ID</span>
                    <span className="text-text-primary">763373</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Currency</span>
                    <span className="text-text-primary">ETH</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="card border-l-2 border-sunset-pink">
            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-heading font-bold text-sm text-sunset-pink bg-sunset-pink/10">
                2
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-text-primary mb-1.5">
                  Get testnet ETH
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed mb-3">
                  You need Sepolia ETH to pay for gas fees. Use a faucet to get free testnet ETH.
                </p>
                <a
                  href="https://faucet.inkonchain.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary text-sm py-2 px-5 inline-block"
                >
                  Ink Faucet
                </a>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="card border-l-2 border-accent-cyan">
            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-heading font-bold text-sm text-accent-cyan bg-accent-cyan/10">
                3
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-text-primary mb-1.5">
                  Connect your wallet
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Click the Connect button in the top right corner to connect your wallet. Make sure you&apos;re on the Ink Sepolia network.
                </p>
              </div>
            </div>
          </div>

          {/* Step 4 - Mint */}
          <div className="card border-l-2 border-accent-gold">
            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-heading font-bold text-sm text-accent-gold bg-accent-gold/10">
                4
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-text-primary mb-1.5">
                  Mint your NFT
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed mb-3">
                  Mint your first Fracks NFT and receive 1,000 $FRACKS tokens automatically.
                </p>
                <Link href="/mint">
                  <button className="btn btn-primary text-sm py-2.5 px-6">
                    Mint Now
                  </button>
                </Link>
              </div>
            </div>
          </div>

          {/* Step 5 - Forge */}
          <div className="card border-l-2 border-accent-green">
            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-heading font-bold text-sm text-accent-green bg-accent-green/10">
                5
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-text-primary mb-1.5">
                  Activate in the Forge
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed mb-3">
                  Burn your 1,000 $FRACKS tokens to permanently activate your NFT. Once activated, your NFT starts earning reward points.
                </p>
                <Link href="/activate">
                  <button className="btn btn-secondary text-sm py-2.5 px-6">
                    Open Forge
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Info Card */}
        <div className="card mt-8 border-l-2 border-accent-gold">
          <div className="flex gap-3">
            <span className="text-accent-gold shrink-0">💡</span>
            <p className="text-sm text-text-secondary leading-relaxed">
              This is a testnet deployment. No real funds are required. Points earned on testnet will count towards your mainnet whitelist allocation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
