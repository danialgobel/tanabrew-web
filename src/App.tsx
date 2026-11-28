import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { MessageCircle, ShoppingBag } from "lucide-react";
import {
  fetchPublicProducts,
  formatRupiah,
  SHOPEE_STORE_URL,
  WHATSAPP_NUMBER,
  type CartItem,
  type PublicProduct,
} from "@/lib/storeApi";
import { Navbar } from "@/components/Navbar";
import { ElasticWaveDivider } from "@/components/ElasticWaveDivider";
import { ProductCatalogSection } from "@/components/ProductCatalogSection";
import { AboutSection } from "@/components/AboutSection";
import { LocationsSection } from "@/components/LocationsSection";
import { CartDrawer } from "@/components/CartDrawer";
import { RevealText } from "@/components/RevealText";

export function App() {
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroBgY = useTransform(heroScroll, [0, 1], ["0%", "18%"]);
  const heroBgScale = useTransform(heroScroll, [0, 1], [1, 1.08]);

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
  }, [loadProducts]);

  const handleAddToCart = (product: PublicProduct, qty: number, grind = "") => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id && item.grind === grind
      );
      if (existing) {
        const maxStock = product.total_stok > 0 ? product.total_stok : 99;
        const nextQty = Math.min(existing.jumlah + qty, maxStock);
        return prev.map((item) =>
          item.product.id === product.id && item.grind === grind
            ? { ...item, jumlah: nextQty }
            : item
        );
      }
      return [...prev, { product, jumlah: qty, grind }];
    });
    setCartOpen(true);
  };

  const handleUpdateQty = (productId: string, grind: string, nextQty: number) => {
    if (nextQty <= 0) {
      handleRemoveItem(productId, grind);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id !== productId || item.grind !== grind) return item;
        const maxStock = item.product.total_stok > 0 ? item.product.total_stok : 99;
        return { ...item, jumlah: Math.min(nextQty, maxStock) };
      })
    );
  };

  const handleRemoveItem = (productId: string, grind: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.grind === grind))
    );
  };

  const cartCount = cart.reduce((sum, item) => sum + item.jumlah, 0);
  const cartTotal = cart.reduce(
    (sum, item) => sum + item.product.harga * item.jumlah,
    0
  );

  return (
    <div id="top" className="relative min-h-screen bg-[#F4F7F3] text-[#111A14]">
      <Navbar cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      <main className={`relative ${cartCount > 0 ? "pb-20 sm:pb-0" : ""}`}>
        {/* Hero Section */}
        <section
          ref={heroRef}
          className="relative flex min-h-[82svh] flex-col justify-between overflow-hidden bg-[#002614] text-white"
        >
          <motion.div
            aria-hidden="true"
            style={{ y: heroBgY, scale: heroBgScale }}
            className="absolute inset-0"
          >
            <img
              src="/images/hero-roastery.jpg"
              alt="Seduhan kopi specialty dan biji kopi sangrai Tanabrew (visual sementara)"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#002614]/92 via-[#00381E]/75 to-[#002614]/45" />
          </motion.div>

          <div className="relative z-10 mx-auto w-full max-w-7xl flex-1 flex flex-col justify-center px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="max-w-3xl space-y-6">
              <div className="overflow-hidden">
                <motion.p
                  initial={{ opacity: 0, y: "105%" }}
                  animate={{ opacity: 1, y: "0%" }}
                  transition={{ duration: 0.95, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-block rounded-md border border-white/25 bg-[#00381E]/80 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[#DCEADF]"
                >
                  Tanabrew Roastery Indonesia
                </motion.p>
              </div>

              <div className="space-y-1">
                <div className="overflow-hidden">
                  <motion.h1
                    initial={{ opacity: 0, y: "105%" }}
                    animate={{ opacity: 1, y: "0%" }}
                    transition={{ duration: 1.0, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="font-display text-[clamp(2.6rem,7.2vw,5.4rem)] font-normal tracking-tight leading-[1.02] text-white"
                  >
                    Kopi segar pilihan dari
                  </motion.h1>
                </div>
                <div className="overflow-hidden">
                  <motion.p
                    initial={{ opacity: 0, y: "105%" }}
                    animate={{ opacity: 1, y: "0%" }}
                    transition={{ duration: 1.0, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="font-display text-[clamp(2.6rem,7.2vw,5.4rem)] font-normal tracking-tight leading-[1.02] text-white"
                  >
                    roastery kami
                  </motion.p>
                </div>
              </div>

              <div className="overflow-hidden">
                <motion.p
                  initial={{ opacity: 0, y: "105%" }}
                  animate={{ opacity: 1, y: "0%" }}
                  transition={{ duration: 0.95, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-xl text-base sm:text-lg text-[#F4F7F3] leading-relaxed"
                >
                  Pilih biji kopi dan produk seduh favorit Anda, cek stok aktif secara langsung, dan selesaikan pemesanan bersama tim kami lewat WhatsApp.
                </motion.p>
              </div>

              <div className="overflow-hidden pt-2">
                <motion.div
                  initial={{ opacity: 0, y: "105%" }}
                  animate={{ opacity: 1, y: "0%" }}
                  transition={{ duration: 0.95, delay: 0.64, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-wrap items-center gap-3"
                >
                  <motion.a
                    whileTap={{ scale: 0.96 }}
                    href="#katalog"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#D98A2B] px-6 py-3 text-sm font-bold text-[#111A14] hover:brightness-95 transition-all"
                  >
                    Lihat Katalog Kopi
                  </motion.a>
                  <motion.a
                    whileTap={{ scale: 0.96 }}
                    href="#tentang"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/40 bg-[#00381E]/60 px-6 py-3 text-sm font-medium text-white hover:bg-[#00381E] transition-colors"
                  >
                    Tentang Tanabrew
                  </motion.a>
                </motion.div>
              </div>
            </div>
          </div>

          <div className="relative z-10">
            <ElasticWaveDivider fillColor="#F4F7F3" />
          </div>
        </section>

        <ProductCatalogSection
          products={products}
          loading={loading}
          error={error}
          onRetry={loadProducts}
          onAddToCart={handleAddToCart}
        />

        <AboutSection />

        <LocationsSection />

        {/* Wholesale & Direct Order Section */}
        <section id="kontak" className="bg-[#F4F7F3] text-[#111A14] pt-10 pb-16 sm:pt-14 sm:pb-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-[20px] border border-[#00381E]/20 bg-white p-8 sm:p-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <RevealText className="max-w-xl space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00512C]">
                  Eceran &amp; Suplai Kedai (B2B)
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-tight leading-[1.06] text-[#00381E]">
                  Butuh harga khusus kafe atau rekomendasi biji?
                </h2>
                <p className="text-sm sm:text-base text-[#3E5244] leading-relaxed">
                  Diskusikan kebutuhan kopi rutin untuk kafe, kantor, atau pesanan jumlah besar langsung dengan tim Tanabrew via WhatsApp.
                </p>
              </RevealText>

              <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    "Halo Tanabrew Roastery, saya ingin konsultasi atau bertanya soal suplai kopi B2B / pemesanan produk."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#D98A2B] px-6 py-3 text-sm font-bold text-[#111A14] hover:brightness-95 transition-all"
                >
                  <MessageCircle size={18} />
                  Chat WhatsApp Admin
                </a>
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-[#00381E]/25 bg-[#F4F7F3] px-6 py-3 text-sm font-bold text-[#00381E] hover:bg-[#DCEADF] transition-colors"
                >
                  <ShoppingBag size={18} />
                  Buka Daftar Pesanan ({cartCount})
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#00381E] text-[#F4F7F3]">
        <ElasticWaveDivider fillColor="#F4F7F3" waveEdge="top" />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
            <div className="md:col-span-6 space-y-4">
              <div className="inline-flex items-center rounded-xl bg-white px-4 py-2 shadow-sm">
                <img
                  src="/logo-pricelist.png"
                  alt="Logo Tanabrew Roastery"
                  className="h-9 object-contain"
                />
              </div>
              <p className="max-w-md text-sm text-[#DCEADF] leading-relaxed">
                Website resmi katalog produk dan pemesanan langsung Tanabrew Roastery. Stok produk tersinkron dengan gudang pusat kami.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#DCEADF]">
                Navigasi
              </h3>
              <ul className="space-y-1 text-sm">
                <li>
                  <a href="#katalog" className="inline-flex min-h-[44px] items-center hover:underline">
                    Katalog Produk
                  </a>
                </li>
                <li>
                  <a href="#tentang" className="inline-flex min-h-[44px] items-center hover:underline">
                    Tentang Tanabrew
                  </a>
                </li>
                <li>
                  <a href="#lokasi" className="inline-flex min-h-[44px] items-center hover:underline">
                    Lokasi Operasional
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#DCEADF]">
                Hubungi Kami
              </h3>
              <ul className="space-y-1 text-sm">
                <li>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center hover:underline"
                  >
                    WhatsApp: 0881-3728-621
                  </a>
                </li>
                <li>
                  <a
                    href={SHOPEE_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center hover:underline"
                  >
                    Shopee Resmi Tanabrew
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-white/15 pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-[#DCEADF]">
            <p>&copy; 2026 Tanabrew Roastery. Hak cipta dilindungi.</p>
            <p>Disangrai segar di Yogyakarta &amp; didistribusikan ke seluruh Indonesia.</p>
          </div>
        </div>
      </footer>

      {/* Floating mobile cart summary bar */}
      {cartCount > 0 && !cartOpen && (
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#00381E]/20 bg-[#00381E] px-4 py-3 text-white shadow-2xl">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex min-h-[44px] w-full items-center justify-between rounded-lg bg-[#D98A2B] px-4 py-2 text-sm font-bold text-[#111A14]"
          >
            <span>Lihat Pesanan ({cartCount} item)</span>
            <span>{formatRupiah(cartTotal)}</span>
          </button>
        </div>
      )}

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
      />
    </div>
  );
}

export default App;
