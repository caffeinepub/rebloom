import { Button } from "@/components/ui/button";
import { Leaf } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-dvh flex flex-col landing-gradient">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-sage-200/40 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-cream-300/60 blur-2xl" />
        <div className="absolute top-1/3 -left-10 w-32 h-32 rounded-full bg-sage-300/20 blur-2xl" />
      </div>

      <div className="relative flex flex-col flex-1 px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="pt-14 pb-8 flex items-center gap-3"
        >
          <img
            src="/assets/generated/rebloom-logo-transparent.dim_200x200.png"
            alt="ReBloom"
            className="w-10 h-10 object-contain"
          />
          <span className="font-display font-bold text-2xl text-sage-900 tracking-tight">
            ReBloom
          </span>
        </motion.div>

        {/* Hero image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
          className="relative rounded-2xl overflow-hidden shadow-elevated mb-8"
          style={{ aspectRatio: "4/3" }}
        >
          <img
            src="/assets/generated/rebloom-hero.dim_800x400.jpg"
            alt="Sustainable recycling marketplace"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-sage-900/50 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex flex-wrap gap-2">
              {["♻️ Circular", "🌿 Eco-Credits", "🏅 Eco-Rewards"].map((tag) => (
                <span
                  key={tag}
                  className="bg-white/20 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease: "easeOut" }}
          className="mb-6"
        >
          <h1 className="font-display font-bold text-4xl text-sage-900 leading-tight mb-3">
            Recycle. <span className="text-primary italic">Trade.</span>
            <br />
            Sustain.
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed">
            Donate recyclable materials, trade unwanted items for credits, and
            shop upcycled products. Close the loop — together.
          </p>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35, ease: "easeOut" }}
          className="grid grid-cols-3 gap-3 mb-8"
        >
          {[
            { icon: "🌿", number: "2.4 tons", label: "Recycled" },
            { icon: "♻️", number: "1,200+", label: "Items Traded" },
            { icon: "👥", number: "500+", label: "Eco-Members" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-card rounded-xl p-3 text-center shadow-sm"
            >
              <div className="text-lg mb-1">{stat.icon}</div>
              <div className="font-display font-bold text-sm text-foreground">
                {stat.number}
              </div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45, ease: "easeOut" }}
          className="pb-10"
        >
          <Button
            onClick={login}
            disabled={isLoggingIn}
            className="w-full h-14 text-base font-semibold rounded-2xl bg-primary text-primary-foreground shadow-elevated hover:shadow-float transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
          >
            {isLoggingIn ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Connecting...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Leaf className="w-5 h-5" />
                Join the Circular Economy
              </span>
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground mt-3">
            Secure login via Internet Identity · No passwords needed
          </p>
        </motion.div>
      </div>
    </div>
  );
}
