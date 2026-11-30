import React from "react";
import Link from "next/link";

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function HerSafeLinkMark({ size = 34, className = "" }: BrandMarkProps) {
  return (
    <img
      src="/logos/brand-emblem.png"
      alt="HerSafeLink emblem"
      width={size}
      height={size}
      className={`object-contain ${className}`}
    />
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
  size = 36,
  subtitle,
  textClassName = "text-[#2B084D]",
}: BrandLogoProps) {
  const isLightText = textClassName.includes("text-white");
  const primaryWordClass = isLightText ? "text-white" : "text-[#2B084D]";

  const content = (
    <span className="inline-flex items-center gap-2.5">
      <HerSafeLinkMark size={size} className="shrink-0" />
      <span className="flex flex-col">
        <span className={`text-base font-extrabold tracking-tight leading-tight ${textClassName}`}>
          <span className={primaryWordClass}>Her</span>
          <span className="text-[#F5187E]">Safe</span>
          <span className={primaryWordClass}>Link</span>
          <sup className="ml-0.5 text-[9px] font-semibold opacity-70">TM</sup>
        </span>
        {subtitle && (
          <span className="hidden sm:inline-block text-[10px] font-medium tracking-wide text-neutral-500 -mt-0.5">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;
  return <Link href={href}>{content}</Link>;
}
