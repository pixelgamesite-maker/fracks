"use client";

export default function Footer() {
  return (
    <footer className="mc-stone-bg border-t-4 border-mc-border py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <div className="flex justify-center gap-6 mb-6">
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-mc-stone-light hover:text-mc-gold text-[10px] transition-colors"
          >
            TWITTER
          </a>
          <a
            href="https://discord.gg"
            target="_blank"
            rel="noopener noreferrer"
            className="text-mc-stone-light hover:text-mc-gold text-[10px] transition-colors"
          >
            DISCORD
          </a>
          <a
            href="https://docs.inkonchain.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-mc-stone-light hover:text-mc-gold text-[10px] transition-colors"
          >
            INK CHAIN
          </a>
        </div>
        <p className="text-[8px] text-mc-stone">
          &copy; 2024 FRACKS. ALL RIGHTS RESERVED.
        </p>
        <p className="text-[7px] text-mc-stone-dark mt-2">
          BUILT ON INK CHAIN | 888 SUPPLY | BURN TO ACTIVATE
        </p>
      </div>
    </footer>
  );
}
