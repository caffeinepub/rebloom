import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface UserProfile {
    bio: string;
    portfolio: Array<bigint>;
    credits: bigint;
    displayName: string;
    badges: Array<Badge>;
    role: UserRole;
    rating: number;
    reviewCount: bigint;
}
export interface SustainabilityStats {
    wasteSavedKg: number;
    co2SavedKg: number;
    waterSavedLiters: number;
}
export interface CustomRequest {
    id: bigint;
    status: RequestStatus;
    title: string;
    createdBy: Principal;
    description: string;
    acceptedBy?: Principal;
    desiredOutcome: string;
    photos: Array<ExternalBlob>;
}
export interface Item {
    id: bigint;
    donationType: DonationType;
    status: ItemStatus;
    title: string;
    ownerId: Principal;
    description: string;
    claimedBy?: Principal;
    location: string;
    photos: Array<ExternalBlob>;
    condition: ItemCondition;
}
export interface Review {
    id: bigint;
    comment: string;
    target: Principal;
    targetType: ReviewTargetType;
    rating: bigint;
    reviewer: Principal;
}
export interface Product {
    id: bigint;
    status: ProductStatus;
    title: string;
    beforePhotos: Array<ExternalBlob>;
    afterPhotos: Array<ExternalBlob>;
    creatorId: Principal;
    story: string;
    price: bigint;
    sustainabilityStats: SustainabilityStats;
    sourceItemId: bigint;
}
export enum Badge {
    seedling = "seedling",
    flourish = "flourish",
    bloom = "bloom",
    sprout = "sprout",
    forest = "forest"
}
export enum DonationType {
    free = "free"
}
export enum ItemCondition {
    new_ = "new",
    fair = "fair",
    good = "good",
    worn = "worn"
}
export enum ItemStatus {
    transformed = "transformed",
    sold = "sold",
    claimed = "claimed",
    available = "available"
}
export enum ProductStatus {
    sold = "sold",
    listed = "listed"
}
export enum RequestStatus {
    open = "open",
    completed = "completed",
    accepted = "accepted"
}
export enum ReviewTargetType {
    creator = "creator",
    product = "product"
}
export enum UserRole {
    owner = "owner"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    acceptCustomRequest(_requestId: bigint): Promise<void>;
    addReview(target: Principal, targetType: ReviewTargetType, rating: bigint, comment: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    claimItem(_itemId: bigint): Promise<void>;
    createCustomRequest(title: string, description: string, desiredOutcome: string, photos: Array<ExternalBlob>): Promise<void>;
    createProduct(_title: string, _story: string, _price: bigint, _beforePhotos: Array<ExternalBlob>, _afterPhotos: Array<ExternalBlob>, _sourceItemId: bigint, _sustainabilityStats: SustainabilityStats): Promise<void>;
    createUser(displayName: string, bio: string, _role: UserRole): Promise<void>;
    getAvailableItems(): Promise<Array<Item>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getOpenRequests(): Promise<Array<CustomRequest>>;
    getProducts(): Promise<Array<Product>>;
    getReviews(): Promise<Array<Review>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    purchaseProduct(productId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    uploadItem(title: string, description: string, condition: ItemCondition, location: string, photos: Array<ExternalBlob>, _donationType: DonationType): Promise<void>;
}
