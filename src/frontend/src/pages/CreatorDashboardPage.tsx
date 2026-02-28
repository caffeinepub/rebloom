import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, Loader2, Upload, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob, ItemCondition, ItemStatus } from "../backend";
import type { Item } from "../backend";
import { EmptyState } from "../components/shared/EmptyState";
import { ItemCardSkeleton } from "../components/shared/SkeletonCard";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAvailableItems,
  useClaimItem,
  useCreateProduct,
} from "../hooks/useQueries";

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

export function CreatorDashboardPage() {
  const { identity } = useInternetIdentity();
  const { data: allItems, isLoading } = useAvailableItems();
  const claimItem = useClaimItem();

  const [listingItem, setListingItem] = useState<Item | null>(null);

  const availableItems =
    allItems?.filter((i) => i.status === ItemStatus.available) ?? [];
  const myClaimedItems =
    allItems?.filter(
      (i) =>
        i.claimedBy?.toString() === identity?.getPrincipal().toString() &&
        i.status === ItemStatus.claimed,
    ) ?? [];

  const handleClaim = async (itemId: bigint) => {
    try {
      await claimItem.mutateAsync(itemId);
      toast.success("Item claimed! Ready to transform 🎨");
    } catch {
      toast.error("Failed to claim item");
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 sticky top-0 bg-background z-10">
        <h1 className="font-display font-bold text-2xl text-foreground">
          Creator Hub
        </h1>
        <p className="text-muted-foreground text-xs mt-0.5">
          Find items to transform
        </p>
      </div>

      <Tabs defaultValue="available" className="flex-1 flex flex-col min-h-0">
        <TabsList className="mx-4 mb-0 grid grid-cols-2 bg-secondary rounded-xl h-10">
          <TabsTrigger
            value="available"
            className="rounded-lg text-sm data-[state=active]:bg-card data-[state=active]:shadow-xs"
          >
            Available ({availableItems.length})
          </TabsTrigger>
          <TabsTrigger
            value="claimed"
            className="rounded-lg text-sm data-[state=active]:bg-card data-[state=active]:shadow-xs"
          >
            My Claimed ({myClaimedItems.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="available"
          className="flex-1 overflow-y-auto px-4 pt-3 pb-4 mt-0"
        >
          {isLoading ? (
            <div className="space-y-3">
              {["isk1", "isk2", "isk3"].map((k) => (
                <ItemCardSkeleton key={k} />
              ))}
            </div>
          ) : availableItems.length === 0 ? (
            <EmptyState
              title="No items available"
              description="Owners haven't donated anything yet. Check back soon!"
              icon="📦"
            />
          ) : (
            <div className="space-y-3">
              {availableItems.map((item, i) => (
                <motion.div
                  key={item.id.toString()}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <ItemCard
                    item={item}
                    action={
                      <Button
                        onClick={() => handleClaim(item.id)}
                        disabled={claimItem.isPending}
                        size="sm"
                        className="rounded-xl bg-primary text-primary-foreground text-xs h-8"
                      >
                        {claimItem.isPending ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          "Claim"
                        )}
                      </Button>
                    }
                  />
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent
          value="claimed"
          className="flex-1 overflow-y-auto px-4 pt-3 pb-4 mt-0"
        >
          {myClaimedItems.length === 0 ? (
            <EmptyState
              title="No claimed items"
              description="Claim available items to start transforming them into products."
              icon="✂️"
            />
          ) : (
            <div className="space-y-3">
              {myClaimedItems.map((item, i) => (
                <motion.div
                  key={item.id.toString()}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <ItemCard
                    item={item}
                    action={
                      <Button
                        onClick={() => setListingItem(item)}
                        size="sm"
                        className="rounded-xl bg-sage-500 text-white text-xs h-8"
                      >
                        List Product
                      </Button>
                    }
                  />
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* List as Product Sheet */}
      <Sheet
        open={!!listingItem}
        onOpenChange={(open) => !open && setListingItem(null)}
      >
        <SheetContent
          side="bottom"
          className="max-h-[92dvh] rounded-t-3xl px-0"
        >
          <SheetHeader className="px-6 pb-4">
            <SheetTitle className="font-display text-xl text-left">
              List as Product
            </SheetTitle>
          </SheetHeader>
          {listingItem && (
            <ListProductForm
              item={listingItem}
              onClose={() => setListingItem(null)}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function ItemCard({ item, action }: { item: Item; action: React.ReactNode }) {
  const photoSrc =
    item.photos[0]?.getDirectURL() ??
    "/assets/generated/sample-before-1.dim_400x400.jpg";

  return (
    <div className="bg-card rounded-2xl shadow-card overflow-hidden">
      <div className="flex gap-3 p-3">
        <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-secondary">
          <img
            src={photoSrc}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-sm text-foreground line-clamp-1">
              {item.title}
            </h3>
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
            {item.description}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${CONDITION_COLOR[item.condition] ?? "bg-muted text-muted-foreground"}`}
            >
              {CONDITION_LABEL[item.condition] ?? item.condition}
            </span>
            <span className="text-xs text-muted-foreground">
              📍 {item.location}
            </span>
          </div>
        </div>
      </div>
      <div className="px-3 pb-3 flex justify-end">{action}</div>
    </div>
  );
}

function ListProductForm({
  item,
  onClose,
}: { item: Item; onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [price, setPrice] = useState("");
  const [beforePhotos, setBeforePhotos] = useState<File[]>([]);
  const [beforePreviews, setBeforePreviews] = useState<string[]>([]);
  const [afterPhotos, setAfterPhotos] = useState<File[]>([]);
  const [afterPreviews, setAfterPreviews] = useState<string[]>([]);
  const [wasteSaved, setWasteSaved] = useState("");
  const [co2Saved, setCo2Saved] = useState("");
  const [waterSaved, setWaterSaved] = useState("");
  const beforeRef = useRef<HTMLInputElement>(null);
  const afterRef = useRef<HTMLInputElement>(null);
  const createProduct = useCreateProduct();

  const handlePhotos = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "before" | "after",
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (type === "before") {
      setBeforePhotos((prev) => [...prev, ...files].slice(0, 3));
      setBeforePreviews((prev) =>
        [...prev, ...files.map((f) => URL.createObjectURL(f))].slice(0, 3),
      );
    } else {
      setAfterPhotos((prev) => [...prev, ...files].slice(0, 3));
      setAfterPreviews((prev) =>
        [...prev, ...files.map((f) => URL.createObjectURL(f))].slice(0, 3),
      );
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !story.trim() || !price) {
      toast.error("Please fill in all required fields");
      return;
    }
    try {
      const [uploadedBefore, uploadedAfter] = await Promise.all([
        Promise.all(
          beforePhotos.map(async (f) =>
            ExternalBlob.fromBytes(new Uint8Array(await f.arrayBuffer())),
          ),
        ),
        Promise.all(
          afterPhotos.map(async (f) =>
            ExternalBlob.fromBytes(new Uint8Array(await f.arrayBuffer())),
          ),
        ),
      ]);

      await createProduct.mutateAsync({
        title: title.trim(),
        story: story.trim(),
        price: BigInt(Math.round(Number.parseFloat(price))),
        beforePhotos: uploadedBefore,
        afterPhotos: uploadedAfter,
        sourceItemId: item.id,
        sustainabilityStats: {
          wasteSavedKg: Number.parseFloat(wasteSaved) || 0,
          co2SavedKg: Number.parseFloat(co2Saved) || 0,
          waterSavedLiters: Number.parseFloat(waterSaved) || 0,
        },
      });

      toast.success("Product listed! 🎉");
      onClose();
    } catch {
      toast.error("Failed to list product");
    }
  };

  return (
    <div className="overflow-y-auto max-h-[calc(92dvh-80px)] px-6 space-y-4 pb-6">
      {/* Source item info */}
      <div className="bg-sage-50 rounded-xl p-3 flex items-center gap-2">
        <CheckCircle className="w-4 h-4 text-sage-600 flex-shrink-0" />
        <p className="text-xs text-sage-700">
          Transforming: <strong>{item.title}</strong>
        </p>
      </div>

      <div>
        <Label className="text-sm font-semibold mb-1.5 block">
          Product Title *
        </Label>
        <Input
          placeholder="e.g. Upcycled Denim Jacket Tote"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-11 rounded-xl bg-secondary border-0"
        />
      </div>

      <div>
        <Label className="text-sm font-semibold mb-1.5 block">
          Transformation Story *
        </Label>
        <Textarea
          placeholder="Tell buyers how you transformed this item..."
          value={story}
          onChange={(e) => setStory(e.target.value)}
          className="rounded-xl bg-secondary border-0 resize-none"
          rows={3}
        />
      </div>

      <div>
        <Label className="text-sm font-semibold mb-1.5 block">
          Price (credits) *
        </Label>
        <Input
          type="number"
          placeholder="e.g. 50"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="h-11 rounded-xl bg-secondary border-0"
          min={1}
        />
      </div>

      {/* Photo uploads */}
      <PhotoUploadRow
        label="Before Photos"
        previews={beforePreviews}
        inputRef={beforeRef}
        onAdd={(e) => handlePhotos(e, "before")}
        onRemove={(i) => {
          URL.revokeObjectURL(beforePreviews[i]);
          setBeforePhotos((p) => p.filter((_, j) => j !== i));
          setBeforePreviews((p) => p.filter((_, j) => j !== i));
        }}
      />
      <PhotoUploadRow
        label="After Photos"
        previews={afterPreviews}
        inputRef={afterRef}
        onAdd={(e) => handlePhotos(e, "after")}
        onRemove={(i) => {
          URL.revokeObjectURL(afterPreviews[i]);
          setAfterPhotos((p) => p.filter((_, j) => j !== i));
          setAfterPreviews((p) => p.filter((_, j) => j !== i));
        }}
      />

      {/* Sustainability stats */}
      <div className="bg-sage-50 rounded-xl p-4 space-y-3">
        <h4 className="font-semibold text-sm text-sage-700 flex items-center gap-1.5">
          🌍 Sustainability Stats
        </h4>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">
              Waste (kg)
            </Label>
            <Input
              type="number"
              placeholder="0.0"
              value={wasteSaved}
              onChange={(e) => setWasteSaved(e.target.value)}
              className="h-9 rounded-lg bg-card border-0 text-sm"
              min={0}
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">
              CO₂ (kg)
            </Label>
            <Input
              type="number"
              placeholder="0.0"
              value={co2Saved}
              onChange={(e) => setCo2Saved(e.target.value)}
              className="h-9 rounded-lg bg-card border-0 text-sm"
              min={0}
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">
              Water (L)
            </Label>
            <Input
              type="number"
              placeholder="0"
              value={waterSaved}
              onChange={(e) => setWaterSaved(e.target.value)}
              className="h-9 rounded-lg bg-card border-0 text-sm"
              min={0}
            />
          </div>
        </div>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={createProduct.isPending}
        className="w-full h-12 rounded-2xl bg-primary text-primary-foreground font-semibold"
      >
        {createProduct.isPending ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Listing...
          </span>
        ) : (
          "List Product 🎨"
        )}
      </Button>
    </div>
  );
}

function PhotoUploadRow({
  label,
  previews,
  inputRef,
  onAdd,
  onRemove,
}: {
  label: string;
  previews: string[];
  inputRef: React.RefObject<HTMLInputElement | null>;
  onAdd: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (i: number) => void;
}) {
  return (
    <div>
      <Label className="text-sm font-semibold mb-2 block">{label}</Label>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {previews.map((src, i) => (
          <div
            key={src}
            className="relative flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden"
          >
            <img src={src} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onRemove(i)}
              className="absolute top-0.5 right-0.5 w-4 h-4 bg-black/60 rounded-full flex items-center justify-center"
            >
              <X className="w-2.5 h-2.5 text-white" />
            </button>
          </div>
        ))}
        {previews.length < 3 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex-shrink-0 w-16 h-16 rounded-xl border-2 border-dashed border-border bg-secondary flex flex-col items-center justify-center gap-1 hover:border-primary hover:bg-sage-50 transition-colors"
          >
            <Upload className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Add</span>
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={onAdd}
          className="hidden"
        />
      </div>
    </div>
  );
}
