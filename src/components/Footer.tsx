"use client";

import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border-subtle py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Image
              src="/images/logo.png"
              alt="Fracks"
              width={24}
              height={24}
              className="rounded-md opacity-60"
            />
            <span className="text-sm text-text-muted">
              &copy; 2024 Fracks. Built on Ink Chain.
            </span>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-text-muted hover:text-lavender transition-colors"
            >
              Twitter
            </a>
            <a
              href="https://discord.gg"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-text-muted hover:text-lavender transition-colors"
            >
              Discord
            </a>
            <a
              href="https://docs.inkonchain.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-text-muted hover:text-lavender transition-colors"
            >
              Ink Chain
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
