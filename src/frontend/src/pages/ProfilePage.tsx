import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Edit2, Loader2, LogOut, Star } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ReviewTargetType } from "../backend";
import { BadgeDisplay } from "../components/shared/BadgeDisplay";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAvailableItems,
  useCallerProfile,
  useReviews,
  useSaveProfile,
} from "../hooks/useQueries";

export function ProfilePage() {
  const { clear, identity } = useInternetIdentity();
  const { data: profile, isLoading } = useCallerProfile();
  const { data: allItems } = useAvailableItems();
  const { data: reviews } = useReviews();
  const saveProfile = useSaveProfile();
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");

  const principalStr = identity?.getPrincipal().toString();

  const myItems =
    allItems?.filter((i) => i.ownerId.toString() === principalStr) ?? [];
  const myReviews =
    reviews?.filter(
      (r) =>
        r.targetType === ReviewTargetType.creator &&
        r.target.toString() === principalStr,
    ) ?? [];

  const openEdit = () => {
    setEditName(profile?.displayName ?? "");
    setEditBio(profile?.bio ?? "");
    setEditOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!profile) return;
    try {
      await saveProfile.mutateAsync({
        ...profile,
        displayName: editName.trim(),
        bio: editBio.trim(),
      });
      setEditOpen(false);
      toast.success("Profile updated!");
    } catch {
      toast.error("Failed to update profile");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const initials = (profile?.displayName ?? "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-4">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-sage-100 to-cream-200 px-4 pt-12 pb-6">
        <div className="absolute top-4 right-4 flex gap-2">
          <button
            type="button"
            onClick={openEdit}
            className="w-9 h-9 rounded-xl bg-white/70 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors shadow-xs"
            aria-label="Edit profile"
          >
            <Edit2 className="w-4 h-4 text-foreground" />
          </button>
          <button
            type="button"
            onClick={() => {
              clear();
              toast.success("Logged out");
            }}
            className="w-9 h-9 rounded-xl bg-white/70 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors shadow-xs"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4 text-foreground" />
          </button>
        </div>

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="w-20 h-20 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-display font-bold text-2xl shadow-elevated mb-3"
        >
          {initials}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h1 className="font-display font-bold text-2xl text-foreground mb-0.5">
            {profile?.displayName ?? "Anonymous"}
          </h1>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-sage-200 text-sage-800">
              🌿 Eco Member
            </span>
            {Number(profile?.reviewCount ?? 0) > 0 && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                {profile?.rating.toFixed(1)} (
                {Number(profile?.reviewCount ?? 0)})
              </span>
            )}
          </div>
          {profile?.bio && (
            <p className="text-sm text-foreground/70 leading-relaxed max-w-xs">
              {profile.bio}
            </p>
          )}
        </motion.div>
      </div>

      <div className="px-4 pt-5 space-y-6">
        {/* Credits */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-gradient-to-r from-sage-500 to-sage-600 rounded-2xl p-4 text-white shadow-elevated"
        >
          <p className="text-white/70 text-xs font-medium mb-1">
            ReBloom Credits
          </p>
          <div className="flex items-baseline gap-2">
            <span className="font-display font-bold text-4xl">
              {Number(profile?.credits ?? 50)}
            </span>
            <span className="text-white/70 text-sm">credits</span>
          </div>
          <p className="text-white/60 text-xs mt-1">
            Earn by donating items & recycling materials
          </p>
        </motion.div>

        {/* Badges */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-1.5">
            🏅 Eco Badges
          </h2>
          <div className="bg-card rounded-2xl p-4 shadow-xs">
            <BadgeDisplay earnedBadges={profile?.badges ?? []} />
            <p className="text-xs text-muted-foreground mt-3">
              Earn badges by donating and trading items
            </p>
          </div>
        </motion.div>

        {/* My Listed Items */}
        {myItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <h2 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-1.5">
              📦 My Listed Items ({myItems.length})
            </h2>
            <div className="space-y-2">
              {myItems.slice(0, 5).map((item) => {
                const photoSrc = item.photos[0]?.getDirectURL() ?? null;
                return (
                  <div
                    key={item.id.toString()}
                    className="bg-card rounded-xl p-3 shadow-xs flex items-center gap-3"
                  >
                    {photoSrc ? (
                      <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={photoSrc}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-sage-100 flex items-center justify-center flex-shrink-0 text-xl">
                        📦
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground line-clamp-1">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.location} · {item.status}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Reviews */}
        {myReviews.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-1.5">
              ⭐ Reviews ({myReviews.length})
            </h2>
            <div className="space-y-2">
              {myReviews.slice(0, 3).map((review) => (
                <div
                  key={review.id.toString()}
                  className="bg-card rounded-xl p-3 shadow-xs"
                >
                  <div className="flex gap-0.5 mb-1.5">
                    {Array.from(
                      { length: Number(review.rating) },
                      (_, i) => i + 1,
                    ).map((star) => (
                      <Star
                        key={star}
                        className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-foreground/80">{review.comment}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        <Separator className="my-2" />

        <p className="text-center text-xs text-muted-foreground pb-2">
          © {new Date().getFullYear()}. Built with{" "}
          <span className="text-destructive">♥</span> using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>

      {/* Edit Profile Sheet */}
      <Sheet open={editOpen} onOpenChange={setEditOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[70dvh] rounded-t-3xl px-0"
        >
          <SheetHeader className="px-6 pb-4">
            <SheetTitle className="font-display text-xl text-left">
              Edit Profile
            </SheetTitle>
          </SheetHeader>
          <div className="px-6 space-y-4 pb-6">
            <div>
              <Label className="text-sm font-semibold mb-1.5 block">
                Display Name
              </Label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-11 rounded-xl bg-secondary border-0"
              />
            </div>
            <div>
              <Label className="text-sm font-semibold mb-1.5 block">Bio</Label>
              <Textarea
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                className="rounded-xl bg-secondary border-0 resize-none"
                rows={3}
              />
            </div>
            <Button
              onClick={handleSaveEdit}
              disabled={saveProfile.isPending}
              className="w-full h-12 rounded-2xl bg-primary text-primary-foreground font-semibold"
            >
              {saveProfile.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Save Changes
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
