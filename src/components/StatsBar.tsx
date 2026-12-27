"use client";

interface StatItemProps {
  label: string;
  value: string;
  color?: string;
}

function StatItem({ label, value, color = "text-purple-300" }: StatItemProps) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs text-text-muted uppercase tracking-wider">{label}</span>
      <span className={`text-lg font-heading font-bold ${color}`}>{value}</span>
    </div>
  );
}

export default function StatsBar() {
  return (
    <div className="card flex flex-wrap justify-around gap-6 py-5">
      <StatItem label="Supply" value="Unlimited" />
      <StatItem label="Minted" value="0" color="text-accent-green" />
      <StatItem label="Activated" value="0" color="text-accent-cyan" />
      <StatItem label="Burned" value="0" color="text-sunset-pink" />
    </div>
  );
}
