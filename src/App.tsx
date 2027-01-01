import { Routes, Route } from "react-router-dom";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import { config } from "./lib/wagmi";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Testnet from "./pages/Testnet";
import Leaderboard from "./pages/Leaderboard";
import Whitelist from "./pages/Whitelist";
import Profile from "./pages/Profile";
import { useState } from "react";

// Themed to match the Fracks palette (purple/lavender on ink surfaces).
const fracksTheme = darkTheme({
  accentColor: "#8b5cf6",
  accentColorForeground: "#ffffff",
  borderRadius: "large",
  fontStack: "system",
  overlayBlur: "small",
});
fracksTheme.colors.modalBackground = "#161230";
fracksTheme.colors.modalBorder = "rgba(139, 92, 246, 0.2)";

export default function App() {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={fracksTheme} modalSize="compact">
          <Navbar />
          <main className="flex-1 pt-16">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/testnet" element={<Testnet />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/whitelist" element={<Whitelist />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </main>
          <Footer />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
