import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import type { MediaFrame, Poem, Video } from "@/data/channel";
import { formatCount, formatDuration, timeAgo } from "@/lib/format";

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function FrameCaption({ frame }: { frame: MediaFrame }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div key={frame.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="px-4 pt-3 sm:px-0">
        <p className="text-base font-medium" data-testid="frame-caption">{frame.caption}</p>
        {(frame.date || frame.description) && (
          <p className="mt-0.5 text-sm text-muted-foreground">
            {frame.date && <span>{fmtDate(frame.date)}</span>}
            {frame.date && frame.description && " · "}
            {frame.description}
          </p>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

export function CompletionNote({ next }: { next?: Video | undefined }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-4 mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-3 text-sm text-muted-foreground sm:mx-0">
      <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" />You've reached the end of this memory.</span>
      <span className="flex gap-3">
        <Link to="/" className="font-medium text-foreground hover:underline">Back to channel</Link>
        {next && (
          <Link to="/watch/$videoId" params={{ videoId: next.id }} className="inline-flex items-center gap-1 font-medium text-foreground hover:underline">
            Next memory <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </span>
    </motion.div>
  );
}

export function VideoDetails({ video, avatarUrl, channelName }: { video: Video; avatarUrl: string; channelName: string }) {
  return (
    <div className="px-4 sm:px-0">
      {video.category && <p className="mt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">{video.category}</p>}
      <h1 className="mt-1 text-xl font-bold leading-snug sm:text-2xl">{video.title}</h1>
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <img src={avatarUrl} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
          <p className="truncate font-medium">{channelName}</p>
        </div>
        <Link to="/" className="inline-flex h-9 items-center gap-2 rounded-full bg-chip px-4 text-sm font-medium hover:bg-chip-hover">
          <ArrowLeft className="h-4 w-4" /><span className="hidden sm:inline">Back to channel</span><span className="sm:hidden">Channel</span>
        </Link>
      </div>
      <div className="mt-3 rounded-xl bg-chip p-3 text-sm">
        <p className="font-medium">{formatCount(video.views)} view{video.views === 1 ? "" : "s"} · {timeAgo(video.uploadedAt)} · {video.mediaFrames.length} moments</p>
        <p className="mt-1 whitespace-pre-line">{video.description}</p>
      </div>
    </div>
  );
}

export function PoemBlock({ poem }: { poem: Poem }) {
  return (
    <section className="mx-4 mt-6 border-t pt-6 sm:mx-0">
      <h2 className="text-lg font-bold">{poem.title ?? "A poem"}</h2>
      <div className="mt-4 space-y-1 text-base leading-8 sm:text-[17px]">
        {poem.lines.map((l, i) => (l === "" ? <div key={i} className="h-4" /> : <p key={i}>{l}</p>))}
      </div>
    </section>
  );
}

export function UpNextList({ items }: { items: Video[] }) {
  return (
    <div>
      <h2 className="mb-3 px-4 text-base font-bold sm:px-0">Up next</h2>
      <div className="flex flex-col gap-3 px-4 sm:px-0">
        {items.map((v) => (
          <Link key={v.id} to="/watch/$videoId" params={{ videoId: v.id }} className="group grid grid-cols-[168px_minmax(0,1fr)] gap-2">
            <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
              <img src={v.thumbnailUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
              <span className="absolute bottom-1 right-1 rounded bg-overlay px-1 text-xs font-medium">{formatDuration(v.durationSeconds)}</span>
            </div>
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-medium leading-5">{v.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{v.category}</p>
              <p className="text-xs text-muted-foreground">{formatCount(v.views)} views · {timeAgo(v.uploadedAt)}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
