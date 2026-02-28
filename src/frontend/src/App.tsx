import { Toaster } from "@/components/ui/sonner";
import { BarChart3, Recycle, Settings, ShoppingBag, User } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useCallerProfile, useIsAdmin } from "./hooks/useQueries";
import { AdminPage } from "./pages/AdminPage";
import { DonateItemPage } from "./pages/DonateItemPage";
import { ImpactPage } from "./pages/ImpactPage";
import { ItemDetailPage } from "./pages/ItemDetailPage";
import { LandingPage } from "./pages/LandingPage";
import { MarketplacePage } from "./pages/MarketplacePage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { ProfilePage } from "./pages/ProfilePage";

type Tab = "marketplace" | "donate" | "impact" | "profile" | "admin";

interface ProductRoute {
  type: "product";
  productId: bigint;
  isSample?: boolean;
}

interface ItemRoute {
  type: "item";
  itemId: bigint;
}

type Route = Tab | ProductRoute | ItemRoute;

function AppShell() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: profile, isLoading: profileLoading } = useCallerProfile();
  const { data: isAdmin } = useIsAdmin();
  const [activeTab, setActiveTab] = useState<Tab>("marketplace");
  const [route, setRoute] = useState<Route>("marketplace");

  const isAuthenticated = !!identity;
  const isLoading = isInitializing || profileLoading;
  const needsOnboarding = isAuthenticated && !isLoading && profile === null;
  const isReady = isAuthenticated && !isLoading && profile !== null;

  if (!isAuthenticated && !isInitializing) {
    return <LandingPage />;
  }

  if (isInitializing || profileLoading) {
    return (
      <div className="flex items-center justify-center h-dvh bg-background">
        <div className="flex flex-col items-center gap-4">
          <img
            src="/assets/generated/rebloom-logo-transparent.dim_200x200.png"
            alt="ReBloom"
            className="w-16 h-16 object-contain animate-pulse"
          />
          <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (needsOnboarding) {
    return <OnboardingPage onComplete={() => {}} />;
  }

  if (!isReady) return null;

  const handleSelectProduct = (productId: bigint, isSample?: boolean) => {
    setRoute({ type: "product", productId, isSample });
  };

  const handleSelectItem = (itemId: bigint) => {
    setRoute({ type: "item", itemId });
  };

  const handleBack = () => {
    setRoute(activeTab);
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setRoute(tab);
  };

  const isDetailRoute =
    typeof route === "object" &&
    (route.type === "product" || route.type === "item");
  const currentTab = typeof route === "string" ? route : activeTab;

  const baseTabs: { id: Tab; icon: React.ReactNode; label: string }[] = [
    {
      id: "marketplace",
      icon: <ShoppingBag className="w-5 h-5" />,
      label: "Shop",
    },
    {
      id: "donate",
      icon: <Recycle className="w-5 h-5" />,
      label: "Donate",
    },
    {
      id: "impact",
      icon: <BarChart3 className="w-5 h-5" />,
      label: "Impact",
    },
    {
      id: "profile",
      icon: <User className="w-5 h-5" />,
      label: "Profile",
    },
  ];

  const tabs = isAdmin
    ? [
        ...baseTabs,
        {
          id: "admin" as Tab,
          icon: <Settings className="w-5 h-5" />,
          label: "Admin",
        },
      ]
    : baseTabs;

  return (
    <div className="flex flex-col h-dvh relative bg-background">
      <main className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {isDetailRoute &&
          typeof route === "object" &&
          route.type === "product" ? (
            <motion.div
              key="product-detail"
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="h-full"
            >
              <ProductDetailPage
                productId={(route as ProductRoute).productId}
                isSample={(route as ProductRoute).isSample}
                onBack={handleBack}
              />
            </motion.div>
          ) : isDetailRoute &&
            typeof route === "object" &&
            route.type === "item" ? (
            <motion.div
              key="item-detail"
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="h-full"
            >
              <ItemDetailPage
                itemId={(route as ItemRoute).itemId}
                onBack={handleBack}
              />
            </motion.div>
          ) : (
            <motion.div
              key={currentTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {currentTab === "marketplace" && (
                <MarketplacePage
                  onSelectProduct={handleSelectProduct}
                  onSelectItem={handleSelectItem}
                />
              )}
              {currentTab === "donate" && <DonateItemPage />}
              {currentTab === "impact" && <ImpactPage />}
              {currentTab === "profile" && <ProfilePage />}
              {currentTab === "admin" && isAdmin && <AdminPage />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {!isDetailRoute && (
        <nav
          className="flex-shrink-0 border-t border-border bg-card/95 backdrop-blur-lg tab-bar-safe"
          style={{ zIndex: 50 }}
          aria-label="Main navigation"
        >
          <div className="flex items-stretch h-[72px]">
            {tabs.map((tab) => {
              const isActive = currentTab === tab.id;
              return (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`flex-1 flex flex-col items-center justify-center gap-1 px-1 transition-all duration-200 ${
                    isActive ? "text-primary" : "text-muted-foreground"
                  }`}
                  aria-label={tab.label}
                  aria-current={isActive ? "page" : undefined}
                >
                  <div
                    className={`relative transition-transform duration-200 ${isActive ? "scale-110" : "scale-100"}`}
                  >
                    {tab.icon}
                    {isActive && (
                      <motion.div
                        layoutId="tab-indicator"
                        className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full"
                        transition={{
                          type: "spring",
                          damping: 20,
                          stiffness: 300,
                        }}
                      />
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-semibold transition-colors ${
                      isActive ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}

export default function App() {
  return (
    <div className="app-shell">
      <AppShell />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            borderRadius: "16px",
            background: "oklch(var(--card))",
            color: "oklch(var(--foreground))",
            border: "1px solid oklch(var(--border))",
            fontFamily: "Plus Jakarta Sans, system-ui, sans-serif",
          },
        }}
      />
    </div>
  );
}
