import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import {
  fetchPublicProducts,
  formatRupiah,
  isCoffeeBeanProduct,
  trackWebsiteVisit,
  type CartItem,
  type PublicProduct,
} from "@/lib/storeApi";
import { smoothScrollToTop } from "@/lib/smoothScroll";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { CookieBanner } from "@/components/CookieBanner";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { LanguageProvider, useLanguage } from "@/lib/i18n";

// Route-level code splitting (Lazy Pages) to keep initial load light
const HomePage = lazy(() => import("@/pages/HomePage").then((m) => ({ default: m.HomePage })));
const CatalogPage = lazy(() => import("@/pages/CatalogPage").then((m) => ({ default: m.CatalogPage })));
const ProductDetailPage = lazy(() =>
  import("@/pages/ProductDetailPage").then((m) => ({ default: m.ProductDetailPage }))
);
const BrewGuidesPage = lazy(() =>
  import("@/pages/BrewGuidesPage").then((m) => ({ default: m.BrewGuidesPage }))
);
const WholesalePage = lazy(() =>
  import("@/pages/WholesalePage").then((m) => ({ default: m.WholesalePage }))
);
const AboutLocationsPage = lazy(() =>
  import("@/pages/AboutLocationsPage").then((m) => ({ default: m.AboutLocationsPage }))
);
const FaqPage = lazy(() => import("@/pages/InfoPages").then((m) => ({ default: m.FaqPage })));
const PrivacyPage = lazy(() =>
  import("@/pages/InfoPages").then((m) => ({ default: m.PrivacyPage }))
);
const ReturnPolicyPage = lazy(() =>
  import("@/pages/InfoPages").then((m) => ({ default: m.ReturnPolicyPage }))
);

function PageLoader() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="h-48 w-full rounded-2xl bg-[#DCEADF]/40 animate-pulse" />
    </div>
  );
}

function AppRoutes({
  products,
  loading,
  error,
  loadProducts,
  onAddToCart,
  onQuickAdd,
}: {
  products: PublicProduct[];
  loading: boolean;
  error: string | null;
  loadProducts: () => void;
  onAddToCart: (
    product: PublicProduct,
    qty: number,
    grind: string,
    variantLabel: string,
    unitPrice: number
  ) => void;
  onQuickAdd: (product: PublicProduct) => void;
}) {
  const location = useLocation();

  useEffect(() => {
    smoothScrollToTop(750);
  }, [location.pathname, location.search]);

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      <Suspense fallback={<PageLoader />}>
        <Routes location={location}>
          <Route
            path="/"
            element={
              <HomePage
                products={products}
                loading={loading}
                error={error}
                onRetry={loadProducts}
                onQuickAdd={onQuickAdd}
              />
            }
          />
          <Route
            path="/katalog"
            element={
              <CatalogPage
                products={products}
                loading={loading}
                error={error}
                onRetry={loadProducts}
                onQuickAdd={onQuickAdd}
              />
            }
          />
          <Route
            path="/produk/:id"
            element={
              <ProductDetailPage
                products={products}
                loading={loading}
                onAddToCart={onAddToCart}
              />
            }
          />
          <Route path="/panduan-seduh" element={<BrewGuidesPage products={products} />} />
          <Route path="/wholesale" element={<WholesalePage products={products} />} />
          <Route path="/tentang" element={<AboutLocationsPage />} />
          <Route path="/tanya-jawab" element={<FaqPage />} />
          <Route path="/privasi" element={<PrivacyPage />} />
          <Route path="/kebijakan-retur" element={<ReturnPolicyPage />} />
          <Route
            path="*"
            element={
              <HomePage
                products={products}
                loading={loading}
                error={error}
                onRetry={loadProducts}
                onQuickAdd={onQuickAdd}
              />
            }
          />
        </Routes>
      </Suspense>
    </motion.div>
  );
}

