import { memo, useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Search, RefreshCw, AlertCircle, Package, Plus } from "lucide-react";
import { formatRupiah, isCoffeeBeanProduct, type PublicProduct } from "@/lib/storeApi";
import { ProductDetailModal } from "@/components/ProductDetailModal";
import { RevealText } from "@/components/RevealText";

interface ProductCatalogSectionProps {
  products: PublicProduct[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onAddToCart: (product: PublicProduct, qty: number, grind: string) => void;
}

/** Derive brew-type badge from brew_type or product name. */
function getBrewBadge(product: PublicProduct): { label: string; style: string } | null {
  const src = `${product.brew_type || ""} ${product.nama_barang}`.toLowerCase();
  if (product.brew_type === "espresso" || src.includes("espresso")) {
    return { label: "ESPRESSO", style: "bg-[#111A14] text-[#D98A2B]" };
  }
  if (
    product.brew_type === "filter" ||
    src.includes("filter") ||
    src.includes("pour") ||
    src.includes("v60")
  ) {
    return { label: "FILTER", style: "bg-[#f0e6d3] text-[#7a5c38]" };
  }
  return null;
}

function sortByAvailability(list: PublicProduct[]): PublicProduct[] {
  return [...list].sort((a, b) => {
    const aReady = a.total_stok > 0 ? 0 : 1;
    const bReady = b.total_stok > 0 ? 0 : 1;
    if (aReady !== bReady) return aReady - bReady;
    return a.nama_barang.localeCompare(b.nama_barang, "id");
  });
}

interface ProductCardProps {
  product: PublicProduct;
  index: number;
  onAddToCart: (product: PublicProduct, qty: number, grind: string) => void;
  onOpenDetail: (product: PublicProduct) => void;
}

const ProductCard = memo(function ProductCard({
  product,
  index,
  onAddToCart,
  onOpenDetail,
}: ProductCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const inView = useInView(cardRef, { once: true, amount: 0.02 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (inView) setVisible(true);
  }, [inView]);

  const outOfStock = product.total_stok <= 0;
  const brewBadge = getBrewBadge(product);
  const isCoffee = isCoffeeBeanProduct(product);
  const subtitle =
    [product.origin_region, product.roast_profile].filter(Boolean).join(" / ") ||
    (outOfStock ? "Stok habis sementara" : `Tersedia: ${product.total_stok}`);

  return (
    <article ref={cardRef} className="flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{
          duration: 0.95,
          delay: Math.min((index % 4) * 0.1, 0.3),
          ease: [0.22, 1, 0.36, 1],
        }}
        className={`group flex flex-1 flex-col ${outOfStock ? "opacity-75" : ""}`}
      >
        {/* Borderless Minimalist 1:1 Image Container */}
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          aria-label={`Lihat detail ${product.nama_barang}`}
          className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#EAE5DC] text-left"
        >
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.nama_barang}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center transition-transform duration-700 ease-out group-hover:scale-[1.03]">
              <p className="font-display text-sm sm:text-base font-normal text-[#00381E]/85 leading-snug line-clamp-3">
                {product.nama_barang}
              </p>
              <span className="mt-1.5 text-[10px] text-[#3E5244]/70">Klik untuk detail</span>
            </div>
          )}

          {brewBadge && (
            <span
              className={`absolute top-2.5 right-2.5 rounded px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${brewBadge.style}`}
            >
              {brewBadge.label}
            </span>
          )}

          <span
            className={`absolute bottom-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
              outOfStock
                ? "bg-red-600 text-white"
                : "bg-white/95 text-[#00381E]"
            }`}
          >
            {outOfStock ? "Habis" : `Stok ${product.total_stok}`}
          </span>
        </button>

        {/* Clean Minimalist Meta */}
        <div className="flex flex-1 flex-col pt-3 space-y-1">
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="text-left focus:outline-none"
          >
            <h3 className="font-display text-base sm:text-lg font-normal text-[#111A14] leading-snug line-clamp-2 group-hover:text-[#00512C] transition-colors">
              {product.nama_barang}
            </h3>
          </button>

          <p className="text-xs text-[#3E5244] line-clamp-1">{subtitle}</p>

          <div className="mt-auto pt-2 flex items-center justify-between gap-2">
            <span className="text-sm sm:text-base font-semibold tabular-nums text-[#00381E]">
              {formatRupiah(product.harga)}
            </span>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                if (isCoffee) {
                  onOpenDetail(product);
                } else {
                  onAddToCart(product, 1, "");
                }
              }}
              aria-label={
                outOfStock
                  ? `${product.nama_barang} stok habis`
                  : isCoffee
                  ? `Pilih gilingan dan pesan ${product.nama_barang}`
                  : `Tambah ${product.nama_barang} ke pesanan`
              }
              title={isCoffee ? "Pilih gilingan & pesan" : "Tambah ke pesanan"}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00381E] text-white hover:bg-[#00512C] active:scale-90 transition-all duration-200 disabled:bg-[#DCEADF] disabled:text-[#3E5244] disabled:cursor-not-allowed"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </motion.div>
    </article>
  );
});

