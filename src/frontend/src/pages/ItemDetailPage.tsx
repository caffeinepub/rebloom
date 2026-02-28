import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, MapPin, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ItemCondition } from "../backend";
import { useAvailableItems, useClaimItem } from "../hooks/useQueries";

const CONDITION_LABEL: Record<string, string> = {
  [ItemCondition.new_]: "New",
  [ItemCondition.good]: "Good",
  [ItemCondition.fair]: "Fair",
  [ItemCondition.worn]: "Worn",
};

const CONDITION_COLOR: Record<string, string> = {
  [ItemCondition.new_]: "bg-sage-100 text-sage-700",
  [ItemCondition.good]: "bg-green-100 text-green-700",
  [ItemCondition.fair]: "bg-yellow-50 text-yellow-700",
  [ItemCondition.worn]: "bg-orange-50 text-orange-700",
};

// Default price for trade items
const CLAIM_CREDITS = 20;

interface ItemDetailPageProps {
  itemId: bigint;
  onBack: () => void;
}

export function ItemDetailPage({ itemId, onBack }: ItemDetailPageProps) {
  const { data: items } = useAvailableItems();
  const claimMutation = useClaimItem();
  const [activePhoto, setActivePhoto] = useState(0);

  const item = items?.find((i) => i.id === itemId);

  if (!item) {
    return (
      <div className="flex flex-col h-full">
        <div className="px-4 pt-4 pb-2 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center hover:bg-sage-100 transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="font-semibold text-base">Item</h2>
        </div>
        <div className="flex items-center justify-center flex-1">
          <p className="text-muted-foreground">Item not found</p>
        </div>
      </div>
    );
  }

  const photos = item.photos.map((p) => p.getDirectURL());
  const hasPhotos = photos.length > 0;

  const handleClaim = async () => {
    try {
      await claimMutation.mutateAsync(item.id);
      toast.success("Item claimed! Check your profile 🎉");
      onBack();
    } catch {
      toast.error("Failed to claim item. Check your credits balance.");
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Back header */}
      <div className="px-4 pt-4 pb-2 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center hover:bg-sage-100 transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h2 className="font-semibold text-base truncate flex-1">
          {item.title}
        </h2>
      </div>

      {/* Photo gallery */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="px-4 mb-4"
      >
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-secondary">
          {hasPhotos ? (
            <img
              src={photos[activePhoto]}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">
              📦
            </div>
          )}
          <div
            className={`absolute top-3 left-3 text-xs px-2 py-0.5 rounded-full font-semibold ${CONDITION_COLOR[item.condition] ?? "bg-muted text-muted-foreground"}`}
          >
            {CONDITION_LABEL[item.condition] ?? item.condition}
          </div>
        </div>

        {/* Thumbnails */}
        {photos.length > 1 && (
          <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
            {photos.map((src, i) => (
              <button
                type="button"
                key={src}
                onClick={() => setActivePhoto(i)}
                className={`flex-shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                  activePhoto === i ? "border-primary" : "border-transparent"
                }`}
              >
                <img
                  src={src}
                  alt={`Thumbnail ${i + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </motion.div>

      <div className="px-4 pb-28 space-y-4">
        {/* Title & price */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h1 className="font-display font-bold text-2xl text-foreground mb-1">
            {item.title}
          </h1>
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-2xl text-primary">
              {CLAIM_CREDITS} credits to claim
            </span>
          </div>
        </motion.div>

        {/* Description */}
        {item.description && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-secondary rounded-2xl p-4"
          >
            <h3 className="font-semibold text-sm text-foreground mb-2">
              Description
            </h3>
            <p className="text-sm text-foreground/80 leading-relaxed">
              {item.description}
            </p>
          </motion.div>
        )}

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl p-4 shadow-xs space-y-3"
        >
          <h3 className="font-semibold text-sm text-foreground">Details</h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground w-20">
              Condition
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${CONDITION_COLOR[item.condition] ?? "bg-muted text-muted-foreground"}`}
            >
              {CONDITION_LABEL[item.condition] ?? item.condition}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground w-20">Location</span>
            <span className="text-sm text-foreground flex items-center gap-1">
              <MapPin className="w-3 h-3 text-muted-foreground" />
              {item.location}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground w-20">Owner</span>
            <span className="text-sm text-foreground font-mono text-xs">
              {item.ownerId.toString().slice(0, 12)}...
            </span>
          </div>
        </motion.div>

        {/* Info box */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-sage-50 border border-sage-200 rounded-xl p-3"
        >
          <p className="text-xs text-sage-700 font-medium">
            🌱 Claiming this item uses <strong>{CLAIM_CREDITS} credits</strong>{" "}
            from your balance. The owner earns credits when you claim.
          </p>
        </motion.div>
      </div>

      {/* CTA — fixed bottom */}
      <div className="fixed bottom-[72px] left-1/2 -translate-x-1/2 w-full max-w-[430px] px-4 pb-3 bg-gradient-to-t from-background via-background/95 to-transparent pt-4 z-20">
        <Button
          onClick={handleClaim}
          disabled={claimMutation.isPending}
          className="w-full h-14 text-base font-semibold rounded-2xl bg-primary text-primary-foreground shadow-elevated hover:shadow-float transition-all disabled:opacity-60"
        >
          {claimMutation.isPending ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Claiming...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              Claim for {CLAIM_CREDITS} Credits
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}
