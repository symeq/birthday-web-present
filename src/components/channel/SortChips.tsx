import type { SortMode } from "@/lib/format";
import { cn } from "@/lib/utils";

const options: { value: SortMode; label: string }[] = [
  { value: "latest", label: "Latest" },
  { value: "popular", label: "Popular" },
  { value: "oldest", label: "Oldest" },
];

export function SortChips({ value, onChange }: { value: SortMode; onChange: (v: SortMode) => void }) {
  return (
    <div className="flex gap-3 px-4 sm:px-0">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "h-8 rounded-lg px-3 text-sm font-medium transition-colors",
            value === o.value ? "bg-primary text-primary-foreground" : "bg-chip hover:bg-chip-hover",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
