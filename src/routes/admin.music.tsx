import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmButton, Field, MediaInput, MediaPreview, PageHeader, Section, TempBadge, btnDanger, btnPrimary } from "@/components/admin/AdminUI";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useContentStore } from "@/store/content-store";
import type { Music, Video } from "@/data/channel";

export const Route = createFileRoute("/admin/music")({
  head: () => ({ meta: [{ title: "Music Library — Admin" }, { name: "robots", content: "noindex" }] }),
  component: MusicLibrary,
});

function MusicLibrary() {
  const { raw } = useContentStore();
  return (
    <>
      <PageHeader title="Music Library" description="Background music for each memory. Nothing plays until you press play." />
      <div className="space-y-4">{raw.videos.map((v) => <TrackEditor key={v.id} video={v} />)}</div>
    </>
  );
}

function TrackEditor({ video }: { video: Video }) {
  const { dispatch } = useContentStore();
  const music: Music = video.music ?? { title: "", artist: "", src: "", enabled: false };
  const [title, setTitle] = useState(music.title);
  const [artist, setArtist] = useState(music.artist ?? "");
  useEffect(() => { setTitle(music.title); setArtist(music.artist ?? ""); }, [music.title, music.artist]);
  const save = (patch: Partial<Music>) => dispatch({ type: "updateMusic", videoId: video.id, music: { ...music, ...patch } });

  return (
    <Section
      title={video.category ?? video.title}
      actions={
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">{music.enabled ? "On" : "Off"}</span>
          <Switch aria-label={`Music for ${video.title}`} checked={music.enabled} disabled={!music.src} onCheckedChange={(c) => { save({ enabled: c }); toast.success(c ? "Music turned on" : "Music turned off"); }} />
        </label>
      }
    >
      <div className="grid gap-5 md:grid-cols-2">
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); save({ title, artist }); toast.success("Track details saved"); }}>
          <Field label="Track title"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Artist"><Input value={artist} onChange={(e) => setArtist(e.target.value)} /></Field>
          <button type="submit" className={btnPrimary}>Save details</button>
        </form>
        <div className="space-y-3">
          <div className="flex items-center gap-2"><p className="text-sm font-medium">Audio</p><TempBadge src={music.src} /></div>
          {music.src ? <MediaPreview src={music.src} kind="audio" /> : <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">No track — upload one or paste a link.</p>}
          <MediaInput accept="audio" label={music.src ? "Replace track" : "Upload track"} onChange={(src) => save({ src, enabled: true, title: title || "Untitled track" })} />
          <div className="flex flex-wrap gap-2">
            {music.src && (
              <ConfirmButton className={btnDanger} icon={<Trash2 className="h-4 w-4" />} label="Remove track" title="Remove this track?" description="This memory will have no background music."
                onConfirm={() => { dispatch({ type: "updateMusic", videoId: video.id, music: undefined }); toast.success("Track removed"); }} />
            )}
            <ConfirmButton label="Use original" title="Restore the original track?" description="The placeholder track comes back for this memory."
              onConfirm={() => { dispatch({ type: "resetMusic", videoId: video.id }); toast.success("Original track restored"); }} />
          </div>
        </div>
      </div>
    </Section>
  );
}
