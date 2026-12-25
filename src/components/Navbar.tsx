"use client";

import Link from "next/link";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { injected } from "wagmi/connectors";
import { useState } from "react";

export default function Navbar() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();
  const [mobileOpen, setMobileOpen] = useState(false);

  const truncatedAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : "";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 mc-stone-bg border-b-4 border-mc-border">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-mc-gold border-2 border-mc-border flex items-center justify-center">
              <span className="text-mc-black text-xs font-bold">F</span>
            </div>
            <span className="text-mc-gold text-sm tracking-wider hidden sm:block">
              FRACKS
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              className="text-mc-white hover:text-mc-gold transition-colors text-[10px]"
            >
              HOME
            </Link>
            <Link
              href="/mint"
              className="text-mc-white hover:text-mc-gold transition-colors text-[10px]"
            >
              MINT
            </Link>
            <Link
              href="/activate"
              className="text-mc-white hover:text-mc-gold transition-colors text-[10px]"
            >
              THE FORGE
            </Link>
            <Link
              href="/leaderboard"
              className="text-mc-white hover:text-mc-gold transition-colors text-[10px]"
            >
              LEADERBOARD
            </Link>
          </div>

          {/* Wallet Button */}
          <div className="flex items-center gap-3">
            {isConnected ? (
              <button
                onClick={() => disconnect()}
                className="mc-btn mc-btn-secondary text-[8px] py-2 px-3"
              >
                {truncatedAddress}
              </button>
            ) : (
              <button
                onClick={() => connect({ connector: injected() })}
                className="mc-btn mc-btn-primary text-[8px] py-2 px-3"
              >
                CONNECT
              </button>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden mc-btn mc-btn-secondary text-[8px] py-2 px-2"
            >
              ☰
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden mc-panel mb-4">
            <div className="flex flex-col gap-4">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="text-mc-white hover:text-mc-gold text-[10px]"
              >
                HOME
              </Link>
              <Link
                href="/mint"
                onClick={() => setMobileOpen(false)}
                className="text-mc-white hover:text-mc-gold text-[10px]"
              >
                MINT
              </Link>
              <Link
                href="/activate"
                onClick={() => setMobileOpen(false)}
                className="text-mc-white hover:text-mc-gold text-[10px]"
              >
                THE FORGE
              </Link>
              <Link
                href="/leaderboard"
                onClick={() => setMobileOpen(false)}
                className="text-mc-white hover:text-mc-gold text-[10px]"
              >
                LEADERBOARD
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
