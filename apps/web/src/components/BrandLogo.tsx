import React from "react";
import Link from "next/link";

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function HerSafeLinkMark({ size = 44, className = "" }: BrandMarkProps) {
  return (
    <img
      src="/logos/brand-emblem.png"
      alt="HerSafeLink emblem"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`object-contain shrink-0 ${className}`}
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
  size = 44,
  subtitle,
  textClassName = "text-[#2B084D]",
}: BrandLogoProps) {
  const isLightText = textClassName.includes("text-white");
  const primaryWordClass = isLightText ? "text-white" : "text-[#2B084D]";

  const content = (
    <span className="inline-flex items-center gap-3">
      <HerSafeLinkMark size={size} />
      <span className="flex flex-col">
        <span className={`text-xl sm:text-[22px] font-extrabold tracking-tight leading-tight ${textClassName}`}>
          <span className={primaryWordClass}>Her</span>
          <span className="text-[#F5187E]">Safe</span>
          <span className={primaryWordClass}>Link</span>
        </span>
        {subtitle && (
          <span className="hidden sm:inline-block text-xs font-medium tracking-wide text-neutral-600 -mt-0.5">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;
  return <Link href={href} className="inline-flex items-center focus:outline-none">{content}</Link>;
}
