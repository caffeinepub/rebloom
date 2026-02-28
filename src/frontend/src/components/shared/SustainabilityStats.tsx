import type { SustainabilityStats } from "../../backend";

interface SustainabilityStatsProps {
  stats: SustainabilityStats;
  compact?: boolean;
}

export function SustainabilityStatsDisplay({
  stats,
  compact = false,
}: SustainabilityStatsProps) {
  const items = [
    {
      icon: "🌿",
      label: "Waste saved",
      value: `${stats.wasteSavedKg.toFixed(1)} kg`,
      color: "bg-sage-100 text-sage-700",
    },
    {
      icon: "☁️",
      label: "CO₂ reduced",
      value: `${stats.co2SavedKg.toFixed(1)} kg`,
      color: "bg-sage-100 text-sage-700",
    },
    {
      icon: "💧",
      label: "Water saved",
      value: `${stats.waterSavedLiters.toFixed(0)} L`,
      color: "bg-sky-50 text-sky-700",
    },
  ];

  if (compact) {
    return (
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span
            key={item.label}
            className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${item.color}`}
          >
            <span>{item.icon}</span>
            <span>{item.value}</span>
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      {items.map((item) => (
        <div
          key={item.label}
          className={`flex flex-col items-center text-center p-3 rounded-xl ${item.color}`}
        >
          <span className="text-2xl mb-1">{item.icon}</span>
          <span className="text-base font-bold">{item.value}</span>
          <span className="text-xs opacity-75 leading-tight">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
