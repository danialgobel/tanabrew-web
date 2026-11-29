import { useEffect, useRef, type ReactNode } from "react";

interface RevealTextProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Zero-re-render GPU reveal using IntersectionObserver with +120px bottom margin
 * so elements are already gliding into place before entering the visible fold.
 */
export function RevealText({ children, className = "", delay = 0 }: RevealTextProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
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

    // Failsafe so content is never stuck hidden
    const fallback = window.setTimeout(() => {
      el.classList.add("is-visible");
    }, 900);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={delay > 0 ? { transitionDelay: `${Math.round(delay * 1000)}ms` } : undefined}
      className={`reveal-block pb-1 ${className}`}
    >
      {children}
    </div>
  );
}