export function ProductCatalogSection({
  products,
  loading,
  error,
  onRetry,
  onAddToCart,
}: ProductCatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [detailProduct, setDetailProduct] = useState<PublicProduct | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.kategori).filter(Boolean)));
    unique.sort((a, b) => {
      const aCoffee = a.toLowerCase().includes("kopi");
      const bCoffee = b.toLowerCase().includes("kopi");
      if (aCoffee && !bCoffee) return -1;
      if (!aCoffee && bCoffee) return 1;
      return a.localeCompare(b, "id");
    });
    return ["Semua", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const kw = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      const catMatch =
        selectedCategory === "Semua" || product.kategori === selectedCategory;
      const stockMatch = !inStockOnly || product.total_stok > 0;
      const kwMatch =
        !kw ||
        product.nama_barang.toLowerCase().includes(kw) ||
        product.web_description.toLowerCase().includes(kw) ||
        (product.origin_region || "").toLowerCase().includes(kw) ||
        (product.tasting_notes || "").toLowerCase().includes(kw);
      return catMatch && stockMatch && kwMatch;
    });
    return sortByAvailability(list);
  }, [products, selectedCategory, inStockOnly, searchQuery]);

  const groupedByCategory = useMemo(() => {
    const map = new Map<string, PublicProduct[]>();
    for (const p of filteredProducts) {
      const key = p.kategori || "Lainnya";
      const arr = map.get(key) || [];
      arr.push(p);
      map.set(key, arr);
    }
    return Array.from(map.entries()).sort(([a], [b]) => {
      const aCoffee = a.toLowerCase().includes("kopi");
      const bCoffee = b.toLowerCase().includes("kopi");
      if (aCoffee && !bCoffee) return -1;
      if (!aCoffee && bCoffee) return 1;
      return a.localeCompare(b, "id");
    });
  }, [filteredProducts]);

  return (
    <section
      id="katalog"
      className="bg-[#F4F7F3] text-[#111A14] pt-10 pb-20 sm:pt-14 sm:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 space-y-2.5">
            <RevealText>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00512C]">
                Katalog Stok Langsung
              </p>
            </RevealText>
            <RevealText delay={0.14}>
              <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-normal tracking-tight leading-[1.15] sm:leading-[1.15] lg:leading-[1.12] text-[#00381E]">
                Kopi &amp; produk pilihan kami
              </h2>
            </RevealText>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <RevealText delay={0.2}>
              <p className="text-sm sm:text-base text-[#3E5244] leading-relaxed">
                Produk tersedia kami tampilkan di urutan teratas. Klik kartu produk untuk melihat detail atau memilih gilingan kopi.
              </p>
            </RevealText>
            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3E5244]"
              />
              <input
                id="catalog-search"
                name="catalog-search"
                type="search"
                aria-label="Cari produk Tanabrew"
                placeholder="Cari kopi, sirup, atau bahan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#00381E]/25 bg-white pl-10 pr-4 text-sm text-[#111A14] placeholder:text-[#3E5244]/75"
              />
            </div>
          </div>
        </div>

        {!loading && !error && products.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter kategori produk"
              className="flex flex-wrap items-center gap-1.5 rounded-full border border-[#00381E]/15 bg-white p-1"
            >
              {categories.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`relative min-h-[38px] rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors duration-300 ${
                      active ? "text-white" : "text-[#111A14] hover:text-[#00512C]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="catalog-filter-pill"
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 rounded-full bg-[#00381E]"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-pressed={inStockOnly}
              onClick={() => setInStockOnly((prev) => !prev)}
              className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-medium transition-all duration-300 ${
                inStockOnly
                  ? "border-[#00381E] bg-[#DCEADF] text-[#00381E]"
                  : "border-[#00381E]/20 bg-white text-[#3E5244] hover:bg-[#DCEADF]/40"
              }`}
            >
              {inStockOnly ? "Menampilkan stok tersedia" : "Semua stok"}
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-4" aria-live="polite">
            <p className="text-sm font-medium text-[#00512C]">
              Memuat daftar produk dan stok terbaru...
            </p>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {[1, 2, 3, 4].map((idx) => (
                <div key={idx} className="space-y-2.5 animate-pulse">
                  <div className="aspect-square rounded-2xl bg-[#DCEADF]/70" />
                  <div className="h-4 w-3/4 rounded bg-[#DCEADF]" />
                  <div className="h-3.5 w-1/2 rounded bg-[#DCEADF]/70" />
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-[20px] border border-red-800/20 bg-white p-8 text-center space-y-4 max-w-xl mx-auto"
          >
            <AlertCircle size={32} className="mx-auto text-red-700" />
            <div className="space-y-1">
              <h3 className="text-lg font-medium text-[#111A14]">
                Katalog produk gagal dimuat
              </h3>
              <p className="text-sm text-[#3E5244]">
                {error} Periksa koneksi internet Anda lalu muat ulang, atau hubungi kami langsung lewat WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#00381E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#00512C]"
            >
              <RefreshCw size={16} />
              Muat Ulang Katalog
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-[#00381E]/25 bg-white p-10 text-center space-y-3 max-w-xl mx-auto">
            <Package size={32} className="mx-auto text-[#00512C]" />
            <h3 className="text-lg font-medium text-[#111A14]">
              {products.length === 0
                ? "Belum ada produk yang ditampilkan"
                : "Produk yang dicari tidak ditemukan"}
            </h3>
            <p className="text-sm text-[#3E5244]">
              {products.length === 0
                ? "Tim Tanabrew sedang memperbarui daftar produk website. Silakan hubungi WhatsApp kami untuk info stok terbaru."
                : "Coba ubah kata kunci atau filter kategori untuk melihat produk lainnya."}
            </p>
            {products.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("Semua");
                  setSearchQuery("");
                  setInStockOnly(false);
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#00381E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#00512C]"
              >
                Tampilkan Semua Produk
              </button>
            )}
          </div>
        ) : selectedCategory === "Semua" ? (
          <div className="space-y-12">
            {groupedByCategory.map(([categoryName, categoryItems]) => (
              <div key={categoryName} className="space-y-5">
                <RevealText>
                  <div className="flex items-baseline justify-between border-b border-[#00381E]/15 pb-2.5">
                    <h3 className="font-display text-2xl sm:text-3xl font-normal tracking-tight leading-[1.15] text-[#00381E]">
                      {categoryName}
                    </h3>
                    <span className="text-xs font-medium text-[#3E5244]">
                      {categoryItems.length} produk
                    </span>
                  </div>
                </RevealText>
                <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                  {categoryItems.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={index}
                      onAddToCart={onAddToCart}
                      onOpenDetail={setDetailProduct}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onAddToCart={onAddToCart}
                onOpenDetail={setDetailProduct}
              />
            ))}
          </div>
        )}
      </div>

      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onAddToCart={onAddToCart}
      />
    </section>
  );
}
