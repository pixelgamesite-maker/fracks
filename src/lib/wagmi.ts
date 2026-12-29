import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { defineChain } from "viem";

// Ink Sepolia Testnet
export const inkSepolia = defineChain({
  id: 763373,
  name: "Ink Sepolia",
  nativeCurrency: {
    name: "Ether",
    symbol: "ETH",
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ["https://rpc-gel-sepolia.inkonchain.com"],
    },
  },
  blockExplorers: {
    default: {
      name: "Ink Sepolia Explorer",
      url: "https://explorer-sepolia.inkonchain.com",
    },
  },
  testnet: true,
});

// Ink Mainnet
export const inkMainnet = defineChain({
  id: 57073,
  name: "Ink",
  nativeCurrency: {
    name: "Ether",
    symbol: "ETH",
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ["https://rpc-gel.inkonchain.com"],
    },
  },
  blockExplorers: {
    default: {
      name: "Ink Explorer",
      url: "https://explorer.inkonchain.com",
    },
  },
  testnet: false,
});

/**
 * WalletConnect project id — free from https://cloud.reown.com
 * Set VITE_WALLETCONNECT_PROJECT_ID in .env. Without it, injected wallets
 * (MetaMask and friends) still work, but WalletConnect / mobile deep links
 * won't.
 */
const projectId = (import.meta.env.VITE_WALLETCONNECT_PROJECT_ID ?? "").trim();

export const WALLETCONNECT_READY = projectId.length > 0;

// getDefaultConfig wires up the full connector set (injected, MetaMask,
// WalletConnect, Coinbase, …) and the wallet-selection modal, instead of the
// bare injected() connector that only works with a desktop extension.
export const config = getDefaultConfig({
  appName: "Fracks",
  appDescription: "Mint, forge, and earn on Ink.",
  appIcon: "/images/logo.png",
  // getDefaultConfig requires a string; an empty one degrades to injected-only
  // rather than throwing.
  projectId: projectId || "fracks-dev",
  chains: [inkSepolia],
  ssr: false,
});
