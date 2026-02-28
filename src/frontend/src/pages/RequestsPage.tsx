import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus, Upload, X } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob, RequestStatus } from "../backend";
import { EmptyState } from "../components/shared/EmptyState";
import {
  useAcceptCustomRequest,
  useCreateCustomRequest,
  useOpenRequests,
} from "../hooks/useQueries";

// Sample requests for demo
const SAMPLE_REQUESTS = [
  {
    id: BigInt(1),
    title: "Turn my old saree into a tote bag",
    description:
      "I have a beautiful Banarasi silk saree that no longer fits. Would love it to become a tote bag or purse.",
    desiredOutcome:
      "A functional tote bag with the original silk pattern visible",
    status: RequestStatus.open,
    createdBy: "anon",
    photos: [] as string[],
  },
  {
    id: BigInt(2),
    title: "Upcycle wooden chair into plant stand",
    description:
      "Old teak dining chair, slightly wobbly but great wood. Looking for a creative upcycle.",
    desiredOutcome:
      "Tiered plant stand or side table from the chair components",
    status: RequestStatus.open,
    createdBy: "anon",
    photos: [] as string[],
  },
  {
    id: BigInt(3),
    title: "Vintage denim jacket transformation",
    description:
      "90s denim jacket, good condition but not my style anymore. Open to creative ideas!",
    desiredOutcome:
      "Anything — patchwork quilt, bag, or keep as jacket with embellishments",
    status: RequestStatus.accepted,
    createdBy: "anon",
    photos: [] as string[],
  },
];

