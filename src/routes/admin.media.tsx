import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmButton, Field, MediaInput, MediaPreview, PageHeader, Section, TempBadge, VideoPicker, btnDanger, btnGhost, btnPrimary } from "@/components/admin/AdminUI";
import { Input } from "@/components/ui/input";
import { useContentStore } from "@/store/content-store";
import { videos as originals, VIDEO_IDS, type MediaFrame } from "@/data/channel";

export const Route = createFileRoute("/admin/media")({
  head: () => ({ meta: [{ title: "Media Library — Admin" }, { name: "robots", content: "noindex" }] }),
  component: MediaLibrary,
});

const newId = () => `fr-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function MediaLibrary() {
  const { raw, dispatch } = useContentStore();
  const [videoId, setVideoId] = useState<string>(VIDEO_IDS[0]);
  const video = raw.videos.find((v) => v.id === videoId);
  const originalCount = originals.find((o) => o.id === videoId)?.mediaFrames.length ?? 0;
  if (!video) return null;

  return (
    <>
      <PageHeader title="Media Library" description="Photos and clips for each memory, in the order they play." />
      <VideoPicker value={videoId} onChange={setVideoId} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{video.mediaFrames.length} frame{video.mediaFrames.length === 1 ? "" : "s"} · original has {originalCount}</p>
        <ConfirmButton
          label={`Restore original ${originalCount} frames`}
          title="Restore original frames?"
          description="Your frame changes for this memory are replaced with the original frames. Uploaded files for removed frames are deleted."
          onConfirm={() => { dispatch({ type: "resetFrames", videoId }); toast.success("Original frames restored"); }}
        />
      </div>

      <div className="space-y-3">
        {video.mediaFrames.length === 0 && <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No frames yet — add a photo or clip below.</p>}
        {video.mediaFrames.map((f, i) => (
          <FrameRow key={f.id} videoId={videoId} frame={f} index={i} total={video.mediaFrames.length} />
        ))}
      </div>

      <Section title="Add a frame" className="mt-5">
        <MediaInput accept="media" label="Upload photo or video" onChange={(src, kind) => {
          dispatch({ type: "addFrame", videoId, frame: { id: newId(), type: kind === "video" ? "video" : "image", src, caption: "New moment" } });
        }} />
        <p className="mt-2 text-xs text-muted-foreground"><Plus className="mr-1 inline h-3 w-3" />New frames are added at the end. Uploaded photos stay in this browser; uploaded videos last until the page is closed (until Phase 4).</p>
      </Section>
    </>
  );
}

function FrameRow({ videoId, frame, index, total }: { videoId: string; frame: MediaFrame; index: number; total: number }) {
  const { dispatch } = useContentStore();
  const [f, setF] = useState({ caption: frame.caption, date: frame.date ?? "", description: frame.description ?? "" });
  useEffect(() => setF({ caption: frame.caption, date: frame.date ?? "", description: frame.description ?? "" }), [frame]);

  return (
    <div className="grid gap-4 rounded-xl border bg-card p-3 md:grid-cols-[240px_minmax(0,1fr)]">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">Frame {index + 1} · {frame.type === "video" ? "Video" : "Photo"}</span>
          <TempBadge src={frame.src} />
        </div>
        <MediaPreview src={frame.src} kind={frame.type} />
        <details className="text-sm">
          <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Replace media</summary>
          <div className="mt-2">
            <MediaInput accept="media" label="Upload" onChange={(src, kind) => {
              dispatch({ type: "updateFrame", videoId, frameId: frame.id, patch: { src, type: kind === "video" ? "video" : "image" } });
            }} />
          </div>
        </details>
      </div>
      <form
        className="grid content-start gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const patch: Partial<MediaFrame> = { caption: f.caption };
          patch.date = f.date || undefined;
          patch.description = f.description || undefined;
          dispatch({ type: "updateFrame", videoId, frameId: frame.id, patch: JSON.parse(JSON.stringify(patch)) as Partial<MediaFrame> });
          toast.success("Frame saved");
        }}
      >
        <Field label="Caption"><Input aria-label={`Caption ${index + 1}`} value={f.caption} onChange={(e) => setF({ ...f, caption: e.target.value })} /></Field>
        <Field label="Date (optional)"><Input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        <div className="sm:col-span-2"><Field label="Description (optional)"><Input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field></div>
        <div className="flex flex-wrap items-center gap-1 sm:col-span-2">
          <button type="submit" className={btnPrimary}>Save</button>
          <button type="button" aria-label={`Move frame ${index + 1} up`} disabled={index === 0} onClick={() => dispatch({ type: "moveFrame", videoId, frameId: frame.id, delta: -1 })} className={btnGhost}><ArrowUp className="h-4 w-4" /></button>
          <button type="button" aria-label={`Move frame ${index + 1} down`} disabled={index === total - 1} onClick={() => dispatch({ type: "moveFrame", videoId, frameId: frame.id, delta: 1 })} className={btnGhost}><ArrowDown className="h-4 w-4" /></button>
          <ConfirmButton
            className={btnDanger}
            icon={<Trash2 className="h-4 w-4" />}
            label="Delete"
            title="Delete this frame?"
            description="It's removed from this memory. You can bring the originals back with Restore."
            onConfirm={() => { dispatch({ type: "removeFrame", videoId, frameId: frame.id }); toast.success("Frame deleted"); }}
          />
        </div>
      </form>
    </div>
  );
}
