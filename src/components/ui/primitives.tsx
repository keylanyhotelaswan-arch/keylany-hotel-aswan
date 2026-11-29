import React from "react";

export function PharaonicDivider({
  centered = false,
}: {
  centered?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center gap-2 ${centered ? "justify-center" : ""}`}
    >
      <span className="h-px w-8 bg-gradient-to-r from-transparent to-gold-500" />
      <svg
        width="18"
        height="12"
        viewBox="0 0 18 12"
        className="text-gold-500 shrink-0"
        fill="none"
      >
        <path
          d="M9 1L14 6L9 11L4 6L9 1Z"
          stroke="currentColor"
          strokeWidth="1.4"
          fill="currentColor"
          fillOpacity="0.18"
        />
        <circle cx="1.5" cy="6" r="1.2" fill="#B84A27" />
        <circle cx="16.5" cy="6" r="1.2" fill="#B84A27" />
      </svg>
      <span className="h-px w-8 bg-gradient-to-l from-transparent to-gold-500" />
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  as = "h2",
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  as?: "h1" | "h2";
}) {
  const centered = align === "center";
  const HeadingTag = as;
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center space-y-2.5" : "max-w-2xl space-y-2.5"}>
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-600">
          {eyebrow}
        </p>
      )}
      <HeadingTag className="font-serif text-3xl font-semibold tracking-tight text-navy-900 sm:text-4xl">
        {title}
      </HeadingTag>
      <PharaonicDivider centered={centered} />
      {subtitle && (
        <p className="pt-1 text-base leading-relaxed text-slate-600">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function Badge({
  children,
  variant = "sand",
}: {
  children: React.ReactNode;
  variant?: "sand" | "gold" | "navy" | "success" | "warning" | "danger";
}) {
  const styles: Record<typeof variant, string> = {
    sand: "bg-sand-100 text-navy-900 border-sand-200",
    gold: "bg-gold-50 text-gold-700 border-gold-200",
    navy: "bg-navy-900 text-white border-navy-900",
    success: "bg-emerald-50 text-emerald-800 border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
    danger: "bg-rose-50 text-rose-800 border-rose-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[variant]}`}
    >
      {children}
    </span>
  );
}
