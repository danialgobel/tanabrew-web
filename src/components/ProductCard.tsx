import { memo, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import {
  formatRupiah,
  getProductStartingPrice,
  getProductWeightSummary,
  inferBrewCategory,
  isCoffeeBeanProduct,
  type PublicProduct,
} from "@/lib/storeApi";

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
  const inView = useInView(cardRef, { once: true, amount: 0.02 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (inView) setVisible(true);
  }, [inView]);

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

  return (
    <article ref={cardRef} className="flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{
          duration: 1.05,
          delay: Math.min((index % 4) * 0.1, 0.3),
          ease: [0.22, 1, 0.36, 1],
        }}
        className={`group flex flex-1 flex-col ${outOfStock ? "opacity-75" : ""}`}
      >
        <Link
          to={`/produk/${product.id}`}
          className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#EAE5DC] block"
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
              <span className="mt-1.5 text-[10px] text-[#3E5244]/70">Lihat detail</span>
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
              Habis
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col pt-3 space-y-1.5">
          <Link to={`/produk/${product.id}`} className="block">
            <h3 className="font-display text-base sm:text-lg font-normal text-[#111A14] leading-snug line-clamp-2 group-hover:text-[#00512C] transition-colors">
              {product.nama_barang}
            </h3>
          </Link>

          <p className="text-xs text-[#3E5244] line-clamp-1">{originLine}</p>

          {notesList.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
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

          <div className="mt-auto pt-2.5 border-t border-[#00381E]/10 flex items-baseline justify-between gap-2">
            <div className="min-w-0">
              <span className="text-sm sm:text-base font-semibold tabular-nums text-[#111A14]">
                {hasMultiplePrices ? `Mulai ${formatRupiah(displayPrice)}` : formatRupiah(displayPrice)}
              </span>
              {weightSummary && (
                <span className="block sm:inline sm:ml-1.5 text-[11px] text-[#3E5244]">
                  {weightSummary}
                </span>
              )}
            </div>

            {outOfStock ? (
              <span className="text-[11px] font-medium text-red-700 shrink-0">Habis</span>
            ) : isCoffee && (product.web_variants?.length ?? 0) > 0 ? (
              <Link
                to={`/produk/${product.id}`}
                className="text-xs font-semibold text-[#00381E] hover:underline shrink-0"
              >
                Pilih Ukuran
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => onQuickAdd(product)}
                className="text-xs font-semibold text-[#00381E] hover:underline active:scale-95 transition-transform shrink-0"
              >
                + Pesan
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </article>
  );
});
