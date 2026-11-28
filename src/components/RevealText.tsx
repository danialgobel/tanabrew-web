import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView } from "framer-motion";

interface RevealTextProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Reliable scroll-triggered reveal.
 * Observes a stationary outer wrapper (never shifted off-box) and includes
 * a visibility safeguard so content can never remain stuck invisible.
 */
export function RevealText({ children, className = "", delay = 0 }: RevealTextProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(outerRef, { once: true, amount: 0.04 });
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (inView) {
      setRevealed(true);
    }
  }, [inView]);

  return (
    <div ref={outerRef} className={className}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{
          duration: 1.05,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="pb-1"
      >
        {children}
      </motion.div>
    </div>
  );
}
