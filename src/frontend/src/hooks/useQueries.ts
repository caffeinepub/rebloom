import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  CustomRequest,
  DonationType,
  ExternalBlob,
  Item,
  ItemCondition,
  Product,
  Review,
  ReviewTargetType,
  SustainabilityStats,
  UserProfile,
  UserRole,
} from "../backend";
import { useActor } from "./useActor";

export function useCallerProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["callerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserProfile(principal: Principal | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile", principal?.toString()],
    queryFn: async () => {
      if (!actor || !principal) return null;
      return actor.getUserProfile(principal);
    },
    enabled: !!actor && !isFetching && !!principal,
  });
}

export function useProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAvailableItems() {
  const { actor, isFetching } = useActor();
  return useQuery<Item[]>({
    queryKey: ["availableItems"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAvailableItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useReviews() {
  const { actor, isFetching } = useActor();
  return useQuery<Review[]>({
    queryKey: ["reviews"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getReviews();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useOpenRequests() {
  const { actor, isFetching } = useActor();
  return useQuery<CustomRequest[]>({
    queryKey: ["openRequests"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOpenRequests();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      displayName,
      bio,
      role,
    }: {
      displayName: string;
      bio: string;
      role: UserRole;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createUser(displayName, bio, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

export function useSaveProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

export function useUploadItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      description,
      condition,
      location,
      photos,
      donationType,
    }: {
      title: string;
      description: string;
      condition: ItemCondition;
      location: string;
      photos: ExternalBlob[];
      donationType: DonationType;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.uploadItem(
        title,
        description,
        condition,
        location,
        photos,
        donationType,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["availableItems"] });
    },
  });
}

export function useClaimItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.claimItem(itemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["availableItems"] });
    },
  });
}

export function useCreateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      story,
      price,
      beforePhotos,
      afterPhotos,
      sourceItemId,
      sustainabilityStats,
    }: {
      title: string;
      story: string;
      price: bigint;
      beforePhotos: ExternalBlob[];
      afterPhotos: ExternalBlob[];
      sourceItemId: bigint;
      sustainabilityStats: SustainabilityStats;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createProduct(
        title,
        story,
        price,
        beforePhotos,
        afterPhotos,
        sourceItemId,
        sustainabilityStats,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["availableItems"] });
    },
  });
}

export function usePurchaseProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (productId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.purchaseProduct(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

export function useAddReview() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      target,
      targetType,
      rating,
      comment,
    }: {
      target: Principal;
      targetType: ReviewTargetType;
      rating: bigint;
      comment: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addReview(target, targetType, rating, comment);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
  });
}

export function useCreateCustomRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      description,
      desiredOutcome,
      photos,
    }: {
      title: string;
      description: string;
      desiredOutcome: string;
      photos: ExternalBlob[];
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createCustomRequest(
        title,
        description,
        desiredOutcome,
        photos,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["openRequests"] });
    },
  });
}

export function useAcceptCustomRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (requestId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.acceptCustomRequest(requestId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["openRequests"] });
    },
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}
