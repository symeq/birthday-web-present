import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { EllipsisVertical } from "lucide-react";
import type { Video } from "@/data/channel";
import { formatCount, formatDuration, timeAgo } from "@/lib/format";

export function VideoCard({ video }: { video: Video }) {
  return (
    <motion.div layout transition={{ duration: 0.25 }} className="group">
      <Link to="/watch/$videoId" params={{ videoId: video.id }} className="block">
        <div className="relative aspect-video overflow-hidden bg-muted sm:rounded-xl">
          <img src={video.thumbnailUrl} alt={video.title} loading="lazy" width={1280} height={720} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
          <span className="absolute bottom-1.5 right-1.5 rounded bg-overlay px-1 py-px text-xs font-medium">{formatDuration(video.durationSeconds)}</span>
        </div>
      </Link>
      <div className="mt-3 flex gap-2 px-3 sm:px-0">
        <div className="min-w-0 flex-1">
          <Link to="/watch/$videoId" params={{ videoId: video.id }}>
            <h3 className="line-clamp-2 text-base font-medium leading-snug">{video.title}</h3>
          </Link>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatCount(video.views)} view{video.views === 1 ? "" : "s"} · {timeAgo(video.uploadedAt)}
          </p>
        </div>
        <button type="button" aria-label="More actions" className="-mr-2 h-9 w-9 shrink-0 rounded-full opacity-100 hover:bg-chip lg:opacity-0 lg:group-hover:opacity-100">
          <EllipsisVertical className="mx-auto h-5 w-5" />
        </button>
      </div>
    </motion.div>
  );
}
