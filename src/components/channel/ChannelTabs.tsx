import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export const channelTabs = ["Home", "Videos", "Live", "Playlists", "Posts", "Store"] as const;
export type ChannelTab = (typeof channelTabs)[number];

export function ChannelTabs({ active, onChange }: { active: ChannelTab; onChange: (t: ChannelTab) => void }) {
  return (
    <div className="mt-2 border-b sm:mt-4">
      <div className="flex items-center overflow-x-auto px-2 [scrollbar-width:none] sm:px-0">
        {channelTabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onChange(t)}
            className={cn(
              "relative h-12 shrink-0 px-3 text-base font-medium sm:mr-3 sm:px-0",
              active === t ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t}
            {active === t && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground" />}
          </button>
        ))}
        <button type="button" aria-label="Search channel" className="ml-2 hidden shrink-0 rounded-full p-2 text-muted-foreground hover:bg-chip sm:block">
          <Search className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
