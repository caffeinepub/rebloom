import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRole } from "../backend";
import { useCreateUser } from "../hooks/useQueries";

interface OnboardingPageProps {
  onComplete: () => void;
}

export function OnboardingPage({ onComplete }: OnboardingPageProps) {
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const createUser = useCreateUser();

  const handleSubmit = async () => {
    if (!displayName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    try {
      await createUser.mutateAsync({
        displayName: displayName.trim(),
        bio: bio.trim(),
        role: UserRole.owner,
      });
      toast.success("Welcome to ReBloom! ♻️");
      onComplete();
    } catch {
      toast.error("Failed to create profile. Please try again.");
    }
  };

  return (
    <div className="min-h-dvh flex flex-col px-6 py-10 landing-gradient">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-sage-200/30 blur-3xl" />
        <div className="absolute bottom-20 left-0 w-36 h-36 rounded-full bg-cream-300/40 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative flex-1"
      >
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <img
            src="/assets/generated/rebloom-logo-transparent.dim_200x200.png"
            alt="ReBloom"
            className="w-8 h-8 object-contain"
          />
          <span className="font-display font-bold text-xl text-sage-900">
            ReBloom
          </span>
        </div>

        <h1 className="font-display font-bold text-3xl text-foreground mb-2">
          Welcome! ♻️
        </h1>
        <p className="text-muted-foreground text-sm mb-2 leading-relaxed">
          Join the circular economy. Donate recyclables, trade items, and shop
          sustainably.
        </p>

        {/* What you can do */}
        <div className="flex flex-col gap-2 mb-8">
          {[
            { icon: "♻️", text: "Donate materials for recycling" },
            { icon: "🔄", text: "Trade items & earn credits" },
            { icon: "🛍️", text: "Shop upcycled products" },
          ].map((item) => (
            <div
              key={item.text}
              className="flex items-center gap-2 text-sm text-foreground/70"
            >
              <span>{item.icon}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="space-y-5">
          <div>
            <Label
              htmlFor="displayName"
              className="text-sm font-semibold text-foreground mb-1.5 block"
            >
              Your Name
            </Label>
            <Input
              id="displayName"
              placeholder="e.g. Priya Sharma"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="h-12 rounded-xl border-border bg-card text-base"
            />
          </div>

          <div>
            <Label
              htmlFor="bio"
              className="text-sm font-semibold text-foreground mb-1.5 block"
            >
              Bio{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>
            <Textarea
              id="bio"
              placeholder="Tell us about your sustainability goals..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="rounded-xl border-border bg-card text-base resize-none"
              rows={3}
            />
          </div>
        </div>

        <motion.div
          className="mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Button
            onClick={handleSubmit}
            disabled={createUser.isPending || !displayName.trim()}
            className="w-full h-14 text-base font-semibold rounded-2xl bg-primary text-primary-foreground shadow-elevated hover:shadow-float transition-all duration-200 disabled:opacity-50"
          >
            {createUser.isPending ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating profile...
              </span>
            ) : (
              "Start My Eco Journey ♻️"
            )}
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
