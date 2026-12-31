import { useState, useEffect, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";

/* ── Supabase ─────────────────────────────────────────────────────────── */

function getSupabase() {
  const url = import.meta.env.VITE_SUPABASE_URL || "";
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
  return createClient(url, key);
}

/* ── Helpers ──────────────────────────────────────────────────────────── */

function isValidEVM(address: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(address.trim());
}

function isValidXLink(url: string) {
  return /^https?:\/\/(x\.com|twitter\.com)\/\w+\/status\/\d+/.test(url.trim());
}

function isValidUsername(name: string) {
  const clean = name.replace(/^@/, "").trim();
  return clean.length >= 1 && /^[a-zA-Z0-9_]{1,15}$/.test(clean);
}

/** Deterministic 6-char referral code from a wallet address. */
function refCodeFromWallet(wallet: string): string {
  const hex = wallet.toLowerCase().replace(/^0x/, "");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous 0/O/1/I
  let code = "";
  for (let i = 0; i < 6; i++) {
    const nibble = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    code += chars[nibble % chars.length];
  }
  return code;
}

/** Read ?ref= from URL and stash in sessionStorage. */
function captureReferral() {
  try {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) sessionStorage.setItem("fracks_ref", ref);
  } catch { /* ok */ }
}

function getStoredReferral(): string {
  try { return sessionStorage.getItem("fracks_ref") || ""; } catch { return ""; }
}

const STORAGE_KEY = "fracks_wl_submitted";
const SITE_DOMAIN = typeof window !== "undefined" ? window.location.origin : "";
const X_HANDLE = "FrackStudio";
const X_URL = `https://x.com/${X_HANDLE}`;

/* ── Types ────────────────────────────────────────────────────────────── */

type Step = 1 | 2 | 3 | 4 | 5;

interface Props {
  open: boolean;
  onClose: () => void;
}

/* ── Component ────────────────────────────────────────────────────────── */

