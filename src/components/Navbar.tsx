import { Link } from "react-router-dom";
import { useAccount } from "wagmi";
import { useConnectModal, useAccountModal } from "@rainbow-me/rainbowkit";
import { useState } from "react";

export default function Navbar() {
  const { address, isConnected } = useAccount();
  const { openConnectModal } = useConnectModal();
  const { openAccountModal } = useAccountModal();
  const [mobileOpen, setMobileOpen] = useState(false);

  const truncatedAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : "";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-bg-primary/80 backdrop-blur-xl border-b border-border-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="Fracks"
              width={32}
              height={32}
              className="rounded-lg"
            />
            <span className="font-heading text-lg font-bold text-text-primary tracking-wide">
              Fracks
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <Link to="/" className="btn-ghost rounded-lg text-sm">Home</Link>
            <Link to="/testnet" className="btn-ghost rounded-lg text-sm">Testnet</Link>
            <Link to="/leaderboard" className="btn-ghost rounded-lg text-sm">Leaderboard</Link>
            {isConnected && (
              <Link to="/profile" className="btn-ghost rounded-lg text-sm">Profile</Link>
            )}
          </div>

          <div className="flex items-center gap-3">
            {isConnected ? (
              <button onClick={openAccountModal} className="btn btn-secondary text-sm py-2 px-4">
                {truncatedAddress}
              </button>
            ) : (
              <button onClick={openConnectModal} className="btn btn-primary text-sm py-2 px-4">
                Connect
              </button>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-card transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {mobileOpen ? (
                  <path d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path d="M3 12h18M3 6h18M3 18h18" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-border-subtle">
            <div className="flex flex-col gap-1">
              <Link to="/" onClick={() => setMobileOpen(false)} className="btn-ghost rounded-lg text-sm py-3">Home</Link>
              <Link to="/testnet" onClick={() => setMobileOpen(false)} className="btn-ghost rounded-lg text-sm py-3">Testnet</Link>
              <Link to="/leaderboard" onClick={() => setMobileOpen(false)} className="btn-ghost rounded-lg text-sm py-3">Leaderboard</Link>
              {isConnected && (
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="btn-ghost rounded-lg text-sm py-3">Profile</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
