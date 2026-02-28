import { Progress } from "@/components/ui/progress";
import { motion } from "motion/react";
import { Badge as BadgeEnum, RequestStatus } from "../backend";
import { BadgeDisplay } from "../components/shared/BadgeDisplay";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCallerProfile, useOpenRequests } from "../hooks/useQueries";

const BADGE_LEVELS = [
  {
    badge: BadgeEnum.seedling,
    label: "Eco Beginner",
    emoji: "🌱",
    minPoints: 0,
    maxPoints: 99,
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    badge: BadgeEnum.sprout,
    label: "Eco Aware",
    emoji: "🌿",
    minPoints: 100,
    maxPoints: 249,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    badge: BadgeEnum.bloom,
    label: "Recycling Pro",
    emoji: "♻️",
    minPoints: 250,
    maxPoints: 499,
    color: "text-teal-600",
    bg: "bg-teal-50",
  },
  {
    badge: BadgeEnum.flourish,
    label: "Green Champion",
    emoji: "🌍",
    minPoints: 500,
    maxPoints: 999,
    color: "text-sage-700",
    bg: "bg-sage-50",
  },
  {
    badge: BadgeEnum.forest,
    label: "Sustainability Leader",
    emoji: "🏆",
    minPoints: 1000,
    maxPoints: Number.POSITIVE_INFINITY,
    color: "text-sage-900",
    bg: "bg-sage-100",
  },
];

// Estimate eco-points from credits (credits * 0.67 ≈ eco-points)
function getEcoPoints(credits: number): number {
  return Math.floor(credits * 0.67);
}

function getCurrentBadgeLevel(ecoPoints: number) {
  for (let i = BADGE_LEVELS.length - 1; i >= 0; i--) {
    if (ecoPoints >= BADGE_LEVELS[i].minPoints) {
      return { level: BADGE_LEVELS[i], index: i };
    }
  }
  return { level: BADGE_LEVELS[0], index: 0 };
}

