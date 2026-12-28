import { cn } from "@/lib/utils";

interface AdSlotProps {
  variant: "in-content" | "sidebar" | "leaderboard";
  label?: string;
  className?: string;
}

const SIZES: Record<AdSlotProps["variant"], string> = {
  "in-content": "min-h-[250px]",
  sidebar: "min-h-[600px]",
  leaderboard: "min-h-[90px]",
};

export function AdSlot({ variant, label = "Advertisement", className }: AdSlotProps) {
  return (
    <div
      className={cn(
        "my-8 w-full rounded-2xl border border-dashed border-stone-200 bg-stone-50/60 flex flex-col items-center justify-center text-center px-6 py-8",
        SIZES[variant],
        className,
      )}
      data-ad-slot={variant}
      aria-label={label}
    >
      <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-stone-400">
        {label}
      </span>
      <p className="text-xs text-stone-400 mt-2">
        Ad slot · {variant}
      </p>
      <p className="text-[10px] text-stone-300 mt-1">
        (Reserve real estate now — wire to your ad network later)
      </p>
    </div>
  );
}
