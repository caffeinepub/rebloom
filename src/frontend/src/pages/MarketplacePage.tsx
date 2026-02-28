import { Input } from "@/components/ui/input";
import { MapPin, Search } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Item, Product } from "../backend";
import { ItemCondition } from "../backend";
import { EmptyState } from "../components/shared/EmptyState";
import { ProductCardSkeleton } from "../components/shared/SkeletonCard";
import { useAvailableItems, useProducts } from "../hooks/useQueries";

// Sample products — recycled/upcycled theme
const SAMPLE_PRODUCTS = [
  {
    id: BigInt(1),
    title: "Upcycled Denim Tote Bag",
    price: BigInt(45),
    afterPhoto: "/assets/generated/sample-product-1.dim_400x400.jpg",
    beforePhoto: "/assets/generated/sample-before-1.dim_400x400.jpg",
    stats: { wasteSavedKg: 0.8, co2SavedKg: 1.2, waterSavedLiters: 200 },
    category: "Clothing",
  },
  {
    id: BigInt(2),
    title: "Recycled Fabric Pouch Set",
    price: BigInt(60),
    afterPhoto: "/assets/generated/sample-product-2.dim_400x400.jpg",
    beforePhoto: "/assets/generated/sample-before-1.dim_400x400.jpg",
    stats: { wasteSavedKg: 1.1, co2SavedKg: 0.9, waterSavedLiters: 340 },
    category: "Accessories",
  },
  {
    id: BigInt(3),
    title: "Patchwork Kantha Cushion",
    price: BigInt(80),
    afterPhoto: "/assets/generated/sample-product-3.dim_400x400.jpg",
    beforePhoto: "/assets/generated/sample-before-1.dim_400x400.jpg",
    stats: { wasteSavedKg: 1.5, co2SavedKg: 1.8, waterSavedLiters: 150 },
    category: "Home Decor",
  },
  {
    id: BigInt(4),
    title: "Glass Bottle Terrarium",
    price: BigInt(35),
    afterPhoto: "/assets/generated/sample-product-1.dim_400x400.jpg",
    beforePhoto: "/assets/generated/sample-before-1.dim_400x400.jpg",
    stats: { wasteSavedKg: 0.4, co2SavedKg: 0.6, waterSavedLiters: 0 },
    category: "Home Decor",
  },
];

const SAMPLE_TRADE_ITEMS = [
  {
    id: BigInt(101),
    title: "Vintage Denim Jacket",
    description: "90s cut, barely worn. Great for upcycling or wearing.",
    condition: ItemCondition.good,
    location: "Mumbai",
    credits: 20,
    category: "Clothing",
  },
  {
    id: BigInt(102),
    title: "Stack of Hardcover Books",
    description: "10 classics in excellent condition, looking for a new home.",
    condition: ItemCondition.good,
    location: "Delhi",
    credits: 15,
    category: "Books",
  },
  {
    id: BigInt(103),
    title: "Wooden Side Table",
    description: "Solid teak, slight scratches but very sturdy.",
    condition: ItemCondition.fair,
    location: "Bangalore",
    credits: 30,
    category: "Home Decor",
  },
  {
    id: BigInt(104),
    title: "Old Laptop (non-working)",
    description: "Parts may be useful, good for electronics recycling.",
    condition: ItemCondition.worn,
    location: "Chennai",
    credits: 10,
    category: "Electronics",
  },
];

const SHOP_FILTERS = ["All", "Clothing", "Home Decor", "Accessories", "Other"];
const TRADE_FILTERS = [
  "All",
  "Clothing",
  "Books",
  "Home Decor",
  "Electronics",
  "Other",
];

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

interface MarketplacePageProps {
  onSelectProduct: (productId: bigint, isSample?: boolean) => void;
  onSelectItem: (itemId: bigint) => void;
}

