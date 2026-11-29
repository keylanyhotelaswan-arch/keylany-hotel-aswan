"use client";

import React, { useEffect, useRef, useState } from "react";

export function ScrollReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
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
      { threshold: 0.01, rootMargin: "120px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-up ${visible ? "is-visible" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Displays authentic, unaltered hotel photography with GPU-accelerated hover
 * transitions and native lazy-loading without continuous shimmer repaints.
 */
export function AuthenticHotelImage({
  src,
  alt,
  className = "",
  zoomOnHover = false,
  priority = false,
  width,
  height,
}: {
  src: string;
  alt: string;
  className?: string;
  zoomOnHover?: boolean;
  priority?: boolean;
  width?: number;
  height?: number;
}) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-sand-100">
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={`h-full w-full object-cover object-center ${
          zoomOnHover
            ? "transition-transform duration-200 ease-out group-hover:scale-[1.03]"
            : ""
        } ${className}`}
      />
    </div>
  );
}
