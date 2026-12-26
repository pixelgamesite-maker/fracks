"use client";

interface StatItemProps {
  label: string;
  value: string;
  color?: string;
}

function StatItem({ label, value, color = "text-mc-gold" }: StatItemProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-[8px] text-mc-stone-light uppercase">{label}</span>
      <span className={`text-sm ${color}`}>{value}</span>
    </div>
  );
}

export default function StatsBar() {
  return (
    <div className="mc-panel flex flex-wrap justify-around gap-6 py-6">
      <StatItem label="Total Supply" value="∞ (TESTNET)" />
      <StatItem label="Minted" value="0" color="text-mc-green-light" />
      <StatItem label="Activated" value="0" color="text-mc-cyan" />
      <StatItem label="Tokens Burned" value="0" color="text-mc-red" />
    </div>
  );
}
