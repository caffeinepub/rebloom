import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { BarChart2, CheckCircle, Loader2, Upload, X } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob, ItemCondition, RequestStatus } from "../backend";
import { EmptyState } from "../components/shared/EmptyState";
import { ItemCardSkeleton } from "../components/shared/SkeletonCard";
import {
  useAcceptCustomRequest,
  useAvailableItems,
  useCreateProduct,
  useOpenRequests,
  useProducts,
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

export function AdminPage() {
  const { data: allItems, isLoading: itemsLoading } = useAvailableItems();
  const { data: donations, isLoading: donationsLoading } = useOpenRequests();
  const { data: products } = useProducts();
  const acceptDonation = useAcceptCustomRequest();

  const handleAcceptDonation = async (id: bigint) => {
    try {
      await acceptDonation.mutateAsync(id);
      toast.success("Donation marked as collected! ♻️");
    } catch {
      toast.error("Failed to update donation");
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 sticky top-0 bg-background z-10">
        <h1 className="font-display font-bold text-2xl text-foreground flex items-center gap-2">
          ⚙️ Admin Panel
        </h1>
        <p className="text-muted-foreground text-xs mt-0.5">
          Manage recycling operations
        </p>
      </div>

      <Tabs defaultValue="pending" className="flex-1 flex flex-col min-h-0">
        <TabsList className="mx-4 mb-0 grid grid-cols-4 bg-secondary rounded-xl h-10">
          <TabsTrigger
            value="pending"
            className="rounded-lg text-xs data-[state=active]:bg-card data-[state=active]:shadow-xs"
          >
            Items
          </TabsTrigger>
          <TabsTrigger
            value="upload"
            className="rounded-lg text-xs data-[state=active]:bg-card data-[state=active]:shadow-xs"
          >
            Upload
          </TabsTrigger>
          <TabsTrigger
            value="donations"
            className="rounded-lg text-xs data-[state=active]:bg-card data-[state=active]:shadow-xs"
          >
            Donations
          </TabsTrigger>
          <TabsTrigger
            value="analytics"
            className="rounded-lg text-xs data-[state=active]:bg-card data-[state=active]:shadow-xs"
          >
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* ── Pending Items Tab ── */}
        <TabsContent
          value="pending"
          className="flex-1 overflow-y-auto px-4 pt-3 pb-4 mt-0"
        >
          {itemsLoading ? (
            <div className="space-y-3">
              {["isk1", "isk2", "isk3"].map((k) => (
                <ItemCardSkeleton key={k} />
              ))}
            </div>
          ) : (allItems ?? []).length === 0 ? (
            <EmptyState
              title="No items yet"
              description="Users will list items here for trade."
              icon="📦"
            />
          ) : (
            <div className="space-y-3">
              {(allItems ?? []).map((item, i) => {
                const photoSrc =
                  item.photos[0]?.getDirectURL() ??
                  "/assets/generated/sample-before-1.dim_400x400.jpg";
                return (
                  <motion.div
                    key={item.id.toString()}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-card rounded-2xl shadow-card overflow-hidden"
                  >
                    <div className="flex gap-3 p-3">
                      <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-secondary">
                        <img
                          src={photoSrc}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm text-foreground line-clamp-1">
                          {item.title}
                        </h3>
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
                    <div className="px-3 pb-3">
                      <span className="text-xs bg-sage-100 text-sage-700 px-2 py-0.5 rounded-full font-medium">
                        {item.status}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ── Upload Product Tab ── */}
        <TabsContent
          value="upload"
          className="flex-1 overflow-y-auto px-4 pt-3 pb-4 mt-0"
        >
          <UploadProductForm />
        </TabsContent>

        {/* ── Donations Tab ── */}
        <TabsContent
          value="donations"
          className="flex-1 overflow-y-auto px-4 pt-3 pb-4 mt-0"
        >
          {donationsLoading ? (
            <div className="space-y-3">
              {["d1", "d2", "d3"].map((k) => (
                <div
                  key={k}
                  className="h-28 rounded-2xl bg-secondary animate-pulse"
                />
              ))}
            </div>
          ) : (donations ?? []).length === 0 ? (
            <EmptyState
              title="No donations yet"
              description="Donation requests from users will appear here."
              icon="♻️"
            />
          ) : (
            <div className="space-y-3">
              {(donations ?? []).map((donation, i) => {
                let pickupInfo = "";
                try {
                  const parsed = JSON.parse(donation.desiredOutcome);
                  pickupInfo = `🚚 Shipping · ${parsed.scheduledDate}`;
                } catch {
                  pickupInfo = donation.desiredOutcome;
                }

                const statusConfig = {
                  [RequestStatus.open]: {
                    label: "Pending",
                    className: "bg-yellow-50 text-yellow-700",
                  },
                  [RequestStatus.accepted]: {
                    label: "Accepted",
                    className: "bg-sage-100 text-sage-700",
                  },
                  [RequestStatus.completed]: {
                    label: "Completed",
                    className: "bg-green-100 text-green-700",
                  },
                };
                const cfg =
                  statusConfig[donation.status] ??
                  statusConfig[RequestStatus.open];

                return (
                  <motion.div
                    key={donation.id.toString()}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-card rounded-2xl shadow-card p-4"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-sm text-foreground flex-1 leading-snug">
                        {donation.title}
                      </h3>
                      <span
                        className={`flex-shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${cfg.className}`}
                      >
                        {cfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">
                      {donation.description}
                    </p>
                    <div className="bg-sage-50 rounded-xl p-2.5 mb-3">
                      <p className="text-xs text-sage-700 font-medium">
                        {pickupInfo}
                      </p>
                    </div>
                    {donation.status === RequestStatus.open && (
                      <Button
                        onClick={() => handleAcceptDonation(donation.id)}
                        disabled={acceptDonation.isPending}
                        size="sm"
                        className="w-full rounded-xl bg-primary text-primary-foreground h-9 text-xs font-semibold"
                      >
                        {acceptDonation.isPending ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <>
                            <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                            Mark as Collected ♻️
                          </>
                        )}
                      </Button>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ── Analytics Tab ── */}
        <TabsContent
          value="analytics"
          className="flex-1 overflow-y-auto px-4 pt-3 pb-4 mt-0"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  icon: "📦",
                  value: (allItems ?? []).length,
                  label: "Total Items",
                  bg: "bg-sage-50",
                },
                {
                  icon: "♻️",
                  value: (donations ?? []).length,
                  label: "Donations",
                  bg: "bg-green-50",
                },
                {
                  icon: "🛍️",
                  value: (products ?? []).length,
                  label: "Products Listed",
                  bg: "bg-cream-100",
                },
                {
                  icon: "✅",
                  value: (donations ?? []).filter(
                    (d) =>
                      d.status === RequestStatus.accepted ||
                      d.status === RequestStatus.completed,
                  ).length,
                  label: "Collected",
                  bg: "bg-sage-100",
                },
              ].map((stat) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`${stat.bg} rounded-2xl p-4 text-center`}
                >
                  <div className="text-2xl mb-1">{stat.icon}</div>
                  <div className="font-display font-bold text-2xl text-foreground">
                    {stat.value}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="bg-card rounded-2xl p-4 shadow-xs">
              <div className="flex items-center gap-2 mb-3">
                <BarChart2 className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-sm text-foreground">
                  Environmental Impact
                </h3>
              </div>
              {[
                { label: "Waste Diverted", value: "2.4 tons", pct: 72 },
                { label: "CO₂ Saved", value: "1.8 tons", pct: 58 },
                { label: "Water Saved", value: "4,200 L", pct: 45 },
              ].map((item) => (
                <div key={item.label} className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="font-semibold text-foreground">
                      {item.value}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.pct}%` }}
                      transition={{
                        duration: 0.8,
                        delay: 0.2,
                        ease: "easeOut",
                      }}
                      className="h-full rounded-full bg-primary"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function UploadProductForm() {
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
        sourceItemId: BigInt(0),
        sustainabilityStats: {
          wasteSavedKg: Number.parseFloat(wasteSaved) || 0,
          co2SavedKg: Number.parseFloat(co2Saved) || 0,
          waterSavedLiters: Number.parseFloat(waterSaved) || 0,
        },
      });

      // Reset
      setTitle("");
      setStory("");
      setPrice("");
      setBeforePhotos([]);
      setBeforePreviews([]);
      setAfterPhotos([]);
      setAfterPreviews([]);
      setWasteSaved("");
      setCo2Saved("");
      setWaterSaved("");

      toast.success("Recycled product listed! 🎉");
    } catch {
      toast.error("Failed to list product");
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-sage-50 rounded-xl p-3 flex items-start gap-2">
        <CheckCircle className="w-4 h-4 text-sage-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-sage-700">
          Upload recycled/upcycled products made from donated materials. These
          appear in the Upcycled Shop for users to buy with credits.
        </p>
      </div>

      <div>
        <Label className="text-sm font-semibold mb-1.5 block">
          Product Title *
        </Label>
        <Input
          placeholder="e.g. Upcycled Denim Tote Bag"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-11 rounded-xl bg-secondary border-0"
        />
      </div>

      <div>
        <Label className="text-sm font-semibold mb-1.5 block">
          Recycling Story *
        </Label>
        <Textarea
          placeholder="Tell the story of how these materials were recycled/upcycled..."
          value={story}
          onChange={(e) => setStory(e.target.value)}
          className="rounded-xl bg-secondary border-0 resize-none"
          rows={4}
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

      <div className="bg-sage-50 rounded-xl p-4 space-y-3">
        <h4 className="font-semibold text-sm text-sage-700 flex items-center gap-1.5">
          🌍 Environmental Impact Stats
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
            Uploading...
          </span>
        ) : (
          "Upload Recycled Product ♻️"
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
