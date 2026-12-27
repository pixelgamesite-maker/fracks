"use client";

import { useState } from "react";

export default function WhitelistPage() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    wallet: "",
    twitter: "",
    discord: "",
    reason: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: wire to backend / contract
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-2">
            Whitelist Application
          </h1>
          <p className="text-sm text-text-secondary">
            Apply for early access to the Fracks mainnet launch
          </p>
        </div>

        {submitted ? (
          /* Success State */
          <div className="card text-center py-16">
            <div className="text-5xl mb-5">✓</div>
            <h2 className="font-heading text-xl font-bold text-accent-green mb-3">
              Application Submitted
            </h2>
            <p className="text-sm text-text-muted max-w-sm mx-auto leading-relaxed">
              Your whitelist application has been received. Testnet activity and points will be considered for allocation.
            </p>
          </div>
        ) : (
          <>
            {/* Info */}
            <div className="card mb-6 border-l-2 border-purple-400">
              <div className="flex gap-3">
                <span className="text-purple-400 shrink-0">📋</span>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Whitelist spots are allocated based on testnet participation. Mint NFTs, activate them, and earn points to increase your chances.
                </p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="card space-y-5">
                {/* Wallet */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Wallet Address
                  </label>
                  <input
                    type="text"
                    placeholder="0x..."
                    value={form.wallet}
                    onChange={(e) => setForm({ ...form, wallet: e.target.value })}
                    required
                    className="w-full bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors"
                  />
                </div>

                {/* Twitter */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    X (Twitter) Handle
                  </label>
                  <input
                    type="text"
                    placeholder="@username"
                    value={form.twitter}
                    onChange={(e) => setForm({ ...form, twitter: e.target.value })}
                    className="w-full bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors"
                  />
                </div>

                {/* Discord */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Discord Username
                  </label>
                  <input
                    type="text"
                    placeholder="username#0000"
                    value={form.discord}
                    onChange={(e) => setForm({ ...form, discord: e.target.value })}
                    className="w-full bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors"
                  />
                </div>

                {/* Reason */}
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Why do you want to be whitelisted?
                  </label>
                  <textarea
                    placeholder="Tell us about yourself..."
                    value={form.reason}
                    onChange={(e) => setForm({ ...form, reason: e.target.value })}
                    rows={4}
                    className="w-full bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors resize-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full text-base py-3.5"
              >
                Submit Application
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
