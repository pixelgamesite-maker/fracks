import { Routes, Route } from "react-router-dom";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { config } from "./lib/wagmi";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Testnet from "./pages/Testnet";
import Leaderboard from "./pages/Leaderboard";
import Whitelist from "./pages/Whitelist";
import { useState } from "react";

export default function App() {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <Navbar />
        <main className="flex-1 pt-16">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/testnet" element={<Testnet />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/whitelist" element={<Whitelist />} />
          </Routes>
        </main>
        <Footer />
      </QueryClientProvider>
    </WagmiProvider>
  );
}
