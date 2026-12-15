"use client";

import { useCurrency } from "@/hooks/use-currency";
import type { PriceTier } from "@/lib/course-types";
import { cn } from "@/lib/utils";

interface PriceDisplayProps {
  price: PriceTier;
  className?: string;
  showPeriod?: boolean;
  period?: "mo" | "yr";
  /**
   * Plain text after the amount, such as "/month". Kept in here so it never
   * shows on its own while the currency is still loading.
   */
  suffix?: string;
}

export function PriceDisplay({
  price,
  className,
  showPeriod = true,
  period = "mo",
  suffix,
}: PriceDisplayProps) {
  const { currency, symbol, isLoading } = useCurrency();

  const amount = currency === "NGN" ? price.ngn : price.usd;

  if (isLoading) {
    return (
      <span className={cn("animate-pulse bg-slate-200 rounded h-8 w-24 inline-block", className)}>
        <span className="sr-only">Loading price</span>
      </span>
    );
  }

  const figure = (
    <span className={cn("font-black", className)}>
      {symbol}
      {amount.toLocaleString()}
      {showPeriod && <span className="text-sm font-medium text-slate-500 ml-1">/{period}</span>}
    </span>
  );
  return suffix ? (
    <>
      {figure}
      {suffix}
    </>
  ) : (
    figure
  );
}
