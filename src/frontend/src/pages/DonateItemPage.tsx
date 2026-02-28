import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Loader2,
  MapPin,
  Package,
  Recycle,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { DonationType, ExternalBlob, ItemCondition } from "../backend";
import { useCreateCustomRequest, useUploadItem } from "../hooks/useQueries";

const MATERIALS = [
  { id: "clothes", label: "Clothes", emoji: "👕" },
  { id: "plastic", label: "Plastic Bottles", emoji: "🍶" },
  { id: "fabric", label: "Fabric Scraps", emoji: "🧵" },
  { id: "paper", label: "Paper", emoji: "📄" },
  { id: "metal", label: "Metal", emoji: "🔩" },
  { id: "glass", label: "Glass", emoji: "🫙" },
  { id: "household", label: "Household Waste", emoji: "🏠" },
  { id: "other", label: "Other", emoji: "📦" },
];

const CONDITIONS: {
  value: ItemCondition;
  label: string;
  emoji: string;
  desc: string;
}[] = [
  { value: ItemCondition.new_, label: "New", emoji: "✨", desc: "Unused" },
  {
    value: ItemCondition.good,
    label: "Good",
    emoji: "👍",
    desc: "Gently used",
  },
  { value: ItemCondition.fair, label: "Fair", emoji: "👌", desc: "Some wear" },
  { value: ItemCondition.worn, label: "Worn", emoji: "🔄", desc: "Heavy use" },
];