export function RequestsPage() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const { data: requests, isLoading } = useOpenRequests();
  const acceptRequest = useAcceptCustomRequest();

  const hasRealRequests = requests && requests.length > 0;
  const displayRequests = hasRealRequests ? requests : SAMPLE_REQUESTS;

  const handleAccept = async (id: bigint, isSample?: boolean) => {
    if (isSample) {
      toast.info(
        "This is a sample request. Real requests appear once users create them!",
      );
      return;
    }
    try {
      await acceptRequest.mutateAsync(id);
      toast.success("Request accepted! 🎨");
    } catch {
      toast.error("Failed to accept request");
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 sticky top-0 bg-background z-10 flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">
            Requests
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            Custom transformation ideas
          </p>
        </div>
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button
              size="sm"
              className="rounded-xl bg-primary text-primary-foreground h-9 gap-1"
            >
              <Plus className="w-4 h-4" />
              New
            </Button>
          </SheetTrigger>
          <SheetContent
            side="bottom"
            className="max-h-[90dvh] rounded-t-3xl px-0"
          >
            <SheetHeader className="px-6 pb-4">
              <SheetTitle className="font-display text-xl text-left">
                New Transformation Request
              </SheetTitle>
            </SheetHeader>
            <NewRequestForm onClose={() => setSheetOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>

      {/* Request list */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {["rsk1", "rsk2", "rsk3"].map((k) => (
              <div
                key={k}
                className="h-32 rounded-2xl bg-secondary animate-shimmer"
              />
            ))}
          </div>
        ) : (displayRequests as typeof SAMPLE_REQUESTS).length === 0 ? (
          <EmptyState
            title="No requests yet"
            description="Be the first to submit a transformation request!"
            icon="💌"
          />
        ) : (
          <>
            {!hasRealRequests && (
              <div className="bg-sage-50 border border-sage-200 rounded-xl p-3">
                <p className="text-xs text-sage-700 font-medium">
                  ✨ Sample requests — submit your own above!
                </p>
              </div>
            )}
            {(displayRequests as typeof SAMPLE_REQUESTS).map((req, i) => (
              <motion.div
                key={req.id.toString()}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <RequestCard
                  title={req.title}
                  description={req.description}
                  desiredOutcome={req.desiredOutcome}
                  status={req.status}
                  isCreator={false}
                  onAccept={() => handleAccept(req.id, !hasRealRequests)}
                  isPending={acceptRequest.isPending}
                />
              </motion.div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function RequestCard({
  title,
  description,
  desiredOutcome,
  status,
  isCreator,
  onAccept,
  isPending,
}: {
  title: string;
  description: string;
  desiredOutcome: string;
  status: RequestStatus;
  isCreator: boolean;
  onAccept: () => void;
  isPending: boolean;
}) {
  const statusConfig = {
    [RequestStatus.open]: {
      label: "Open",
      className: "bg-sage-100 text-sage-700",
    },
    [RequestStatus.accepted]: {
      label: "In Progress",
      className: "bg-yellow-50 text-yellow-700",
    },
    [RequestStatus.completed]: {
      label: "Completed",
      className: "bg-green-100 text-green-700",
    },
  };
  const cfg = statusConfig[status] ?? statusConfig[RequestStatus.open];

  return (
    <div className="bg-card rounded-2xl shadow-card p-4">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-sm text-foreground flex-1 leading-snug">
          {title}
        </h3>
        <span
          className={`flex-shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${cfg.className}`}
        >
          {cfg.label}
        </span>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed mb-2">
        {description}
      </p>
      <div className="bg-sage-50 rounded-xl p-2.5 mb-3">
        <p className="text-xs text-sage-700 font-medium mb-0.5">
          Desired outcome:
        </p>
        <p className="text-xs text-foreground/80">{desiredOutcome}</p>
      </div>
      {isCreator && status === RequestStatus.open && (
        <Button
          onClick={onAccept}
          disabled={isPending}
          size="sm"
          className="w-full rounded-xl bg-primary text-primary-foreground h-9 text-xs font-semibold"
        >
          {isPending ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            "Accept & Transform 🎨"
          )}
        </Button>
      )}
    </div>
  );
}

function NewRequestForm({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [desiredOutcome, setDesiredOutcome] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const createRequest = useCreateCustomRequest();

  const handlePhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, 3 - photos.length);
    setPhotos((p) => [...p, ...files]);
    setPreviews((p) => [...p, ...files.map((f) => URL.createObjectURL(f))]);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !desiredOutcome.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      const uploadedPhotos = await Promise.all(
        photos.map(async (f) =>
          ExternalBlob.fromBytes(new Uint8Array(await f.arrayBuffer())),
        ),
      );
      await createRequest.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        desiredOutcome: desiredOutcome.trim(),
        photos: uploadedPhotos,
      });
      toast.success("Request submitted! 🌱");
      onClose();
    } catch {
      toast.error("Failed to submit request");
    }
  };

  return (
    <div className="overflow-y-auto max-h-[calc(90dvh-80px)] px-6 space-y-4 pb-6">
      <div>
        <Label className="text-sm font-semibold mb-1.5 block">Title *</Label>
        <Input
          placeholder="e.g. Turn my saree into a tote bag"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-11 rounded-xl bg-secondary border-0"
        />
      </div>
      <div>
        <Label className="text-sm font-semibold mb-1.5 block">
          Description *
        </Label>
        <Textarea
          placeholder="Describe the item you want transformed..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="rounded-xl bg-secondary border-0 resize-none"
          rows={3}
        />
      </div>
      <div>
        <Label className="text-sm font-semibold mb-1.5 block">
          Desired Outcome *
        </Label>
        <Textarea
          placeholder="What would you like it to become?"
          value={desiredOutcome}
          onChange={(e) => setDesiredOutcome(e.target.value)}
          className="rounded-xl bg-secondary border-0 resize-none"
          rows={2}
        />
      </div>

      {/* Photos */}
      <div>
        <Label className="text-sm font-semibold mb-2 block">
          Photos{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <div className="flex gap-2">
          {previews.map((src, i) => (
            <div
              key={src}
              className="relative w-16 h-16 rounded-xl overflow-hidden"
            >
              <img src={src} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(src);
                  setPhotos((p) => p.filter((_, j) => j !== i));
                  setPreviews((p) => p.filter((_, j) => j !== i));
                }}
                className="absolute top-0.5 right-0.5 w-4 h-4 bg-black/60 rounded-full flex items-center justify-center"
              >
                <X className="w-2.5 h-2.5 text-white" />
              </button>
            </div>
          ))}
          {previews.length < 3 && (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-16 h-16 rounded-xl border-2 border-dashed border-border bg-secondary flex flex-col items-center justify-center gap-1 hover:border-primary hover:bg-sage-50 transition-colors"
            >
              <Upload className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Add</span>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotos}
            className="hidden"
          />
        </div>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={createRequest.isPending}
        className="w-full h-12 rounded-2xl bg-primary text-primary-foreground font-semibold"
      >
        {createRequest.isPending ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Submitting...
          </span>
        ) : (
          "Submit Request 💌"
        )}
      </Button>
    </div>
  );
}
