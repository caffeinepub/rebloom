import { Badge as BadgeEnum } from "../../backend";

const BADGE_ORDER: BadgeEnum[] = [
  BadgeEnum.seedling,
  BadgeEnum.sprout,
  BadgeEnum.bloom,
  BadgeEnum.flourish,
  BadgeEnum.forest,
];

const BADGE_META: Record<
  BadgeEnum,
  { emoji: string; label: string; description: string }
> = {
  [BadgeEnum.seedling]: {
    emoji: "🌱",
    label: "Eco Beginner",
    description: "Just started your journey",
  },
  [BadgeEnum.sprout]: {
    emoji: "🌿",
    label: "Eco Aware",
    description: "Growing sustainability habits",
  },
  [BadgeEnum.bloom]: {
    emoji: "♻️",
    label: "Recycling Pro",
    description: "Active recycler & trader",
  },
  [BadgeEnum.flourish]: {
    emoji: "🌍",
    label: "Green Champion",
    description: "Community eco leader",
  },
  [BadgeEnum.forest]: {
    emoji: "🏆",
    label: "Sustainability Leader",
    description: "A true circular economy hero",
  },
};

interface BadgeDisplayProps {
  earnedBadges: BadgeEnum[];
  compact?: boolean;
}

export function BadgeDisplay({
  earnedBadges,
  compact = false,
}: BadgeDisplayProps) {
  const earnedSet = new Set(earnedBadges);

  if (compact) {
    return (
      <div className="flex gap-2">
        {BADGE_ORDER.map((badge) => {
          const meta = BADGE_META[badge];
          const earned = earnedSet.has(badge);
          return (
            <span
              key={badge}
              className={`text-2xl transition-all ${earned ? "opacity-100" : "opacity-25 grayscale"}`}
              title={`${meta.label}: ${meta.description}`}
            >
              {meta.emoji}
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      {BADGE_ORDER.map((badge) => {
        const meta = BADGE_META[badge];
        const earned = earnedSet.has(badge);
        return (
          <div
            key={badge}
            className={`flex flex-col items-center gap-1 transition-all ${earned ? "opacity-100" : "opacity-30 grayscale"}`}
          >
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
                earned ? "bg-sage-100 shadow-sm" : "bg-muted"
              }`}
            >
              {meta.emoji}
            </div>
            <span className="text-[10px] text-muted-foreground text-center leading-tight max-w-[48px]">
              {meta.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