export function DonateItemPage() {
  const [tradeOpen, setTradeOpen] = useState(false);

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 sticky top-0 bg-background z-10">
        <h1 className="font-display font-bold text-2xl text-foreground flex items-center gap-2">
          <Recycle className="w-6 h-6 text-primary" />
          Donate
        </h1>
        <p className="text-muted-foreground text-xs mt-0.5">
          Donate recyclables or list items for trade
        </p>
      </div>

      <div className="px-4 pb-24 space-y-6">
        {/* ── Section 1: Donate to Recycle ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-sage-50 border border-sage-200 rounded-2xl overflow-hidden"
        >
          <div className="px-4 pt-4 pb-2">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">♻️</span>
              <h2 className="font-display font-bold text-lg text-foreground">
                Donate to Recycle
              </h2>
            </div>
            <p className="text-xs text-sage-700 mb-1">
              Drop off or schedule pickup of recyclable materials
            </p>
            <div className="flex gap-2 flex-wrap">
              <span className="bg-sage-200 text-sage-800 text-[11px] px-2 py-0.5 rounded-full font-medium">
                +30 credits
              </span>
              <span className="bg-green-100 text-green-700 text-[11px] px-2 py-0.5 rounded-full font-medium">
                +20 eco-points
              </span>
            </div>
          </div>
          <div className="px-4 pb-4">
            <DonateToRecycleForm />
          </div>
        </motion.div>

        {/* ── Section 2: List Item for Trade ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-card border border-border rounded-2xl overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setTradeOpen((o) => !o)}
            className="w-full flex items-center justify-between px-4 py-4"
          >
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              <div className="text-left">
                <h2 className="font-display font-bold text-base text-foreground">
                  List Item for Trade
                </h2>
                <p className="text-xs text-muted-foreground">
                  Earn credits when someone claims it
                </p>
              </div>
            </div>
            {tradeOpen ? (
              <ChevronUp className="w-5 h-5 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-5 h-5 text-muted-foreground" />
            )}
          </button>

          <AnimatePresence>
            {tradeOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 border-t border-border pt-3">
                  <div className="bg-sage-50 rounded-xl p-2.5 mb-4">
                    <p className="text-xs text-sage-700 font-medium">
                      🌱 When someone claims your item, you earn credits to shop
                      the marketplace.
                    </p>
                  </div>
                  <ListItemForm />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

function DonateToRecycleForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [estimatedWeight, setEstimatedWeight] = useState("");

  const [pickupAddress, setPickupAddress] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createRequest = useCreateCustomRequest();

  const toggleMaterial = (id: string) => {
    setSelectedMaterials((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id],
    );
  };

  const handlePhotoAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (photos.length + files.length > 3) {
      toast.error("Maximum 3 photos");
      return;
    }
    setPhotos((prev) => [...prev, ...files]);
    setPhotoPreviews((prev) => [
      ...prev,
      ...files.map((f) => URL.createObjectURL(f)),
    ]);
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    URL.revokeObjectURL(photoPreviews[index]);
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error("Please add a title");
      return;
    }
    if (selectedMaterials.length === 0) {
      toast.error("Select at least one material type");
      return;
    }
    if (!scheduledDate) {
      toast.error("Please select a date");
      return;
    }
    if (!pickupAddress.trim()) {
      toast.error("Please add a shipping address");
      return;
    }

    const materialsText = selectedMaterials
      .map((id) => MATERIALS.find((m) => m.id === id)?.label ?? id)
      .join(", ");

    const desiredOutcome = JSON.stringify({
      pickupType: "pickup",
      scheduledDate,
      scheduledAddress: pickupAddress.trim(),
      estimatedWeight: estimatedWeight || "0",
    });

    try {
      const uploadedPhotos = await Promise.all(
        photos.map(async (file) => {
          const bytes = new Uint8Array(await file.arrayBuffer());
          return ExternalBlob.fromBytes(bytes);
        }),
      );

      await createRequest.mutateAsync({
        title: title.trim(),
        description: description.trim() || `Donating: ${materialsText}`,
        desiredOutcome,
        photos: uploadedPhotos,
      });

      // Reset
      setTitle("");
      setDescription("");
      setSelectedMaterials([]);
      setEstimatedWeight("");
      setPickupAddress("");
      setScheduledDate("");
      setPhotos([]);
      photoPreviews.forEach(URL.revokeObjectURL);
      setPhotoPreviews([]);

      toast.success("Donation scheduled! +30 credits & +20 eco-points 🌿");
    } catch {
      toast.error("Failed to schedule donation. Please try again.");
    }
  };

  return (
    <div className="space-y-4 mt-2">
      {/* Title */}
      <div>
        <Label
          htmlFor="donate-title"
          className="text-sm font-semibold mb-1.5 block"
        >
          Title *
        </Label>
        <Input
          id="donate-title"
          placeholder="e.g. Clothes & plastic bottles batch"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-11 rounded-xl bg-card border-border text-sm"
        />
      </div>

      {/* Material chips */}
      <div>
        <Label className="text-sm font-semibold mb-2 block">
          Material Types *
        </Label>
        <div className="flex flex-wrap gap-2">
          {MATERIALS.map((mat) => (
            <button
              type="button"
              key={mat.id}
              onClick={() => toggleMaterial(mat.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 border ${
                selectedMaterials.includes(mat.id)
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-card border-border text-muted-foreground hover:border-primary/50"
              }`}
            >
              <span>{mat.emoji}</span>
              {mat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Estimated weight */}
      <div>
        <Label htmlFor="weight" className="text-sm font-semibold mb-1.5 block">
          Estimated Weight (kg)
          <span className="font-normal text-muted-foreground ml-1">
            (optional)
          </span>
        </Label>
        <Input
          id="weight"
          type="number"
          placeholder="e.g. 2.5"
          value={estimatedWeight}
          onChange={(e) => setEstimatedWeight(e.target.value)}
          className="h-11 rounded-xl bg-card border-border text-sm"
          min={0}
          step={0.1}
        />
      </div>

      {/* Description */}
      <div>
        <Label
          htmlFor="donate-desc"
          className="text-sm font-semibold mb-1.5 block"
        >
          Notes
          <span className="font-normal text-muted-foreground ml-1">
            (optional)
          </span>
        </Label>
        <Textarea
          id="donate-desc"
          placeholder="Any additional details about your donation..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="rounded-xl bg-card border-border text-sm resize-none"
          rows={2}
        />
      </div>

      {/* Shipping address */}
      <div>
        <Label htmlFor="address" className="text-sm font-semibold mb-1.5 block">
          Shipping Address *
        </Label>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="address"
            placeholder="e.g. 123 Green St, Mumbai"
            value={pickupAddress}
            onChange={(e) => setPickupAddress(e.target.value)}
            className="pl-9 h-11 rounded-xl bg-card border-border text-sm"
          />
        </div>
      </div>

      {/* Date */}
      <div>
        <Label
          htmlFor="date"
          className="text-sm font-semibold mb-1.5 block flex items-center gap-1.5"
        >
          <Calendar className="w-4 h-4" />
          Scheduled Date *
        </Label>
        <Input
          id="date"
          type="date"
          value={scheduledDate}
          onChange={(e) => setScheduledDate(e.target.value)}
          className="h-11 rounded-xl bg-card border-border text-sm"
          min={new Date().toISOString().split("T")[0]}
        />
      </div>

      {/* Photos */}
      <div>
        <Label className="text-sm font-semibold mb-2 block">
          Photos{" "}
          <span className="font-normal text-muted-foreground">(up to 3)</span>
        </Label>
        <div className="flex gap-2">
          {photoPreviews.map((src, i) => (
            <div
              key={src}
              className="relative flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden"
            >
              <img src={src} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(i)}
                className="absolute top-0.5 right-0.5 w-4 h-4 bg-black/60 rounded-full flex items-center justify-center"
              >
                <X className="w-2.5 h-2.5 text-white" />
              </button>
            </div>
          ))}
          {photos.length < 3 && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-shrink-0 w-16 h-16 rounded-xl border-2 border-dashed border-border bg-card flex flex-col items-center justify-center gap-1 hover:border-primary hover:bg-sage-50 transition-colors"
            >
              <Upload className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Add</span>
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoAdd}
            className="hidden"
          />
        </div>
      </div>

      {/* Reward callout */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center gap-2">
        <span className="text-lg">🎁</span>
        <p className="text-xs text-green-700 font-medium">
          You'll earn <strong>+30 credits</strong> &{" "}
          <strong>+20 eco-points</strong> when your donation is confirmed!
        </p>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={
          createRequest.isPending ||
          !title.trim() ||
          selectedMaterials.length === 0 ||
          !scheduledDate ||
          !pickupAddress.trim()
        }
        className="w-full h-12 text-sm font-semibold rounded-2xl bg-primary text-primary-foreground shadow-elevated disabled:opacity-50"
      >
        {createRequest.isPending ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Scheduling...
          </span>
        ) : (
          "Schedule Donation ♻️"
        )}
      </Button>
    </div>
  );
}

function ListItemForm() {
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [condition, setCondition] = useState<ItemCondition>(ItemCondition.good);
  const [location, setLocation] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadItem = useUploadItem();

  const handlePhotoAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (photos.length + files.length > 5) {
      toast.error("Maximum 5 photos");
      return;
    }
    setPhotos((prev) => [...prev, ...files]);
    const previews = files.map((f) => URL.createObjectURL(f));
    setPhotoPreviews((prev) => [...prev, ...previews]);
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    URL.revokeObjectURL(photoPreviews[index]);
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !location.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    try {
      const uploadedPhotos = await Promise.all(
        photos.map(async (file) => {
          const bytes = new Uint8Array(await file.arrayBuffer());
          return ExternalBlob.fromBytes(bytes);
        }),
      );
      await uploadItem.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        condition,
        location: location.trim(),
        photos: uploadedPhotos,
        donationType: DonationType.free,
      });
      setTitle("");
      setDescription("");
      setLocation("");
      setCondition(ItemCondition.good);
      setPhotos([]);
      photoPreviews.forEach(URL.revokeObjectURL);
      setPhotoPreviews([]);
      toast.success("Item listed! You'll earn credits when it's claimed 🌿");
    } catch {
      toast.error("Failed to list item. Please try again.");
    }
  };

  return (
    <div className="space-y-4">
      {/* Photos */}
      <div>
        <Label className="text-sm font-semibold mb-2 block">
          Photos{" "}
          <span className="font-normal text-muted-foreground">(up to 5)</span>
        </Label>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {photoPreviews.map((src, i) => (
            <div
              key={src}
              className="relative flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden"
            >
              <img src={src} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(i)}
                className="absolute top-0.5 right-0.5 w-4 h-4 bg-black/60 rounded-full flex items-center justify-center"
              >
                <X className="w-2.5 h-2.5 text-white" />
              </button>
            </div>
          ))}
          {photos.length < 5 && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-shrink-0 w-16 h-16 rounded-xl border-2 border-dashed border-border bg-secondary flex flex-col items-center justify-center gap-1 hover:border-primary hover:bg-sage-50 transition-colors"
            >
              <Upload className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Add</span>
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoAdd}
            className="hidden"
          />
        </div>
      </div>

      <div>
        <Label
          htmlFor="trade-title"
          className="text-sm font-semibold mb-1.5 block"
        >
          Item Title *
        </Label>
        <Input
          id="trade-title"
          placeholder="e.g. Vintage denim jacket"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-11 rounded-xl bg-secondary border-0 text-sm"
        />
      </div>

      <div>
        <Label
          htmlFor="trade-desc"
          className="text-sm font-semibold mb-1.5 block"
        >
          Description *
        </Label>
        <Textarea
          id="trade-desc"
          placeholder="Size, material, color, any special details..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="rounded-xl bg-secondary border-0 text-sm resize-none"
          rows={2}
        />
      </div>

      {/* Condition */}
      <div>
        <Label className="text-sm font-semibold mb-2 block">Condition</Label>
        <div className="grid grid-cols-2 gap-2">
          {CONDITIONS.map((c) => (
            <button
              type="button"
              key={c.value}
              onClick={() => setCondition(c.value)}
              className={`flex items-center gap-2 p-2.5 rounded-xl border-2 text-left transition-all duration-150 ${
                condition === c.value
                  ? "border-primary bg-sage-50"
                  : "border-border bg-secondary"
              }`}
            >
              <span className="text-lg">{c.emoji}</span>
              <div>
                <div className="font-semibold text-xs text-foreground">
                  {c.label}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {c.desc}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label
          htmlFor="trade-location"
          className="text-sm font-semibold mb-1.5 block"
        >
          Pickup Location *
        </Label>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="trade-location"
            placeholder="e.g. Mumbai, Maharashtra"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="pl-9 h-11 rounded-xl bg-secondary border-0 text-sm"
          />
        </div>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={
          uploadItem.isPending ||
          !title.trim() ||
          !description.trim() ||
          !location.trim()
        }
        className="w-full h-11 text-sm font-semibold rounded-2xl bg-primary text-primary-foreground disabled:opacity-50"
      >
        {uploadItem.isPending ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Uploading...
          </span>
        ) : (
          "List Item 📦"
        )}
      </Button>
    </div>
  );
}
