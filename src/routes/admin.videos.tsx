import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { ConfirmButton, Field, ImageField, PageHeader, btnGhost, btnPrimary } from "@/components/admin/AdminUI";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useContentStore } from "@/store/content-store";
import { videos as originals, type Video } from "@/data/channel";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/videos")({
  head: () => ({ meta: [{ title: "Video Management — Admin" }, { name: "robots", content: "noindex" }] }),
  component: VideoManager,
});

export function parseDuration(text: string): number | null {
  const parts = text.trim().split(":").map((p) => Number(p));
  if (!parts.length || parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

function VideoManager() {
  const { raw, content, dispatch } = useContentStore();
  const [open, setOpen] = useState<string | null>(raw.videos[0]?.id ?? null);

  return (
    <>
      <PageHeader
        title="Video Management"
        description="Your channel always has exactly four memories. Edit their details and order here."
        actions={<ConfirmButton label="Reset videos" title="Reset video details?" description="Titles, descriptions, thumbnails, stats and order go back to the originals. Frames, poems and music are kept." onConfirm={() => { dispatch({ type: "reset", section: "videos" }); toast.success("Video details reset"); }} />}
      />
      <div className="space-y-3">
        {raw.videos.map((v, i) => {
          const shown = content.videos.find((x) => x.id === v.id);
          return (
            <div key={v.id} className="rounded-xl border bg-card">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3">
                <button type="button" onClick={() => setOpen(open === v.id ? null : v.id)} className="flex min-w-0 items-center gap-3 text-left">
                  {shown?.thumbnailUrl ? <img src={shown.thumbnailUrl} alt="" className="h-12 w-20 shrink-0 rounded-md object-cover" /> : <div className="h-12 w-20 shrink-0 rounded-md bg-muted" />}
                  <div className="min-w-0">
                    <p className="truncate font-medium">{v.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{v.category} · {formatDuration(v.durationSeconds)} · {v.mediaFrames.length} frames</p>
                  </div>
                  <ChevronDown className={cn("ml-auto h-4 w-4 shrink-0 transition-transform", open === v.id && "rotate-180")} />
                </button>
                <div className="flex shrink-0">
                  <button type="button" aria-label={`Move ${v.title} up`} disabled={i === 0} onClick={() => dispatch({ type: "moveVideo", id: v.id, delta: -1 })} className={btnGhost}><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" aria-label={`Move ${v.title} down`} disabled={i === raw.videos.length - 1} onClick={() => dispatch({ type: "moveVideo", id: v.id, delta: 1 })} className={btnGhost}><ArrowDown className="h-4 w-4" /></button>
                </div>
              </div>
              {open === v.id && <VideoForm video={v} />}
            </div>
          );
        })}
      </div>
    </>
  );
}

function VideoForm({ video }: { video: Video }) {
  const { dispatch } = useContentStore();
  const original = originals.find((o) => o.id === video.id);
  const init = () => ({ title: video.title, category: video.category ?? "", description: video.description, duration: formatDuration(video.durationSeconds), views: String(video.views), uploadedAt: video.uploadedAt });
  const [f, setF] = useState(init);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setF(init()), [video]);

  return (
    <div className="grid gap-6 border-t p-4 md:grid-cols-[minmax(0,1fr)_260px]">
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const secs = parseDuration(f.duration);
          if (secs == null) { toast.error("Duration should look like 12:34"); return; }
          dispatch({ type: "updateVideo", id: video.id, patch: { title: f.title, category: f.category, description: f.description, durationSeconds: secs, views: Math.max(0, Math.floor(Number(f.views) || 0)), uploadedAt: f.uploadedAt } });
          toast.success("Video saved");
        }}
      >
        <div className="sm:col-span-2"><Field label="Title"><Input aria-label="Video title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field></div>
        <Field label="Category"><Input value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} /></Field>
        <Field label="Duration (mm:ss)"><Input value={f.duration} onChange={(e) => setF({ ...f, duration: e.target.value })} /></Field>
        <Field label="Views"><Input type="number" min={0} value={f.views} onChange={(e) => setF({ ...f, views: e.target.value })} /></Field>
        <Field label="Upload date"><Input type="date" value={f.uploadedAt} onChange={(e) => setF({ ...f, uploadedAt: e.target.value })} /></Field>
        <div className="sm:col-span-2"><Field label="Description"><Textarea rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field></div>
        <p className="text-xs text-muted-foreground sm:col-span-2">Memory ID: <code>{video.id}</code> (fixed)</p>
        <div><button type="submit" className={btnPrimary}>Save video</button></div>
      </form>
      <ImageField label="Thumbnail" wide src={video.thumbnailUrl} defaultSrc={original?.thumbnailUrl ?? ""} onChange={(s) => dispatch({ type: "updateVideo", id: video.id, patch: { thumbnailUrl: s } })} />
    </div>
  );
}
