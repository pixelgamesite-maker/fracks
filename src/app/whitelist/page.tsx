"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  return createClient(url, key);
}

export default function WhitelistPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [wallet, setWallet] = useState("");

  const tasks = [
    {
      label: "Follow Fracks on X",
      link: "https://x.com/FrackStudio",
      action: "Follow",
    },
    {
      label: "Like the pinned post",
      link: "https://x.com/FrackStudio",
      action: "Like",
    },
    {
      label: "Retweet the pinned post",
      link: "https://x.com/FrackStudio",
      action: "Retweet",
    },
    {
      label: "Comment on the pinned post",
      link: "https://x.com/FrackStudio",
      action: "Comment",
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!wallet.startsWith("0x") || wallet.length !== 42) {
      setError("Please enter a valid EVM address (0x...)");
      return;
    }

    setSubmitting(true);

    try {
      const supabase = getSupabase();
      const { error: dbError } = await supabase
        .from("fracks")
        .insert([{ wallet_address: wallet, created_at: new Date().toISOString() }]);

      if (dbError) {
        if (dbError.code === "23505") {
          setError("This wallet address has already been submitted.");
        } else {
          setError("Something went wrong. Please try again.");
        }
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again.");
    }

    setSubmitting(false);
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
            Complete the tasks below to apply for the mainnet waitlist
          </p>
        </div>

        {submitted ? (
          <div className="card text-center py-16">
            <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-accent-green/10 border border-accent-green/20 flex items-center justify-center">
              <span className="text-2xl font-bold text-accent-green">✓</span>
            </div>
            <h2 className="font-heading text-xl font-bold text-accent-green mb-3">
              Application Submitted
            </h2>
            <p className="text-sm text-text-muted max-w-sm mx-auto leading-relaxed">
              Your wallet has been recorded. Testnet activity and points will be considered for allocation.
            </p>
          </div>
        ) : (
          <>
            {/* Tasks */}
            <div className="card mb-6">
              <h2 className="font-heading text-sm font-bold text-text-muted uppercase tracking-wider mb-5">
                Tasks
              </h2>
              <div className="space-y-4">
                {tasks.map((task, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-4 py-3 border-b border-border-subtle/50 last:border-0 last:pb-0 first:pt-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                        <span className="text-xs font-heading font-bold text-purple-400">
                          {i + 1}
                        </span>
                      </div>
                      <span className="text-sm text-text-primary">{task.label}</span>
                    </div>
                    <a
                      href={task.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost text-xs py-1.5 px-4 shrink-0"
                    >
                      {task.action}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Wallet Submit */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="card">
                <h2 className="font-heading text-sm font-bold text-text-muted uppercase tracking-wider mb-4">
                  Submit
                </h2>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  EVM Wallet Address
                </label>
                <input
                  type="text"
                  placeholder="0x..."
                  value={wallet}
                  onChange={(e) => setWallet(e.target.value)}
                  required
                  className="w-full bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors font-mono"
                />
                {error && (
                  <p className="text-xs text-accent-red mt-2">{error}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`w-full text-base py-3.5 btn ${submitting ? "btn-secondary" : "btn-primary"}`}
              >
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
