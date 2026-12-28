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

function isValidUsername(name: string) {
  const clean = name.replace(/^@/, "").trim();
  return clean.length >= 1 && /^[a-zA-Z0-9_]{1,15}$/.test(clean);
}

type Step = 1 | 2 | 3 | 4 | 5;

export default function WhitelistPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Progressive step — user must complete each to unlock the next
  const [currentStep, setCurrentStep] = useState<Step>(1);

  // Task 1: follow + username
  const [followClicked, setFollowClicked] = useState(false);
  const [xUsername, setXUsername] = useState("");
  const [usernameConfirmed, setUsernameConfirmed] = useState(false);

  // Task 2: like
  const [likeClicked, setLikeClicked] = useState(false);

  // Task 3: quote
  const [quoteClicked, setQuoteClicked] = useState(false);

  // Task 4: comment link
  const [commentClicked, setCommentClicked] = useState(false);
  const [commentLink, setCommentLink] = useState("");
  const [commentConfirmed, setCommentConfirmed] = useState(false);

  // Task 5: wallet
  const [wallet, setWallet] = useState("");

  const confirmUsername = () => {
    if (!isValidUsername(xUsername)) {
      setError("Enter a valid X username (letters, numbers, underscores, up to 15 chars).");
      return;
    }
    setError("");
    setUsernameConfirmed(true);
    setCurrentStep(2);
  };

  const confirmLike = () => {
    setCurrentStep(3);
  };

  const confirmQuote = () => {
    setCurrentStep(4);
  };

  const confirmComment = () => {
    if (!isValidXLink(commentLink)) {
      setError("Enter a valid X post link (https://x.com/username/status/...)");
      return;
    }
    setError("");
    setCommentConfirmed(true);
    setCurrentStep(5);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isValidEVM(wallet)) {
      setError("Enter a valid EVM address (0x followed by 40 hex characters).");
      return;
    }

    setSubmitting(true);

    try {
      const supabase = getSupabase();
      const cleanUsername = xUsername.replace(/^@/, "").trim();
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

  const stepDone = (step: number) => currentStep > step;
  const stepActive = (step: number) => currentStep === step;
  const stepLocked = (step: number) => currentStep < step;

  const badgeClasses = (step: number) => {
    if (stepDone(step))
      return "w-7 h-7 rounded-lg bg-accent-green/15 flex items-center justify-center shrink-0";
    if (stepActive(step))
      return "w-7 h-7 rounded-lg bg-purple-500/20 flex items-center justify-center shrink-0 ring-1 ring-purple-400/40";
    return "w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center shrink-0";
  };

  const badgeContent = (step: number) => {
    if (stepDone(step))
      return <span className="text-xs font-bold text-accent-green">&#10003;</span>;
    return (
      <span
        className={`text-xs font-heading font-bold ${stepActive(step) ? "text-purple-400" : "text-text-muted/40"}`}
      >
        {step}
      </span>
    );
  };

  const cardClasses = (step: number) => {
    if (stepDone(step)) return "card opacity-60";
    if (stepActive(step)) return "card border border-purple-500/20";
    return "card opacity-30 pointer-events-none select-none";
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
            Complete each task in order to apply for the mainnet waitlist
          </p>
        </div>

        {submitted ? (
          <div className="card text-center py-16">
            <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-accent-green/10 border border-accent-green/20 flex items-center justify-center">
              <span className="text-2xl font-bold text-accent-green">&#10003;</span>
            </div>
            <h2 className="font-heading text-xl font-bold text-accent-green mb-3">
              Application Submitted
            </h2>
            <p className="text-sm text-text-muted max-w-sm mx-auto leading-relaxed">
              Your application has been recorded. Testnet activity and points will be considered for allocation.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* ── Task 1: Follow + Username ── */}
            <div className={cardClasses(1)}>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={badgeClasses(1)}>{badgeContent(1)}</div>
                  <span className="text-sm font-medium text-text-primary">Follow Fracks</span>
                </div>
                {!stepDone(1) && (
                  <a
                    href="https://x.com/FrackStudio"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setFollowClicked(true)}
                    className="btn btn-ghost text-xs py-1.5 px-4 shrink-0"
                  >
                    Follow
                  </a>
                )}
              </div>

              {/* Username input unlocks after clicking Follow */}
              {stepActive(1) && followClicked && !usernameConfirmed && (
                <div className="mt-4 space-y-2 animate-fadeIn">
                  <label className="block text-xs text-text-muted">Your X username</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="@username"
                      value={xUsername}
                      onChange={(e) => setXUsername(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          confirmUsername();
                        }
                      }}
                      autoFocus
                      className="flex-1 bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={confirmUsername}
                      className="btn btn-primary text-xs py-2.5 px-5"
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              )}
              {stepDone(1) && (
                <p className="mt-2 text-xs text-text-muted pl-10">@{xUsername.replace(/^@/, "")}</p>
              )}
            </div>

            {/* ── Task 2: Like ── */}
            <div className={cardClasses(2)}>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={badgeClasses(2)}>{badgeContent(2)}</div>
                  <span className="text-sm font-medium text-text-primary">Like the pinned post</span>
                </div>
                {stepActive(2) && (
                  <div className="flex items-center gap-2 shrink-0">
                    {!likeClicked ? (
                      <a
                        href="https://x.com/FrackStudio"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setLikeClicked(true)}
                        className="btn btn-ghost text-xs py-1.5 px-4"
                      >
                        Like
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={confirmLike}
                        className="btn btn-primary text-xs py-1.5 px-4 animate-fadeIn"
                      >
                        Done
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* ── Task 3: Quote ── */}
            <div className={cardClasses(3)}>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={badgeClasses(3)}>{badgeContent(3)}</div>
                  <span className="text-sm font-medium text-text-primary">
                    Quote the pinned post adding &ldquo;Fracks&rdquo;
                  </span>
                </div>
                {stepActive(3) && (
                  <div className="flex items-center gap-2 shrink-0">
                    {!quoteClicked ? (
                      <a
                        href="https://x.com/FrackStudio"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setQuoteClicked(true)}
                        className="btn btn-ghost text-xs py-1.5 px-4"
                      >
                        Quote
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={confirmQuote}
                        className="btn btn-primary text-xs py-1.5 px-4 animate-fadeIn"
                      >
                        Done
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* ── Task 4: Tag frens + comment link ── */}
            <div className={cardClasses(4)}>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={badgeClasses(4)}>{badgeContent(4)}</div>
                  <span className="text-sm font-medium text-text-primary">Tag two frens in the comment</span>
                </div>
                {stepActive(4) && !commentClicked && (
                  <a
                    href="https://x.com/FrackStudio"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setCommentClicked(true)}
                    className="btn btn-ghost text-xs py-1.5 px-4 shrink-0"
                  >
                    Comment
                  </a>
                )}
              </div>

              {stepActive(4) && commentClicked && !commentConfirmed && (
                <div className="mt-4 space-y-2 animate-fadeIn">
                  <label className="block text-xs text-text-muted">Paste your comment link</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="https://x.com/yourname/status/..."
                      value={commentLink}
                      onChange={(e) => setCommentLink(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          confirmComment();
                        }
                      }}
                      autoFocus
                      className="flex-1 bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={confirmComment}
                      className="btn btn-primary text-xs py-2.5 px-5"
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              )}
              {stepDone(4) && (
                <p className="mt-2 text-xs text-text-muted pl-10 truncate">{commentLink}</p>
              )}
            </div>

            {/* ── Task 5: EVM Wallet ── */}
            <div className={cardClasses(5)}>
              <div className="flex items-center gap-3 mb-1">
                <div className={badgeClasses(5)}>{badgeContent(5)}</div>
                <span className="text-sm font-medium text-text-primary">Submit EVM address</span>
              </div>

              {stepActive(5) && (
                <form onSubmit={handleSubmit} className="mt-4 space-y-3 animate-fadeIn">
                  <div>
                    <label className="block text-xs text-text-muted mb-1.5">Your wallet address</label>
                    <input
                      type="text"
                      placeholder="0x..."
                      value={wallet}
                      onChange={(e) => setWallet(e.target.value)}
                      autoFocus
                      className="w-full bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors font-mono"
                    />
                  </div>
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

            {error && (
              <div className="card border-l-2 border-accent-red">
                <p className="text-sm text-accent-red">{error}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
