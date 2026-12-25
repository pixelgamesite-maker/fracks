"use client";

type BlockVariant = "stone" | "dirt" | "grass" | "gold" | "diamond" | "obsidian";

interface MinecraftBlockProps {
  variant?: BlockVariant;
  size?: number;
  className?: string;
  children?: React.ReactNode;
  glowing?: boolean;
}

const variantStyles: Record<BlockVariant, { bg: string; highlight: string; shadow: string }> = {
  stone: {
    bg: "bg-mc-stone",
    highlight: "rgba(255,255,255,0.2)",
    shadow: "rgba(0,0,0,0.4)",
  },
  dirt: {
    bg: "bg-mc-dirt",
    highlight: "rgba(255,255,255,0.15)",
    shadow: "rgba(0,0,0,0.4)",
  },
  grass: {
    bg: "bg-mc-green",
    highlight: "rgba(255,255,255,0.25)",
    shadow: "rgba(0,0,0,0.3)",
  },
  gold: {
    bg: "bg-mc-gold",
    highlight: "rgba(255,255,255,0.3)",
    shadow: "rgba(0,0,0,0.3)",
  },
  diamond: {
    bg: "bg-mc-cyan",
    highlight: "rgba(255,255,255,0.35)",
    shadow: "rgba(0,0,0,0.3)",
  },
  obsidian: {
    bg: "bg-mc-purple",
    highlight: "rgba(255,255,255,0.1)",
    shadow: "rgba(0,0,0,0.5)",
  },
};

export default function MinecraftBlock({
  variant = "stone",
  size = 64,
  className = "",
  children,
  glowing = false,
}: MinecraftBlockProps) {
  const style = variantStyles[variant];

  return (
    <div
      className={`${style.bg} ${className} ${glowing ? "animate-glow" : ""} relative`}
      style={{
        width: size,
        height: size,
        border: "4px solid #1a1a1a",
        boxShadow: `
          inset 3px 3px 0 ${style.highlight},
          inset -3px -3px 0 ${style.shadow},
          0 4px 0 rgba(0,0,0,0.5)
        `,
      }}
    >
      {children}
    </div>
  );
}
