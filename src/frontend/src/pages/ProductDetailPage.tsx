import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Principal } from "@icp-sdk/core/principal";
import { ArrowLeft, Loader2, ShoppingBag, Star } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ReviewTargetType } from "../backend";
import { BeforeAfterSlider } from "../components/shared/BeforeAfterSlider";
import { SustainabilityStatsDisplay } from "../components/shared/SustainabilityStats";
import {
  useAddReview,
  useProducts,
  usePurchaseProduct,
  useReviews,
} from "../hooks/useQueries";
import { SAMPLE_PRODUCTS } from "./MarketplacePage";

interface ProductDetailPageProps {
  productId: bigint;
  isSample?: boolean;
  onBack: () => void;
}

export function ProductDetailPage({
  productId,
  isSample,
  onBack,
}: ProductDetailPageProps) {
  const { data: products } = useProducts();
  const { data: reviews } = useReviews();
  const purchaseMutation = usePurchaseProduct();
  const addReviewMutation = useAddReview();

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const realProduct = products?.find((p) => p.id === productId);
  const sampleProduct = isSample
    ? SAMPLE_PRODUCTS.find((p) => p.id === productId)
    : null;

  if (!realProduct && !sampleProduct) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Product not found</p>
      </div>
    );
  }

  const title = realProduct?.title ?? sampleProduct?.title ?? "";
  const price = realProduct
    ? Number(realProduct.price)
    : Number(sampleProduct?.price ?? 0);
  const story =
    realProduct?.story ??
    "This product was handcrafted from donated recyclable materials, diverting waste from landfill and giving raw materials a beautiful new purpose. Every piece carries a story of sustainability and circular design.";
  const afterSrc =
    realProduct?.afterPhotos[0]?.getDirectURL() ??
    (sampleProduct as (typeof SAMPLE_PRODUCTS)[0] | null)?.afterPhoto ??
    "/assets/generated/sample-product-1.dim_400x400.jpg";
  const beforeSrc =
    realProduct?.beforePhotos[0]?.getDirectURL() ??
    (sampleProduct as (typeof SAMPLE_PRODUCTS)[0] | null)?.beforePhoto ??
    "/assets/generated/sample-before-1.dim_400x400.jpg";
  const sustainabilityStats = realProduct?.sustainabilityStats ??
    (sampleProduct as (typeof SAMPLE_PRODUCTS)[0] | null)?.stats ?? {
      wasteSavedKg: 0.8,
      co2SavedKg: 1.2,
      waterSavedLiters: 200,
    };
  const creatorId = realProduct?.creatorId;

  const productReviews =
    reviews?.filter(
      (r) =>
        r.targetType === ReviewTargetType.product &&
        r.target.toString() === creatorId?.toString(),
    ) ?? [];

  const handlePurchase = async () => {
    if (isSample) {
      toast.info(
        "This is a sample product. Real products are uploaded by our admin!",
      );
      return;
    }
    try {
      await purchaseMutation.mutateAsync(productId);
      toast.success("Claimed successfully! ♻️🎉");
    } catch {
      toast.error("Failed to claim product. Check your credits balance.");
    }
  };

  const handleReview = async () => {
    if (!creatorId || !reviewComment.trim()) {
      toast.error("Please write a comment");
      return;
    }
    try {
      await addReviewMutation.mutateAsync({
        target: creatorId as Principal,
        targetType: ReviewTargetType.product,
        rating: BigInt(reviewRating),
        comment: reviewComment.trim(),
      });
      setReviewComment("");
      setReviewRating(5);
      toast.success("Review added!");
    } catch {
      toast.error("Failed to add review");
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
        <h2 className="font-semibold text-base truncate flex-1">{title}</h2>
        <span className="flex-shrink-0 text-xs bg-sage-100 text-sage-700 px-2 py-0.5 rounded-full font-medium">
          ♻️ Recycled
        </span>
      </div>

      {/* Before/After slider */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="px-4 mb-4"
      >
        <BeforeAfterSlider
          beforeSrc={beforeSrc}
          afterSrc={afterSrc}
          className="aspect-square w-full"
        />
      </motion.div>

      <div className="px-4 pb-24 space-y-5">
        {/* Title & price */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h1 className="font-display font-bold text-2xl text-foreground mb-1">
            {title}
          </h1>
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-2xl text-primary">
              {price} credits
            </span>
            {realProduct?.status === "sold" && (
              <span className="bg-destructive/10 text-destructive text-xs px-2 py-1 rounded-full font-medium">
                Sold
              </span>
            )}
          </div>
        </motion.div>

        {/* Materials used */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.13 }}
          className="flex flex-wrap gap-2"
        >
          {["♻️ Donated Materials", "🌱 Zero Landfill", "✋ Handcrafted"].map(
            (tag) => (
              <span
                key={tag}
                className="bg-sage-50 border border-sage-200 text-sage-700 text-xs px-3 py-1 rounded-full font-medium"
              >
                {tag}
              </span>
            ),
          )}
        </motion.div>

        {/* Recycling Story */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-sage-50 rounded-2xl p-4"
        >
          <h3 className="font-semibold text-sm text-sage-700 mb-2 flex items-center gap-1.5">
            <span>♻️</span> Recycling Story
          </h3>
          <p className="text-sm text-foreground/80 leading-relaxed">{story}</p>
        </motion.div>

        {/* Sustainability stats */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-1.5">
            <span>🌍</span> Environmental Impact
          </h3>
          <SustainabilityStatsDisplay stats={sustainabilityStats} />
        </motion.div>

        {/* Admin chip */}
        {creatorId && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="flex items-center gap-3 bg-card rounded-2xl p-3 shadow-sm"
          >
            <div className="w-10 h-10 rounded-full bg-sage-100 flex items-center justify-center text-sage-700 font-bold text-sm">
              ♻️
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Upcycled by</p>
              <p className="text-sm font-semibold text-foreground">
                ReBloom Recyclers
              </p>
            </div>
          </motion.div>
        )}

        {/* Reviews */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-1.5">
            <span>⭐</span> Reviews ({productReviews.length})
          </h3>

          {productReviews.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No reviews yet. Be the first!
            </p>
          ) : (
            <div className="space-y-3">
              {productReviews.map((review) => (
                <ReviewCard key={review.id.toString()} review={review} />
              ))}
            </div>
          )}

          {!isSample && (
            <div className="mt-4 bg-secondary rounded-2xl p-4 space-y-3">
              <h4 className="font-semibold text-sm">Write a Review</h4>
              <StarRating value={reviewRating} onChange={setReviewRating} />
              <Textarea
                placeholder="Share your experience..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="rounded-xl border-border bg-card resize-none text-sm"
                rows={3}
              />
              <Button
                onClick={handleReview}
                disabled={addReviewMutation.isPending || !reviewComment.trim()}
                variant="outline"
                className="w-full rounded-xl border-primary text-primary hover:bg-sage-50"
              >
                {addReviewMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Submit Review
              </Button>
            </div>
          )}
        </motion.div>
      </div>

      {/* Purchase CTA - fixed bottom */}
      <div className="fixed bottom-[72px] left-1/2 -translate-x-1/2 w-full max-w-[430px] px-4 pb-3 bg-gradient-to-t from-background via-background/95 to-transparent pt-4 z-20">
        <Button
          onClick={handlePurchase}
          disabled={
            purchaseMutation.isPending || realProduct?.status === "sold"
          }
          className="w-full h-14 text-base font-semibold rounded-2xl bg-primary text-primary-foreground shadow-elevated hover:shadow-float transition-all disabled:opacity-60"
        >
          {purchaseMutation.isPending ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Claiming...
            </span>
          ) : realProduct?.status === "sold" ? (
            "Sold Out"
          ) : (
            <span className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              Claim with {price} Credits
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}

function StarRating({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          type="button"
          key={star}
          onClick={() => onChange(star)}
          className="p-1"
          aria-label={`Rate ${star} stars`}
        >
          <Star
            className={`w-5 h-5 transition-colors ${
              star <= value
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

function ReviewCard({
  review,
}: { review: { rating: bigint; reviewer: Principal; comment: string } }) {
  return (
    <div className="bg-card rounded-xl p-3 shadow-xs">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded-full bg-sage-100 flex items-center justify-center text-sage-700 text-xs font-bold">
          {review.reviewer.toString().slice(0, 2).toUpperCase()}
        </div>
        <div className="flex gap-0.5">
          {Array.from({ length: Number(review.rating) }, (_, i) => i + 1).map(
            (star) => (
              <Star
                key={star}
                className="w-3 h-3 fill-yellow-400 text-yellow-400"
              />
            ),
          )}
        </div>
      </div>
      <p className="text-sm text-foreground/80 leading-relaxed">
        {review.comment}
      </p>
    </div>
  );
}
