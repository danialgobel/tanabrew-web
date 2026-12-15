import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import {
  getOptimizedImageUrl,
  inferBrewCategory,
  type PublicProduct,
} from "@/lib/storeApi";

export interface SlideMiniCardItem {
  key: string;
  badge: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  to: string;
}

interface ScrollSlideMiniCardsProps {
  items: SlideMiniCardItem[];
  className?: string;
}

export function pickShowcaseProduct(
  products: PublicProduct[] = [],
  brew: "espresso" | "filter" | "other",
  excludeId?: string
): PublicProduct | undefined {
  const withImg = products.filter(
    (p) =>
      p.id !== excludeId &&
      Boolean(p.image_url) &&
      inferBrewCategory(p) === brew
  );
  const ready = withImg.find((p) => p.total_stok > 0);
  if (ready) return ready;
  if (withImg.length > 0) return withImg[0];

  const fallbackReady = products.find(
    (p) => p.id !== excludeId && Boolean(p.image_url) && p.total_stok > 0
  );
  return fallbackReady || products.find((p) => p.id !== excludeId && Boolean(p.image_url));
}

export function ScrollSlideMiniCards({
  items,
  className = "",
}: ScrollSlideMiniCardsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: "80px 0px 80px 0px", threshold: 0.05 }
    );

    observer.observe(el);
    const fallback = window.setTimeout(() => setVisible(true), 950);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  if (!items || items.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className={`overflow-hidden py-1 ${className}`}
    >
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
        {items.slice(0, 2).map((item, idx) => {
          const fromLeft = idx % 2 === 0;
          const hiddenTransform = fromLeft
            ? "translate3d(-28px, 10px, 0)"
            : "translate3d(28px, 10px, 0)";

          return (
            <Link
              key={item.key}
              to={item.to}
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translate3d(0, 0, 0)" : hiddenTransform,
                transition:
                  "transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 650ms ease-out",
                transitionDelay: `${idx * 110}ms`,
              }}
              className="group flex items-center gap-2.5 sm:gap-3.5 rounded-xl sm:rounded-2xl border border-[#00381E]/15 bg-white/95 p-2 sm:p-3 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.96] transition-shadow"
            >
              <div className="relative h-11 w-11 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-lg sm:rounded-xl bg-[#EAE5DC] border border-[#00381E]/10">
                {item.imageUrl ? (
                  <img
                    src={getOptimizedImageUrl(item.imageUrl, {
                      width: 240,
                      cropFill: true,
                      quality: "good",
                    })}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-[10px] font-bold text-[#00381E]/60">
                    1:1
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <span className="inline-block rounded bg-[#DCEADF] px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#00381E]">
                  {item.badge}
                </span>
                <p className="mt-0.5 text-xs sm:text-sm font-bold text-[#111A14] truncate group-hover:text-[#00512C] transition-colors">
                  {item.title}
                </p>
                <p className="hidden sm:block text-xs text-[#3E5244] truncate">
                  {item.subtitle}
                </p>
              </div>

              <ArrowRight
                size={15}
                className="shrink-0 text-[#3E5244] transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
