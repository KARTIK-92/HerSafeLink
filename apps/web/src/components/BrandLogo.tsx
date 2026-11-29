import React from "react";
import Link from "next/link";

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function HerSafeLinkMark({ size = 32, className = "" }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hsl-mark-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B1221" />
          <stop offset="100%" stopColor="#131F38" />
        </linearGradient>
        <linearGradient id="hsl-mark-teal" x1="33" y1="22" x2="48" y2="51" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#hsl-mark-bg)" />
      <path
        d="M26.5 48C19.2 43 16.5 35.8 16.5 27.5V21.5L32 14.5L39.5 18"
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M47.5 22.5V28C47.5 37.5 42.8 45 33.8 50.2"
        stroke="url(#hsl-mark-teal)"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="31.5" r="8.2" stroke="#FB7185" strokeOpacity="0.38" strokeWidth="2" />
      <circle cx="32" cy="31.5" r="4" fill="#FB7185" />
    </svg>
  );
}

interface BrandLogoProps {
  href?: string;
  size?: number;
  subtitle?: string;
  textClassName?: string;
}

export function BrandLogo({
  href = "/",
  size = 32,
  subtitle,
  textClassName = "text-neutral-950",
}: BrandLogoProps) {
  const content = (
    <span className="inline-flex items-center gap-2.5">
      <HerSafeLinkMark size={size} className="shrink-0 shadow-sm rounded-lg" />
      <span className="flex flex-col">
        <span className={`text-base font-bold tracking-tight ${textClassName}`}>
          HerSafeLink
        </span>
        {subtitle && (
          <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-wider text-neutral-400 -mt-0.5">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;
  return <Link href={href}>{content}</Link>;
}