export function ImpactPage() {
  const { identity } = useInternetIdentity();
  const { data: profile, isLoading } = useCallerProfile();
  const { data: requests } = useOpenRequests();

  const credits = Number(profile?.credits ?? 50);
  const ecoPoints = getEcoPoints(credits);
  const { level: currentLevel, index: currentIndex } =
    getCurrentBadgeLevel(ecoPoints);
  const nextLevel =
    currentIndex < BADGE_LEVELS.length - 1
      ? BADGE_LEVELS[currentIndex + 1]
      : null;

  const progressToNext = nextLevel
    ? Math.min(
        100,
        ((ecoPoints - currentLevel.minPoints) /
          (nextLevel.minPoints - currentLevel.minPoints)) *
          100,
      )
    : 100;

  const principalStr = identity?.getPrincipal().toString();
  const myDonations =
    requests?.filter((r) => r.createdBy.toString() === principalStr) ?? [];

  // Simulate referral code
  const referralCode = profile?.displayName
    ? `REBLOOM-${profile.displayName.slice(0, 4).toUpperCase()}`
    : "REBLOOM-ECO";

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 sticky top-0 bg-background z-10">
        <h1 className="font-display font-bold text-2xl text-foreground">
          My Impact
        </h1>
        <p className="text-muted-foreground text-xs mt-0.5">
          Your sustainability journey
        </p>
      </div>

      <div className="px-4 pb-24 space-y-5">
        {/* ── Badge Level Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className={`rounded-2xl p-4 ${currentLevel.bg} border border-sage-200`}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-muted-foreground font-medium">
                Current Level
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-2xl">{currentLevel.emoji}</span>
                <h2
                  className={`font-display font-bold text-xl ${currentLevel.color}`}
                >
                  {currentLevel.label}
                </h2>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Eco-Points</p>
              <p className="font-display font-bold text-3xl text-primary">
                {ecoPoints}
              </p>
            </div>
          </div>

          {nextLevel && (
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                <span>{ecoPoints} pts</span>
                <span>
                  {nextLevel.label} at {nextLevel.minPoints} pts
                </span>
              </div>
              <Progress value={progressToNext} className="h-2 bg-white/60" />
              <p className="text-xs text-muted-foreground mt-1.5">
                {nextLevel.minPoints - ecoPoints} more points to{" "}
                <strong>{nextLevel.label}</strong>
              </p>
            </div>
          )}
          {!nextLevel && (
            <p className="text-xs text-sage-700 font-medium mt-2">
              🎉 You've reached the highest level!
            </p>
          )}
        </motion.div>

        {/* ── Stats Row ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-3"
        >
          {[
            {
              icon: "💳",
              value: credits.toString(),
              label: "Credits",
              bg: "bg-card",
            },
            {
              icon: "♻️",
              value: myDonations.length.toString(),
              label: "Donations",
              bg: "bg-card",
            },
            {
              icon: "⭐",
              value: ecoPoints.toString(),
              label: "Eco-Points",
              bg: "bg-card",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`${stat.bg} rounded-2xl p-3 text-center shadow-xs`}
            >
              <div className="text-xl mb-1">{stat.icon}</div>
              <div className="font-display font-bold text-lg text-foreground">
                {stat.value}
              </div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* ── Badge Progression ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-card rounded-2xl p-4 shadow-xs"
        >
          <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-1.5">
            🏅 Badge Journey
          </h3>
          <BadgeDisplay earnedBadges={profile?.badges ?? []} />
          <div className="mt-3 space-y-1">
            {BADGE_LEVELS.map((lvl) => (
              <div
                key={lvl.badge}
                className="flex items-center justify-between text-xs"
              >
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span>{lvl.emoji}</span>
                  {lvl.label}
                </span>
                <span className="text-muted-foreground">
                  {lvl.minPoints === 0 ? "Start" : `${lvl.minPoints}+ pts`}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── My Donations ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-1.5">
            ♻️ My Donation Requests ({myDonations.length})
          </h3>
          {myDonations.length === 0 ? (
            <div className="bg-card rounded-2xl p-6 text-center shadow-xs">
              <p className="text-4xl mb-2">📦</p>
              <p className="text-sm font-semibold text-foreground mb-1">
                No donations yet
              </p>
              <p className="text-xs text-muted-foreground">
                Head to the Donate tab to schedule your first recycling
                donation!
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {myDonations.map((req, i) => {
                const statusConfig = {
                  [RequestStatus.open]: {
                    label: "Scheduled",
                    className: "bg-sage-100 text-sage-700",
                  },
                  [RequestStatus.accepted]: {
                    label: "Collected",
                    className: "bg-yellow-50 text-yellow-700",
                  },
                  [RequestStatus.completed]: {
                    label: "Completed",
                    className: "bg-green-100 text-green-700",
                  },
                };
                const cfg =
                  statusConfig[req.status] ?? statusConfig[RequestStatus.open];

                let pickupInfo = "";
                try {
                  const parsed = JSON.parse(req.desiredOutcome);
                  pickupInfo = `🚚 Shipping · ${parsed.scheduledDate}`;
                } catch {
                  pickupInfo = req.desiredOutcome;
                }

                return (
                  <motion.div
                    key={req.id.toString()}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-card rounded-xl p-3 shadow-xs flex items-start justify-between gap-2"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground line-clamp-1">
                        {req.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {pickupInfo}
                      </p>
                    </div>
                    <span
                      className={`flex-shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${cfg.className}`}
                    >
                      {cfg.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* ── Community Impact ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-gradient-to-br from-sage-100 to-sage-50 rounded-2xl p-4 border border-sage-200"
        >
          <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-1.5">
            🌍 Community Impact
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: "🌿", value: "2.4 tons", label: "Waste Saved" },
              { icon: "♻️", value: "1,200+", label: "Items Recycled" },
              { icon: "👥", value: "500+", label: "Eco-Members" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-lg mb-0.5">{s.icon}</div>
                <div className="font-display font-bold text-sm text-foreground">
                  {s.value}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Referral ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl p-4 shadow-xs"
        >
          <h3 className="font-semibold text-sm text-foreground mb-1 flex items-center gap-1.5">
            🎁 Refer Friends
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            Share ReBloom and earn <strong>50 credits</strong> per referral!
          </p>
          <div className="bg-secondary rounded-xl p-3 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-muted-foreground mb-0.5">
                Your code
              </p>
              <p className="font-display font-bold text-base text-primary tracking-wide">
                {referralCode}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(referralCode).catch(() => {});
              }}
              className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-lg font-semibold"
            >
              Copy
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
