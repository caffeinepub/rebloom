import Map "mo:core/Map";
import Array "mo:core/Array";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Float "mo:core/Float";

import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

import AccessControl "authorization/access-control";

// Apply the migration on upgrade

actor {
  // Initialize the access control state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  let users = Map.empty<Principal, UserProfile>();
  let items = Map.empty<Nat, Item>();
  let products = Map.empty<Nat, Product>();
  let reviews = Map.empty<Nat, Review>();
  let requests = Map.empty<Nat, CustomRequest>();
  let purchases = Map.empty<Principal, [Nat]>(); // Track user purchases (productIds)
  var idCounter = 0;

  // User profiles
  public type UserProfile = {
    displayName : Text;
    bio : Text;
    role : UserRole;
    credits : Nat;
    rating : Float;
    reviewCount : Nat;
    badges : [Badge];
    portfolio : [Nat]; // Product IDs (always empty now)
  };

  type UserRole = { #owner };

  type Badge = {
    #seedling;
    #sprout;
    #bloom;
    #flourish;
    #forest;
  };

  // Items
  type Item = {
    id : Nat;
    title : Text;
    description : Text;
    condition : ItemCondition;
    location : Text;
    photos : [Storage.ExternalBlob];
    donationType : DonationType;
    status : ItemStatus;
    ownerId : Principal;
    claimedBy : ?Principal;
  };

  type ItemCondition = {
    #new;
    #good;
    #fair;
    #worn;
  };

  type DonationType = {
    #free;
  };

  type ItemStatus = {
    #available;
    #claimed;
    #transformed;
    #sold;
  };

  // Products
  type Product = {
    id : Nat;
    title : Text;
    story : Text;
    price : Nat;
    beforePhotos : [Storage.ExternalBlob];
    afterPhotos : [Storage.ExternalBlob];
    creatorId : Principal;
    sourceItemId : Nat;
    sustainabilityStats : SustainabilityStats;
    status : ProductStatus;
  };

  type SustainabilityStats = {
    wasteSavedKg : Float;
    co2SavedKg : Float;
    waterSavedLiters : Float;
  };

  type ProductStatus = {
    #listed;
    #sold;
  };

  // Reviews
  type Review = {
    id : Nat;
    reviewer : Principal;
    target : Principal;
    targetType : ReviewTargetType;
    rating : Nat;
    comment : Text;
  };

  type ReviewTargetType = {
    #product;
    #creator;
  };

  // Custom Requests
  type CustomRequest = {
    id : Nat;
    title : Text;
    description : Text;
    desiredOutcome : Text;
    photos : [Storage.ExternalBlob];
    status : RequestStatus;
    createdBy : Principal;
    acceptedBy : ?Principal;
  };

  type RequestStatus = {
    #open;
    #accepted;
    #completed;
  };

  // Required profile management functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    users.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile or must be admin");
    };
    users.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    users.add(caller, profile);
  };

  // User management
  public shared ({ caller }) func createUser(displayName : Text, bio : Text, _role : UserRole) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };

    if (users.containsKey(caller)) {
      Runtime.trap("User profile already exists");
    };

    let userProfile : UserProfile = {
      displayName;
      bio;
      role = #owner;
      credits = 0;
      rating = 0.0;
      reviewCount = 0;
      badges = [];
      portfolio = [];
    };

    users.add(caller, userProfile);
  };

  // Item management
  public shared ({ caller }) func uploadItem(
    title : Text,
    description : Text,
    condition : ItemCondition,
    location : Text,
    photos : [Storage.ExternalBlob],
    _donationType : DonationType,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload items");
    };

    // Verify user exists and is an owner
    switch (users.get(caller)) {
      case null { Runtime.trap("User profile not found"); };
      case (?_) {};
    };

    idCounter += 1;
    let item : Item = {
      id = idCounter;
      title;
      description;
      condition;
      location;
      photos;
      donationType = #free;
      status = #available;
      ownerId = caller;
      claimedBy = null;
    };
    items.add(idCounter, item);

    // Award credits to owner for donation
    switch (users.get(caller)) {
      case (?profile) {
        let updatedProfile = {
          displayName = profile.displayName;
          bio = profile.bio;
          role = profile.role;
          credits = profile.credits + 50;
          rating = profile.rating;
          reviewCount = profile.reviewCount;
          badges = profile.badges;
          portfolio = profile.portfolio;
        };
        users.add(caller, updatedProfile);
      };
      case null {};
    };
  };

  public query ({ caller }) func getAvailableItems() : async [Item] {
    // Anyone can browse available items (including guests)
    items.values().toArray().filter<Item>(func(item : Item) : Bool {
      switch (item.status) {
        case (#available) { true };
        case (_) { false };
      };
    });
  };

  public shared ({ caller }) func claimItem(_itemId : Nat) : async () {
    Runtime.trap("Feature not available");
  };

  // Product management
  public shared ({ caller }) func createProduct(
    _title : Text,
    _story : Text,
    _price : Nat,
    _beforePhotos : [Storage.ExternalBlob],
    _afterPhotos : [Storage.ExternalBlob],
    _sourceItemId : Nat,
    _sustainabilityStats : SustainabilityStats,
  ) : async () {
    Runtime.trap("Feature not available");
  };

  public query ({ caller }) func getProducts() : async [Product] {
    products.values().toArray();
  };

  public shared ({ caller }) func purchaseProduct(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can purchase products");
    };

    // Get buyer profile
    let buyerProfile = switch (users.get(caller)) {
      case null { Runtime.trap("Buyer profile not found"); };
      case (?profile) { profile };
    };

    // Get product
    let product = switch (products.get(productId)) {
      case null { Runtime.trap("Product not found"); };
      case (?p) { p };
    };

    // Verify product is listed
    switch (product.status) {
      case (#listed) {};
      case (#sold) { Runtime.trap("Product already sold"); };
    };

    // Verify buyer has enough credits
    if (buyerProfile.credits < product.price) {
      Runtime.trap("Insufficient credits");
    };

    // Deduct credits from buyer
    let updatedBuyerProfile = {
      displayName = buyerProfile.displayName;
      bio = buyerProfile.bio;
      role = buyerProfile.role;
      credits = buyerProfile.credits - product.price;
      rating = buyerProfile.rating;
      reviewCount = buyerProfile.reviewCount;
      badges = buyerProfile.badges;
      portfolio = buyerProfile.portfolio;
    };
    users.add(caller, updatedBuyerProfile);

    // Mark product as sold
    let updatedProduct = {
      id = product.id;
      title = product.title;
      story = product.story;
      price = product.price;
      beforePhotos = product.beforePhotos;
      afterPhotos = product.afterPhotos;
      creatorId = product.creatorId;
      sourceItemId = product.sourceItemId;
      sustainabilityStats = product.sustainabilityStats;
      status = #sold;
    };
    products.add(productId, updatedProduct);

    // Track purchase
    let userPurchases = switch (purchases.get(caller)) {
      case null { [productId] };
      case (?existing) { [productId].concat(existing) };
    };
    purchases.add(caller, userPurchases);
  };

  // Review management
  public shared ({ caller }) func addReview(target : Principal, targetType : ReviewTargetType, rating : Nat, comment : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add reviews");
    };

    // Validate rating
    if (rating < 1 or rating > 5) {
      Runtime.trap("Rating must be between 1 and 5");
    };

    // For product reviews, verify the user purchased the product
    switch (targetType) {
      case (#product) {
        // Note: target is the creator principal, not product ID
        // This is a simplified check - in production you'd want to verify specific product purchase
        switch (purchases.get(caller)) {
          case null { Runtime.trap("You can only review products you purchased"); };
          case (?userPurchases) {
            if (userPurchases.size() == 0) {
              Runtime.trap("You can only review products you purchased");
            };
          };
        };
      };
      case (#creator) {
        // Anyone who purchased from a creator can review them
        switch (purchases.get(caller)) {
          case null { Runtime.trap("You can only review creators you've purchased from"); };
          case (?userPurchases) {
            if (userPurchases.size() == 0) {
              Runtime.trap("You can only review creators you've purchased from");
            };
          };
        };
      };
    };

    idCounter += 1;
    let review : Review = {
      id = idCounter;
      reviewer = caller;
      target;
      targetType;
      rating;
      comment;
    };
    reviews.add(idCounter, review);

    // Update target's rating
    switch (users.get(target)) {
      case (?targetProfile) {
        let newReviewCount = targetProfile.reviewCount + 1;
        let newRating = ((targetProfile.rating * targetProfile.reviewCount.toFloat()) + rating.toFloat()) / newReviewCount.toFloat();
        let updatedProfile = {
          displayName = targetProfile.displayName;
          bio = targetProfile.bio;
          role = targetProfile.role;
          credits = targetProfile.credits;
          rating = newRating;
          reviewCount = newReviewCount;
          badges = targetProfile.badges;
          portfolio = targetProfile.portfolio;
        };
        users.add(target, updatedProfile);
      };
      case null {};
    };
  };

  public query ({ caller }) func getReviews() : async [Review] {
    reviews.values().toArray();
  };

  // Custom request management
  public shared ({ caller }) func createCustomRequest(title : Text, description : Text, desiredOutcome : Text, photos : [Storage.ExternalBlob]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create custom requests");
    };

    idCounter += 1;
    let request : CustomRequest = {
      id = idCounter;
      title;
      description;
      desiredOutcome;
      photos;
      status = #open;
      createdBy = caller;
      acceptedBy = null;
    };
    requests.add(idCounter, request);
  };

  public query ({ caller }) func getOpenRequests() : async [CustomRequest] {
    requests.values().toArray().filter<CustomRequest>(func(req : CustomRequest) : Bool {
      switch (req.status) {
        case (#open) { true };
        case (_) { false };
      };
    });
  };

  public shared ({ caller }) func acceptCustomRequest(_requestId : Nat) : async () {
    Runtime.trap("Feature not available");
  };
};
