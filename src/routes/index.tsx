import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppShell } from "@/components/channel/AppShell";
import { ChannelHeader } from "@/components/channel/ChannelHeader";
import { ChannelTabs, type ChannelTab } from "@/components/channel/ChannelTabs";
import { SortChips } from "@/components/channel/SortChips";
import { VideoCard } from "@/components/channel/VideoCard";
import { channel as defaultChannel } from "@/data/channel";
import { useContent } from "@/store/content-store";
import { sortVideos, type SortMode } from "@/lib/format";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${defaultChannel.name} — ${defaultChannel.siteName}` },
      { name: "description", content: defaultChannel.description },
      { property: "og:title", content: `${defaultChannel.name} — ${defaultChannel.siteName}` },
      { property: "og:description", content: defaultChannel.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChannelPage,
});

function ChannelPage() {
  const { channel, videos } = useContent();
  const [tab, setTab] = useState<ChannelTab>("Videos");
  const [sort, setSort] = useState<SortMode>("latest");
  const sorted = useMemo(() => sortVideos(videos, sort), [sort, videos]);

  return (
    <AppShell>
      <div className="mx-auto max-w-[1284px] sm:px-6 lg:px-8">
        <ChannelHeader channel={channel} videoCount={videos.length} />
        <ChannelTabs active={tab} onChange={setTab} />
        {tab === "Videos" ? (
          <div className="mt-4 sm:mt-6">
            <SortChips value={sort} onChange={setSort} />
            <motion.div layout className="mt-4 grid grid-cols-1 gap-y-8 sm:mt-6 sm:grid-cols-2 sm:gap-x-4 sm:gap-y-10 lg:grid-cols-3">
              <AnimatePresence>
                {sorted.map((v) => <VideoCard key={v.id} video={v} />)}
              </AnimatePresence>
            </motion.div>
          </div>
        ) : (
          <div className="py-20 text-center text-muted-foreground">
            <p className="text-base">This channel doesn't have any {tab.toLowerCase()} content yet.</p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
