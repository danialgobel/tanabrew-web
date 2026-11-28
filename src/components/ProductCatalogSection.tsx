import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, RefreshCw, AlertCircle, Package } from "lucide-react";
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

/** Derive brew-type badge from brew_type, kategori, or divisi label. */
function getBrewBadge(product: PublicProduct): { label: string; style: string } | null {
  const src = `${product.brew_type || ""} ${product.nama_barang}`.toLowerCase();
  if (product.brew_type === "espresso" || src.includes("espresso")) {
    return { label: "ESPRESSO", style: "bg-[#111A14] text-[#D98A2B]" };
  }
  if (product.brew_type === "filter" || src.includes("filter") || src.includes("pour") || src.includes("v60")) {
    return { label: "FILTER", style: "bg-[#f0e6d3] text-[#7a5c38]" };
  }
  return null;
}

interface ProductCardProps {
  product: PublicProduct;
  index: number;
  onAddToCart: (product: PublicProduct, qty: number, grind: string) => void;
  onOpenDetail: (product: PublicProduct) => void;
}

function ProductCard({ product, index, onAddToCart, onOpenDetail }: ProductCardProps) {
  const outOfStock = product.total_stok <= 0;
  const brewBadge = getBrewBadge(product);
  const isCoffee = isCoffeeBeanProduct(product);
  const notesList = product.tasting_notes
    ? product.tasting_notes
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean)
        .slice(0, 2)
    : [];

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.36,
        delay: Math.min((index % 4) * 0.05, 0.15),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="flex flex-col rounded-2xl border border-[#00381E]/10 bg-white overflow-hidden shadow-[0_4px_14px_rgba(0,56,30,0.06)] hover:shadow-[0_10px_26px_rgba(0,56,30,0.11)] transition-shadow"
    >
      {/* Image — 1:1 square ratio, cream background */}
      <button
        type="button"
        onClick={() => onOpenDetail(product)}
        aria-label={`Lihat detail ${product.nama_barang}`}
        className="relative aspect-square w-full overflow-hidden bg-[#f4f1ec] group text-left"
      >
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.nama_barang}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-[500ms] ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#3E5244] px-3 text-center">
            <div className="rounded-xl border border-[#00381E]/15 px-3 py-2.5 bg-white/75">
              <p className="font-display text-xs sm:text-sm font-bold uppercase tracking-wide text-[#00381E] leading-tight line-clamp-2">
                {product.nama_barang}
              </p>
            </div>
            <span className="text-[10px] text-[#3E5244]/70">Belum ada foto</span>
          </div>
        )}

        {/* Top-right: brew type */}
        {brewBadge && (
          <span
            className={`absolute top-2 right-2 rounded px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${brewBadge.style}`}
          >
            {brewBadge.label}
          </span>
        )}

        {/* Bottom-left: stok live pill */}
        <span
          className={`absolute bottom-2 left-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
            outOfStock
              ? "bg-red-600 text-white"
              : "bg-[#00381E]/90 text-white backdrop-blur-sm"
          }`}
        >
          {outOfStock ? "Habis" : `Stok ${product.total_stok}`}
        </span>
      </button>

      {/* Card body */}
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="space-y-0.5">
          <h3 className="font-display text-sm sm:text-base font-bold uppercase tracking-tight text-[#111A14] leading-snug line-clamp-2">
            {product.nama_barang}
          </h3>
          {(product.origin_region || product.roast_profile) && (
            <p className="text-[11px] text-[#3E5244] line-clamp-1">
              {[product.origin_region, product.roast_profile].filter(Boolean).join(" / ")}
            </p>
          )}
        </div>

        {notesList.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {notesList.map((note) => (
              <span
                key={note}
                className="rounded-full border border-[#00381E]/15 bg-[#F4F7F3] px-2 py-0.5 text-[10px] font-medium text-[#00381E]"
              >
                {note}
              </span>
            ))}
          </div>
        )}

        {product.web_description && (
          <p className="text-xs text-[#3E5244] leading-relaxed line-clamp-2">
            {product.web_description}
          </p>
        )}

        {/* Price + Action row */}
        <div className="mt-auto space-y-2 border-t border-[#00381E]/10 pt-2.5">
          <div className="flex items-baseline justify-between gap-1">
            <span className="font-display text-base sm:text-lg font-bold tabular-nums text-[#00381E]">
              {formatRupiah(product.harga)}
            </span>
            <button
              type="button"
              onClick={() => onOpenDetail(product)}
              className="text-[11px] font-bold text-[#00512C] hover:underline"
            >
              Detail
            </button>
          </div>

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
            className="w-full min-h-[38px] sm:min-h-[42px] rounded-lg bg-[#00381E] px-3 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#00512C] transition-colors disabled:bg-[#DCEADF] disabled:text-[#3E5244] disabled:cursor-not-allowed"
          >
            {outOfStock ? "Stok Habis" : isCoffee ? "Pilih & Pesan" : "Tambah"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function ProductCatalogSection({
  products,
  loading,
  error,
  onRetry,
  onAddToCart,
}: ProductCatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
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
    return products.filter((product) => {
      const catMatch =
        selectedCategory === "Semua" || product.kategori === selectedCategory;
      const kwMatch =
        !kw ||
        product.nama_barang.toLowerCase().includes(kw) ||
        product.web_description.toLowerCase().includes(kw) ||
        (product.origin_region || "").toLowerCase().includes(kw) ||
        (product.tasting_notes || "").toLowerCase().includes(kw);
      return catMatch && kwMatch;
    });
  }, [products, selectedCategory, searchQuery]);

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
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <RevealText className="lg:col-span-7 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00512C]">
              Katalog Stok Langsung
            </p>
            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[0.95] text-[#00381E]">
              Kopi &amp; Produk Pilihan Kami
            </h2>
          </RevealText>

          <RevealText delay={0.08} className="lg:col-span-5 space-y-3">
            <p className="text-sm sm:text-base text-[#3E5244] leading-relaxed">
              Stok tersinkron langsung dengan roastery Tanabrew. Pilih kategori produk lalu lanjutkan pemesanan ke WhatsApp.
            </p>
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
          </RevealText>
        </div>

        {!loading && !error && products.length > 0 && (
          <div
            role="tablist"
            aria-label="Filter kategori produk"
            className="flex flex-wrap items-center gap-2"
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
                  className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-colors border ${
                    active
                      ? "bg-[#00381E] text-white border-[#00381E]"
                      : "bg-white text-[#111A14] border-[#00381E]/20 hover:bg-[#DCEADF]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}

        {loading ? (
          <div className="space-y-4" aria-live="polite">
            <p className="text-sm font-semibold text-[#00512C]">
              Memuat daftar produk dan stok terbaru...
            </p>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#00381E]/10 bg-white overflow-hidden animate-pulse"
                >
                  <div className="aspect-square bg-[#DCEADF]/60" />
                  <div className="p-3.5 space-y-2.5">
                    <div className="h-4 w-3/4 rounded bg-[#DCEADF]" />
                    <div className="h-4 w-1/2 rounded bg-[#DCEADF]/70" />
                    <div className="h-9 w-full rounded-lg bg-[#DCEADF]" />
                  </div>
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
              <h3 className="text-lg font-bold text-[#111A14]">
                Katalog produk gagal dimuat
              </h3>
              <p className="text-sm text-[#3E5244]">
                {error} Periksa koneksi internet Anda lalu muat ulang, atau hubungi kami langsung lewat WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#00381E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#00512C]"
            >
              <RefreshCw size={16} />
              Muat Ulang Katalog
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-[#00381E]/25 bg-white p-10 text-center space-y-3 max-w-xl mx-auto">
            <Package size={32} className="mx-auto text-[#00512C]" />
            <h3 className="text-lg font-bold text-[#111A14]">
              {products.length === 0
                ? "Belum ada produk yang ditampilkan"
                : "Produk yang dicari tidak ditemukan"}
            </h3>
            <p className="text-sm text-[#3E5244]">
              {products.length === 0
                ? "Tim Tanabrew sedang memperbarui daftar produk website. Silakan hubungi WhatsApp kami untuk info stok terbaru."
                : "Coba ubah kata kunci pencarian atau pilih kategori Semua untuk melihat seluruh produk tersedia."}
            </p>
            {products.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("Semua");
                  setSearchQuery("");
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#00381E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#00512C]"
              >
                Tampilkan Semua Produk
              </button>
            )}
          </div>
        ) : selectedCategory === "Semua" ? (
          <div className="space-y-10">
            {groupedByCategory.map(([categoryName, categoryItems]) => (
              <div key={categoryName} className="space-y-4">
                <div className="flex items-baseline justify-between border-b border-[#00381E]/15 pb-2">
                  <h3 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight text-[#00381E]">
                    {categoryName}
                  </h3>
                  <span className="text-xs font-semibold text-[#3E5244]">
                    {categoryItems.length} produk
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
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
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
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