export default function WhitelistModal({ open, onClose }: Props) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [currentStep, setCurrentStep] = useState<Step>(1);

  // Step 1 — X handle
  const [xUsername, setXUsername] = useState("");
  const [usernameConfirmed, setUsernameConfirmed] = useState(false);

  // Step 2 — Follow + like
  const [followClicked, setFollowClicked] = useState(false);

  // Step 3 — Comment + tag 2 frens
  const [commentClicked, setCommentClicked] = useState(false);
  const [commentLink, setCommentLink] = useState("");
  const [commentConfirmed, setCommentConfirmed] = useState(false);

  // Step 4 — Quote
  const [quoteClicked, setQuoteClicked] = useState(false);
  const [quoteLink, setQuoteLink] = useState("");
  const [quoteConfirmed, setQuoteConfirmed] = useState(false);

  // Step 5 — Wallet
  const [wallet, setWallet] = useState("");

  // Post-submit
  const [refCode, setRefCode] = useState("");
  const [frensCount, setFrensCount] = useState(0);
  const [copied, setCopied] = useState(false);

  // Capture referral code from URL on mount
  useEffect(() => { captureReferral(); }, []);

  // Check localStorage for prior submission
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        if (data.submitted) {
          setSubmitted(true);
          setRefCode(data.refCode || "");
          setWallet(data.wallet || "");
        }
      }
    } catch { /* ok */ }
  }, []);

  // Fetch frens count when submitted
  useEffect(() => {
    if (!submitted || !refCode) return;
    const supabase = getSupabase();
    supabase
      .from("fracks")
      .select("id", { count: "exact", head: true })
      .eq("referred_by", refCode)
      .then(({ count }) => {
        if (typeof count === "number") setFrensCount(count);
      });
  }, [submitted, refCode]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  /* ── Step confirmations ─────────────────────────────────────────────── */

  const confirmUsername = () => {
    if (!isValidUsername(xUsername)) {
      setError("Enter a valid X username (letters, numbers, underscores, up to 15 chars).");
      return;
    }
    setError("");
    setUsernameConfirmed(true);
    setCurrentStep(2);
  };

  const confirmFollow = () => { setCurrentStep(3); };

  const confirmComment = () => {
    if (!isValidXLink(commentLink)) {
      setError("Paste a valid X post link (https://x.com/username/status/...)");
      return;
    }
    setError("");
    setCommentConfirmed(true);
    setCurrentStep(4);
  };

  const confirmQuote = () => {
    if (!isValidXLink(quoteLink)) {
      setError("Paste a valid X post link (https://x.com/username/status/...)");
      return;
    }
    setError("");
    setQuoteConfirmed(true);
    setCurrentStep(5);
  };

  /* ── Submit ─────────────────────────────────────────────────────────── */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedWallet = wallet.trim();
    if (!isValidEVM(trimmedWallet)) {
      setError("Enter a valid EVM address (0x followed by 40 hex characters).");
      return;
    }

    setSubmitting(true);

    try {
      const supabase = getSupabase();
      const cleanUsername = xUsername.replace(/^@/, "").trim();
      const code = refCodeFromWallet(trimmedWallet);
      const referredBy = getStoredReferral() || null;

      const { error: dbError } = await supabase.from("fracks").insert([
        {
          wallet: trimmedWallet,
          x_handle: cleanUsername,
          comment_url: commentLink.trim() || null,
          quote_url: quoteLink.trim() || null,
          ref_code: code,
          referred_by: referredBy,
        },
      ]);

      if (dbError) {
        if (dbError.code === "23505") {
          // Wallet already submitted — look up their existing ref code
          const { data } = await supabase
            .from("fracks")
            .select("ref_code")
            .eq("wallet", trimmedWallet)
            .single();
          const existingCode = data?.ref_code || code;
          setRefCode(existingCode);
          try {
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({ submitted: true, refCode: existingCode, wallet: trimmedWallet })
            );
          } catch { /* ok */ }
          setSubmitted(true);
          setSubmitting(false);
          return;
        }
        setError("Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      setRefCode(code);
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ submitted: true, refCode: code, wallet: trimmedWallet })
        );
      } catch { /* ok */ }
      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again.");
    }

    setSubmitting(false);
  };

  /* ── Referral helpers ───────────────────────────────────────────────── */

  const referralLink = `${SITE_DOMAIN}/whitelist?ref=${refCode}`;

  const copyLink = useCallback(() => {
    navigator.clipboard.writeText(referralLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [referralLink]);

  const shareOnX = () => {
    const text = encodeURIComponent(
      `I just applied for the @${X_HANDLE} whitelist. Join me and let's earn together\n\n${referralLink}`
    );
    window.open(`https://x.com/intent/tweet?text=${text}`, "_blank");
  };

  /* ── UI helpers ─────────────────────────────────────────────────────── */

  const stepDone = (step: number) => currentStep > step;
  const stepActive = (step: number) => currentStep === step;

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
      <span className={`text-xs font-heading font-bold ${stepActive(step) ? "text-purple-400" : "text-text-muted/40"}`}>
        {step}
      </span>
    );
  };

  const cardClasses = (step: number) => {
    if (stepDone(step)) return "card opacity-60";
    if (stepActive(step)) return "card border border-purple-500/20";
    return "card opacity-30 pointer-events-none select-none";
  };

  if (!open) return null;

  /* ── Render ─────────────────────────────────────────────────────────── */

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl bg-bg-secondary border border-border-subtle shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-text-muted hover:text-text-primary transition-colors z-10"
        >
          &#10005;
        </button>

        <div className="p-6 sm:p-8">
          <div className="text-center mb-8">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary mb-2">
              Whitelist Application
            </h2>
            <p className="text-sm text-text-secondary">
              Complete each task to apply for the mainnet waitlist
            </p>
          </div>

          {submitted ? (
            /* ── Post-submit: referral screen ─────────────────────────── */
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-accent-green/10 border border-accent-green/20 flex items-center justify-center">
                  <span className="text-2xl font-bold text-accent-green">&#10003;</span>
                </div>
                <h3 className="font-heading text-xl font-bold text-accent-green mb-2">
                  Application Submitted
                </h3>
                <p className="text-sm text-text-muted max-w-sm mx-auto leading-relaxed">
                  Refer frens to boost your allocation
                </p>
              </div>

              {/* Referral link */}
              <div className="card">
                <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">
                  Your referral link
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={referralLink}
                    className="flex-1 bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary font-mono truncate"
                  />
                  <button
                    onClick={copyLink}
                    className="btn btn-ghost text-xs py-2.5 px-4 shrink-0"
                  >
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>

              {/* Share + count */}
              <div className="flex gap-3">
                <button onClick={shareOnX} className="btn btn-primary flex-1 text-sm py-3">
                  Share on X
                </button>
                <div className="card flex items-center justify-center px-6 shrink-0">
                  <div className="text-center">
                    <p className="text-xl font-heading font-bold text-lavender">{frensCount}</p>
                    <p className="text-[10px] text-text-muted uppercase tracking-wider">Frens referred</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ── The five-step form ───────────────────────────────────── */
            <div className="space-y-4">
              {/* Step 1: X handle */}
              <div className={cardClasses(1)}>
                <div className="flex items-center gap-3">
                  <div className={badgeClasses(1)}>{badgeContent(1)}</div>
                  <span className="text-sm font-medium text-text-primary">Enter your X handle</span>
                </div>

                {stepActive(1) && !usernameConfirmed && (
                  <div className="mt-4 space-y-2 animate-fadeIn">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="@username"
                        value={xUsername}
                        onChange={(e) => setXUsername(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); confirmUsername(); } }}
                        autoFocus
                        className="flex-1 bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors"
                      />
                      <button type="button" onClick={confirmUsername} className="btn btn-primary text-xs py-2.5 px-5">
                        Confirm
                      </button>
                    </div>
                  </div>
                )}
                {stepDone(1) && (
                  <p className="mt-2 text-xs text-text-muted pl-10">@{xUsername.replace(/^@/, "")}</p>
                )}
              </div>

              {/* Step 2: Follow + like */}
              <div className={cardClasses(2)}>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={badgeClasses(2)}>{badgeContent(2)}</div>
                    <span className="text-sm font-medium text-text-primary">Follow and like the pinned post</span>
                  </div>
                  {stepActive(2) && (
                    <div className="shrink-0">
                      {!followClicked ? (
                        <a
                          href={X_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setFollowClicked(true)}
                          className="btn btn-ghost text-xs py-1.5 px-4"
                        >
                          Open
                        </a>
                      ) : (
                        <button type="button" onClick={confirmFollow} className="btn btn-primary text-xs py-1.5 px-4 animate-fadeIn">
                          Done
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Step 3: Comment + tag 2 frens */}
              <div className={cardClasses(3)}>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={badgeClasses(3)}>{badgeContent(3)}</div>
                    <span className="text-sm font-medium text-text-primary">Comment and tag 2 frens</span>
                  </div>
                  {stepActive(3) && !commentClicked && (
                    <a
                      href={X_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setCommentClicked(true)}
                      className="btn btn-ghost text-xs py-1.5 px-4 shrink-0"
                    >
                      Comment
                    </a>
                  )}
                </div>

                {stepActive(3) && commentClicked && !commentConfirmed && (
                  <div className="mt-4 space-y-2 animate-fadeIn">
                    <label className="block text-xs text-text-muted">Paste your comment link</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="https://x.com/yourname/status/..."
                        value={commentLink}
                        onChange={(e) => setCommentLink(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); confirmComment(); } }}
                        autoFocus
                        className="flex-1 bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors font-mono text-xs"
                      />
                      <button type="button" onClick={confirmComment} className="btn btn-primary text-xs py-2.5 px-5">
                        Confirm
                      </button>
                    </div>
                  </div>
                )}
                {stepDone(3) && (
                  <p className="mt-2 text-xs text-text-muted pl-10 truncate">{commentLink}</p>
                )}
              </div>

              {/* Step 4: Quote the post */}
              <div className={cardClasses(4)}>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={badgeClasses(4)}>{badgeContent(4)}</div>
                    <span className="text-sm font-medium text-text-primary">Quote the post adding "Fracks"</span>
                  </div>
                  {stepActive(4) && !quoteClicked && (
                    <a
                      href={X_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setQuoteClicked(true)}
                      className="btn btn-ghost text-xs py-1.5 px-4 shrink-0"
                    >
                      Quote
                    </a>
                  )}
                </div>

                {stepActive(4) && quoteClicked && !quoteConfirmed && (
                  <div className="mt-4 space-y-2 animate-fadeIn">
                    <label className="block text-xs text-text-muted">Paste your quote link</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="https://x.com/yourname/status/..."
                        value={quoteLink}
                        onChange={(e) => setQuoteLink(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); confirmQuote(); } }}
                        autoFocus
                        className="flex-1 bg-bg-primary/50 border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/30 transition-colors font-mono text-xs"
                      />
                      <button type="button" onClick={confirmQuote} className="btn btn-primary text-xs py-2.5 px-5">
                        Confirm
                      </button>
                    </div>
                  </div>
                )}
                {stepDone(4) && (
                  <p className="mt-2 text-xs text-text-muted pl-10 truncate">{quoteLink}</p>
                )}
              </div>

              {/* Step 5: EVM wallet */}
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
    </div>
  );
}
