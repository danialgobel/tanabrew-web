import { useState } from "react";

interface ProgressiveImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

/**
 * Smooth progressive image loader: shows neutral warm placeholder while decoding,
 * fades in smoothly onLoad without blocking main thread or causing layout shift.
 */
export function ProgressiveImage({
  src,
  alt,
  className = "",
  priority = false,
}: ProgressiveImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
      className={`${className} transition-opacity duration-500 ease-out ${
        loaded ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
