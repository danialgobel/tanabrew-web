import { memo, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  formatRupiah,
  getOptimizedImageUrl,
  getProductStartingPrice,
  getProductWeightSummary,
  inferBrewCategory,
  isCoffeeBeanProduct,
  type PublicProduct,
} from "@/lib/storeApi";
import { useLanguage } from "@/lib/i18n";
import { ProgressiveImage } from "@/components/ProgressiveImage";

interface ProductCardProps {
  product: PublicProduct;
  index: number;
  onQuickAdd: (product: PublicProduct) => void;
}

export const ProductCard = memo(function ProductCard({
  product,
  index,
  onQuickAdd,
}: ProductCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add("is-visible");
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: "120px 0px 120px 0px", threshold: 0.01 }
    );

    observer.observe(el);
    const fallback = window.setTimeout(() => {
      el.classList.add("is-visible");
    }, 800);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  const outOfStock = product.total_stok <= 0;
  const isCoffee = isCoffeeBeanProduct(product);
  const brewCat = inferBrewCategory(product);
  const weightSummary = getProductWeightSummary(product);
  const displayPrice = getProductStartingPrice(product);
  const hasMultiplePrices = (product.web_variants?.length ?? 0) > 1;

  const badgeParts: string[] = [];
  if (weightSummary) badgeParts.push(weightSummary.toUpperCase());
  if (brewCat === "espresso") badgeParts.push("ESPRESSO");
  else if (brewCat === "filter") badgeParts.push("FILTER");
  const topBadge = badgeParts.join(" · ");

  const notesList = product.tasting_notes
    ? product.tasting_notes
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean)
        .slice(0, 3)
    : [];

  const originLine =
    [product.origin_region, product.coffee_process].filter(Boolean).join(" · ") ||
    (isCoffee ? "Roastery Tanabrew" : product.kategori);

  const staggerMs = Math.min((index % 4) * 90, 270);

  return (
    <article
      ref={cardRef}
      style={{ transitionDelay: `${staggerMs}ms` }}
      className={`reveal-block group flex h-full flex-col rounded-2xl border border-[#00381E]/10 bg-white/95 p-2 sm:p-2.5 shadow-sm hover:shadow-md transition-all duration-200 active:scale-[0.97] ${outOfStock ? "opacity-75" : ""}`}
    >
      <Link
        to={`/produk/${product.id}`}
        className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#EAE5DC] block shrink-0"
      >
        {product.image_url ? (
          <ProgressiveImage
            src={getOptimizedImageUrl(product.image_url, { width: 520, cropFill: true, quality: "good" })}
            alt={product.nama_barang}
            priority={index < 4}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center transition-transform duration-700 ease-out group-hover:scale-[1.03]">
            <p className="font-display text-sm sm:text-base font-normal text-[#00381E]/85 leading-snug line-clamp-3">
              {product.nama_barang}
            </p>
            <span className="mt-1.5 text-[10px] text-[#3E5244]/70">{t("Lihat detail", "View details")}</span>
          </div>
        )}

        {topBadge && (
          <span
            className={`absolute top-2.5 left-2.5 rounded px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${
              brewCat === "espresso"
                ? "bg-[#111A14] text-[#D98A2B]"
                : "bg-white/95 text-[#3E5244]"
            }`}
          >
            {topBadge}
          </span>
        )}

        {outOfStock && (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-semibold text-white">
            {t("Habis", "Sold Out")}
          </span>
        )}
      </Link>

      {/* Aligned body so all bottom price borders line up cleanly across rows */}
      <div className="flex flex-1 flex-col pt-3">
        <Link to={`/produk/${product.id}`} className="block min-h-[2.75rem]">
          <h3 className="font-display text-base sm:text-lg font-normal text-[#111A14] leading-snug line-clamp-2 group-hover:text-[#00512C] transition-colors">
            {product.nama_barang}
          </h3>
        </Link>

        <p className="mt-1 text-xs text-[#3E5244] line-clamp-1">{originLine}</p>

        <div className="mt-1.5 flex-1">
          {notesList.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {notesList.map((note) => (
                <span
                  key={note}
                  className="rounded-full border border-[#00381E]/15 bg-white px-2 py-0.5 text-[10px] text-[#3E5244]"
                >
                  {note}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#00381E]/10 flex items-baseline justify-between gap-2">
          <div className="min-w-0">
            <span className="text-sm sm:text-base font-semibold tabular-nums text-[#111A14]">
              {hasMultiplePrices ? `${t("Mulai", "From")} ${formatRupiah(displayPrice)}` : formatRupiah(displayPrice)}
            </span>
            {weightSummary && (
              <span className="block sm:inline sm:ml-1.5 text-[11px] text-[#3E5244]">
                {weightSummary}
              </span>
            )}
          </div>

          {outOfStock ? (
            <span className="text-[11px] font-medium text-red-700 shrink-0">{t("Habis", "Sold Out")}</span>
          ) : isCoffee && (product.web_variants?.length ?? 0) > 0 ? (
            <Link
              to={`/produk/${product.id}`}
              className="text-xs font-semibold text-[#00381E] hover:underline shrink-0"
            >
              {t("Pilih Ukuran", "Options")}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onQuickAdd(product)}
              className="text-xs font-semibold text-[#00381E] hover:underline active:scale-95 transition-transform shrink-0"
            >
              {t("+ Pesan", "+ Add")}
            </button>
          )}
        </div>
      </div>
    </article>
  );
});
