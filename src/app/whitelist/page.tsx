"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  return createClient(url, key);
}

function isValidEVM(address: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

function isValidXLink(url: string) {
  return /^https?:\/\/(x\.com|twitter\.com)\/\w+\/status\/\d+/.test(url.trim());
}

export default function WhitelistPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [xUsername, setXUsername] = useState("");
  const [commentLink, setCommentLink] = useState("");
  const [wallet, setWallet] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validate X username
    const cleanUsername = xUsername.replace(/^@/, "").trim();
    if (!cleanUsername || cleanUsername.length < 1) {
      setError("Please enter your X username.");
      return;
    }

    // Validate comment link
    if (!isValidXLink(commentLink)) {
      setError("Please enter a valid X post link (https://x.com/username/status/...)");
      return;
    }

    // Validate EVM address
    if (!isValidEVM(wallet)) {
      setError("Please enter a valid EVM address (0x followed by 40 hex characters).");
      return;
    }

    setSubmitting(true);

    try {
      const supabase = getSupabase();
      const { error: dbError } = await supabase.from("fracks").insert([
        {
          x_username: cleanUsername,
          comment_link: commentLink.trim(),
          wallet_address: wallet.trim(),
          created_at: new Date().toISOString(),
        },
      ]);

      if (dbError) {
        if (dbError.code === "23505") {
          setError("This wallet address or X username has already been submitted.");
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
              Your application has been recorded. Testnet activity and points will be considered for allocation.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Task 1 — Follow */}
            <div className="card">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                    <span className="text-xs font-heading font-bold text-purple-400">1</span>
                  </div>
                  <span className="text-sm font-medium text-text-primary">Follow Fracks</span>
                </div>
                <a
                  href="https://x.com/FrackStudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost text-xs py-1.5 px-4 shrink-0"
                >
                  Follow
                </a>
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1.5">Your X username</label>
                <input
                  type="text"
                  placeholder="@username"
                  value={xUsername}
                  onChange={(e) => setXUsername(e.target.value)}
                  required
                  className="w-full bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors"
                />
              </div>
            </div>

            {/* Task 2 — Like */}
            <div className="card">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                    <span className="text-xs font-heading font-bold text-purple-400">2</span>
                  </div>
                  <span className="text-sm font-medium text-text-primary">Like the pinned post</span>
                </div>
                <a
                  href="https://x.com/FrackStudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost text-xs py-1.5 px-4 shrink-0"
                >
                  Like
                </a>
              </div>
            </div>

            {/* Task 3 — Quote */}
            <div className="card">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                    <span className="text-xs font-heading font-bold text-purple-400">3</span>
                  </div>
                  <span className="text-sm font-medium text-text-primary">Quote the pinned post adding Fracks</span>
                </div>
                <a
                  href="https://x.com/FrackStudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost text-xs py-1.5 px-4 shrink-0"
                >
                  Quote
                </a>
              </div>
            </div>

            {/* Task 4 — Tag frens */}
            <div className="card">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                    <span className="text-xs font-heading font-bold text-purple-400">4</span>
                  </div>
                  <span className="text-sm font-medium text-text-primary">Tag two frens in the comment</span>
                </div>
                <a
                  href="https://x.com/FrackStudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost text-xs py-1.5 px-4 shrink-0"
                >
                  Comment
                </a>
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1.5">Paste your comment link</label>
                <input
                  type="text"
                  placeholder="https://x.com/yourname/status/..."
                  value={commentLink}
                  onChange={(e) => setCommentLink(e.target.value)}
                  required
                  className="w-full bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors font-mono text-xs"
                />
              </div>
            </div>

            {/* Task 5 — Wallet */}
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                  <span className="text-xs font-heading font-bold text-purple-400">5</span>
                </div>
                <span className="text-sm font-medium text-text-primary">Submit EVM address</span>
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1.5">Your wallet address</label>
                <input
                  type="text"
                  placeholder="0x..."
                  value={wallet}
                  onChange={(e) => setWallet(e.target.value)}
                  required
                  className="w-full bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors font-mono"
                />
              </div>
            </div>

            {error && (
              <div className="card border-l-2 border-accent-red">
                <p className="text-sm text-accent-red">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`w-full text-base py-3.5 btn ${submitting ? "btn-secondary" : "btn-primary"}`}
            >
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
