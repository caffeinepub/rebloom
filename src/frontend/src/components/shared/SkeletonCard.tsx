import { Skeleton } from "@/components/ui/skeleton";

export function ProductCardSkeleton() {
  return (
    <div className="rounded-xl overflow-hidden bg-card shadow-card">
      <Skeleton className="aspect-square w-full skeleton-shimmer" />
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-3/4 skeleton-shimmer" />
        <Skeleton className="h-3 w-1/2 skeleton-shimmer" />
        <Skeleton className="h-5 w-1/3 skeleton-shimmer" />
      </div>
    </div>
  );
}

export function ItemCardSkeleton() {
  return (
    <div className="rounded-xl bg-card shadow-card p-4 space-y-3">
      <div className="flex gap-3">
        <Skeleton className="h-16 w-16 rounded-lg skeleton-shimmer flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4 skeleton-shimmer" />
          <Skeleton className="h-3 w-1/2 skeleton-shimmer" />
          <Skeleton className="h-3 w-1/3 skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}