export function MarketplacePage({
  onSelectProduct,
  onSelectItem,
}: MarketplacePageProps) {
  const [activeSection, setActiveSection] = useState<"shop" | "trade">("shop");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: tradeItems, isLoading: itemsLoading } = useAvailableItems();

  const hasRealProducts = products && products.length > 0;
  const hasRealItems = tradeItems && tradeItems.length > 0;

  const handleSectionChange = (section: "shop" | "trade") => {
    setActiveSection(section);
    setActiveFilter("All");
    setSearch("");
  };

  const filters = activeSection === "shop" ? SHOP_FILTERS : TRADE_FILTERS;

  // Filter products
  const filteredProducts = hasRealProducts
    ? products.filter((p) =>
        p.title.toLowerCase().includes(search.toLowerCase()),
      )
    : SAMPLE_PRODUCTS.filter(
        (p) =>
          p.title.toLowerCase().includes(search.toLowerCase()) &&
          (activeFilter === "All" || p.category === activeFilter),
      );

  // Filter trade items
  const filteredItems = hasRealItems
    ? tradeItems.filter((i) =>
        i.title.toLowerCase().includes(search.toLowerCase()),
      )
    : SAMPLE_TRADE_ITEMS.filter(
        (i) =>
          i.title.toLowerCase().includes(search.toLowerCase()) &&
          (activeFilter === "All" || i.category === activeFilter),
      );

  const isLoading = activeSection === "shop" ? productsLoading : itemsLoading;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 bg-background sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="font-display font-bold text-2xl text-foreground">
              Marketplace
            </h1>
            <p className="text-muted-foreground text-xs">
              {activeSection === "shop"
                ? "Shop recycled & upcycled goods"
                : "Trade items · earn credits"}
            </p>
          </div>
          <img
            src="/assets/generated/rebloom-logo-transparent.dim_200x200.png"
            alt="ReBloom"
            className="w-8 h-8 object-contain"
          />
        </div>

        {/* Shop / Trade toggle */}
        <div className="flex bg-secondary rounded-xl p-1 mb-3">
          <button
            type="button"
            onClick={() => handleSectionChange("shop")}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${
              activeSection === "shop"
                ? "bg-card shadow-xs text-foreground"
                : "text-muted-foreground"
            }`}
          >
            ♻️ Upcycled Shop
          </button>
          <button
            type="button"
            onClick={() => handleSectionChange("trade")}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${
              activeSection === "trade"
                ? "bg-card shadow-xs text-foreground"
                : "text-muted-foreground"
            }`}
          >
            🔄 Trade Items
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={
              activeSection === "shop"
                ? "Search upcycled products..."
                : "Search trade items..."
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-10 rounded-xl bg-secondary border-0 text-sm"
          />
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {filters.map((chip) => (
            <button
              type="button"
              key={chip}
              onClick={() => setActiveFilter(chip)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                activeFilter === chip
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-secondary text-muted-foreground hover:bg-sage-100"
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 pt-2">
            {["sk1", "sk2", "sk3", "sk4"].map((k) => (
              <ProductCardSkeleton key={k} />
            ))}
          </div>
        ) : activeSection === "shop" ? (
          <>
            {!hasRealProducts && (
              <div className="bg-sage-50 border border-sage-200 rounded-xl p-3 mb-3 mt-2">
                <p className="text-xs text-sage-700 font-medium">
                  ♻️ Sample products — admin uploads real recycled goods here
                </p>
              </div>
            )}
            {(filteredProducts as typeof SAMPLE_PRODUCTS).length === 0 ? (
              <EmptyState
                title="No products found"
                description="Try a different search or filter"
                icon="🔍"
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-1">
                {hasRealProducts
                  ? (filteredProducts as Product[]).map((product, i) => (
                      <motion.div
                        key={product.id.toString()}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05, duration: 0.3 }}
                      >
                        <RealProductCard
                          product={product}
                          onClick={() => onSelectProduct(product.id)}
                        />
                      </motion.div>
                    ))
                  : (filteredProducts as typeof SAMPLE_PRODUCTS).map(
                      (product, i) => (
                        <motion.div
                          key={product.id.toString()}
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.07, duration: 0.35 }}
                        >
                          <SampleProductCard
                            product={product}
                            onClick={() => onSelectProduct(product.id, true)}
                          />
                        </motion.div>
                      ),
                    )}
              </div>
            )}
          </>
        ) : (
          <>
            {!hasRealItems && (
              <div className="bg-sage-50 border border-sage-200 rounded-xl p-3 mb-3 mt-2">
                <p className="text-xs text-sage-700 font-medium">
                  🔄 Sample items — list yours in Donate tab to earn credits!
                </p>
              </div>
            )}
            {(filteredItems as typeof SAMPLE_TRADE_ITEMS).length === 0 ? (
              <EmptyState
                title="No items found"
                description="Try a different search or filter"
                icon="🔍"
              />
            ) : (
              <div className="space-y-3 pt-1">
                {hasRealItems
                  ? (filteredItems as Item[]).map((item, i) => (
                      <motion.div
                        key={item.id.toString()}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <RealTradeItemCard
                          item={item}
                          onClick={() => onSelectItem(item.id)}
                        />
                      </motion.div>
                    ))
                  : (filteredItems as typeof SAMPLE_TRADE_ITEMS).map(
                      (item, i) => (
                        <motion.div
                          key={item.id.toString()}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.06 }}
                        >
                          <SampleTradeItemCard item={item} />
                        </motion.div>
                      ),
                    )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SampleProductCard({
  product,
  onClick,
}: {
  product: (typeof SAMPLE_PRODUCTS)[0];
  onClick: () => void;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      className="w-full text-left rounded-2xl overflow-hidden bg-card shadow-card hover:shadow-elevated transition-all duration-200"
    >
      <div className="relative aspect-square overflow-hidden">
        <img
          src={product.afterPhoto}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-2 right-2 bg-sage-500/90 text-white text-xs px-2 py-0.5 rounded-full font-medium backdrop-blur-sm">
          {product.stats.wasteSavedKg} kg saved
        </div>
        <div className="absolute top-2 left-2 bg-black/30 backdrop-blur-sm text-white text-[10px] px-1.5 py-0.5 rounded-full font-medium">
          ♻️ Recycled
        </div>
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-sm text-foreground leading-tight line-clamp-2 mb-2">
          {product.title}
        </h3>
        <div className="flex items-center justify-between">
          <span className="font-display font-bold text-base text-primary">
            {product.price.toString()} cr
          </span>
          <span className="text-xs">🌿</span>
        </div>
      </div>
    </motion.button>
  );
}

function RealProductCard({
  product,
  onClick,
}: {
  product: Product;
  onClick: () => void;
}) {
  const afterPhoto =
    product.afterPhotos[0]?.getDirectURL() ??
    "/assets/generated/sample-product-1.dim_400x400.jpg";

  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      className="w-full text-left rounded-2xl overflow-hidden bg-card shadow-card hover:shadow-elevated transition-all duration-200"
    >
      <div className="relative aspect-square overflow-hidden">
        <img
          src={afterPhoto}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-2 right-2 bg-sage-500/90 text-white text-xs px-2 py-0.5 rounded-full font-medium backdrop-blur-sm">
          {product.sustainabilityStats.wasteSavedKg} kg saved
        </div>
        {product.status === "sold" && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-foreground text-xs font-bold px-3 py-1 rounded-full">
              Sold
            </span>
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-sm text-foreground leading-tight line-clamp-2 mb-2">
          {product.title}
        </h3>
        <div className="flex items-center justify-between">
          <span className="font-display font-bold text-base text-primary">
            {Number(product.price)} cr
          </span>
          <span className="text-xs">🌿</span>
        </div>
      </div>
    </motion.button>
  );
}

function SampleTradeItemCard({
  item,
}: {
  item: (typeof SAMPLE_TRADE_ITEMS)[0];
}) {
  return (
    <div className="bg-card rounded-2xl shadow-card overflow-hidden p-3 flex gap-3">
      <div className="w-16 h-16 rounded-xl bg-sage-100 flex items-center justify-center flex-shrink-0 text-2xl">
        📦
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-sm text-foreground line-clamp-1 flex-1">
            {item.title}
          </h3>
          <span className="font-bold text-sm text-primary flex-shrink-0">
            {item.credits} cr
          </span>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5 mb-2">
          {item.description}
        </p>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${CONDITION_COLOR[item.condition] ?? "bg-muted text-muted-foreground"}`}
          >
            {CONDITION_LABEL[item.condition] ?? item.condition}
          </span>
          <span className="text-xs text-muted-foreground flex items-center gap-0.5">
            <MapPin className="w-2.5 h-2.5" />
            {item.location}
          </span>
        </div>
      </div>
    </div>
  );
}

function RealTradeItemCard({
  item,
  onClick,
}: {
  item: Item;
  onClick: () => void;
}) {
  const photoSrc =
    item.photos[0]?.getDirectURL() ??
    "/assets/generated/sample-before-1.dim_400x400.jpg";

  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className="w-full text-left bg-card rounded-2xl shadow-card overflow-hidden p-3 flex gap-3 hover:shadow-elevated transition-all duration-200"
    >
      <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-secondary">
        <img
          src={photoSrc}
          alt={item.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-sm text-foreground line-clamp-1 flex-1">
            {item.title}
          </h3>
          <span className="font-bold text-sm text-primary flex-shrink-0">
            20 cr
          </span>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5 mb-2">
          {item.description}
        </p>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${CONDITION_COLOR[item.condition] ?? "bg-muted text-muted-foreground"}`}
          >
            {CONDITION_LABEL[item.condition] ?? item.condition}
          </span>
          <span className="text-xs text-muted-foreground flex items-center gap-0.5">
            <MapPin className="w-2.5 h-2.5" />
            {item.location}
          </span>
        </div>
      </div>
    </motion.button>
  );
}

export { SAMPLE_PRODUCTS };