function AppShell() {
  const { t } = useLanguage();
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartToast, setCartToast] = useState<{ title: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchPublicProducts();
      setProducts(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kendala saat mengambil daftar produk."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
    trackWebsiteVisit();
  }, [loadProducts]);

  const handleAddToCart = useCallback(
    (
      product: PublicProduct,
      qty: number,
      grind = "",
      variantLabel = "",
      unitPrice = product.harga
    ) => {
      setCart((prev) => {
        const existing = prev.find(
          (item) =>
            item.product.id === product.id &&
            (item.variantLabel || "") === variantLabel &&
            item.grind === grind
        );
        if (existing) {
          const maxStock = product.total_stok > 0 ? product.total_stok : 99;
          const nextQty = Math.min(existing.jumlah + qty, maxStock);
          return prev.map((item) =>
            item.product.id === product.id &&
            (item.variantLabel || "") === variantLabel &&
            item.grind === grind
              ? { ...item, jumlah: nextQty }
              : item
          );
        }
        return [...prev, { product, jumlah: qty, grind, variantLabel, unitPrice }];
      });
      setCartToast({ title: product.nama_barang });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => {
        setCartToast(null);
      }, 3600);
    },
    []
  );

  const handleQuickAdd = useCallback(
    (product: PublicProduct) => {
      const isCoffee = isCoffeeBeanProduct(product);
      const defaultGrind = isCoffee ? "biji-utuh" : "";
      const defaultVariant =
        product.web_variants && product.web_variants.length > 0
          ? product.web_variants[0].label
          : product.web_weight || "";
      const defaultPrice =
        product.web_variants && product.web_variants.length > 0
          ? product.web_variants[0].price
          : product.harga;

      handleAddToCart(product, 1, defaultGrind, defaultVariant, defaultPrice);
    },
    [handleAddToCart]
  );

  const handleRemoveItem = useCallback(
    (productId: string, variantLabel: string, grind: string) => {
      setCart((prev) =>
        prev.filter(
          (item) =>
            !(
              item.product.id === productId &&
              (item.variantLabel || "") === variantLabel &&
              item.grind === grind
            )
        )
      );
    },
    []
  );

  const handleUpdateQty = useCallback(
    (productId: string, variantLabel: string, grind: string, nextQty: number) => {
      if (nextQty <= 0) {
        handleRemoveItem(productId, variantLabel, grind);
        return;
      }
      setCart((prev) =>
        prev.map((item) => {
          if (
            item.product.id !== productId ||
            (item.variantLabel || "") !== variantLabel ||
            item.grind !== grind
          ) {
            return item;
          }
          const maxStock = item.product.total_stok > 0 ? item.product.total_stok : 99;
          return { ...item, jumlah: Math.min(nextQty, maxStock) };
        })
      );
    },
    [handleRemoveItem]
  );

  const handleOpenCart = useCallback(() => setCartOpen(true), []);
  const handleCloseCart = useCallback(() => setCartOpen(false), []);
  const handleClearCart = useCallback(() => setCart([]), []);

  const cartCount = cart.reduce((sum, item) => sum + item.jumlah, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.unitPrice * item.jumlah, 0);

  return (
    <BrowserRouter>
      <div className="relative min-h-screen flex flex-col bg-[#F4F7F3] text-[#111A14]">
        <Navbar cartCount={cartCount} onOpenCart={handleOpenCart} />

        <main className={`flex-1 relative ${cartCount > 0 ? "pb-20 sm:pb-0" : ""}`}>
          <AppRoutes
            products={products}
            loading={loading}
            error={error}
            loadProducts={loadProducts}
            onAddToCart={handleAddToCart}
            onQuickAdd={handleQuickAdd}
          />
        </main>

        <Footer />
        <CookieBanner />
        <FloatingWhatsApp hasMobileCartBar={cartCount > 0 && !cartOpen} />

        <AnimatePresence>
          {cartToast && !cartOpen && (
            <motion.div
              key="cart-toast"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.25 }}
              className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-sm rounded-xl border border-[#00381E]/25 bg-[#00381E] px-4 py-3 text-white shadow-2xl flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 size={18} className="text-[#D98A2B] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{cartToast.title}</p>
                  <p className="text-[11px] text-[#DCEADF]">
                    {t("Ditambahkan ke keranjang", "Added to cart")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCartToast(null);
                  setCartOpen(true);
                }}
                className="shrink-0 rounded-lg bg-[#D98A2B] px-3 py-1.5 text-xs font-bold text-[#111A14] hover:brightness-95"
              >
                {t("Lihat", "View")}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {cartCount > 0 && !cartOpen && (
          <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#00381E]/20 bg-[#00381E] px-4 py-3 text-white shadow-2xl">
            <button
              type="button"
              onClick={handleOpenCart}
              className="flex min-h-[44px] w-full items-center justify-between rounded-lg bg-[#D98A2B] px-4 py-2 text-sm font-bold text-[#111A14]"
            >
              <span>{t(`Lihat Pesanan (${cartCount} item)`, `View Cart (${cartCount} items)`)}</span>
              <span>{formatRupiah(cartTotal)}</span>
            </button>
          </div>
        )}

        <CartDrawer
          open={cartOpen}
          items={cart}
          onClose={handleCloseCart}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
        />
      </div>
    </BrowserRouter>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}

export default App;
