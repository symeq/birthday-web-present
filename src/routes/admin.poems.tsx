import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmButton, Field, PageHeader, Section, VideoPicker, btnPrimary } from "@/components/admin/AdminUI";
import { PoemBlock } from "@/components/watch/WatchParts";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useContentStore } from "@/store/content-store";
import { poemToText, textToPoemLines } from "@/store/content-reducer";
import { VIDEO_IDS, type MediaFrame } from "@/data/channel";

export const Route = createFileRoute("/admin/poems")({
  head: () => ({ meta: [{ title: "Poems & Captions — Admin" }, { name: "robots", content: "noindex" }] }),
  component: PoemsEditor,
});

function PoemsEditor() {
  const { raw, dispatch } = useContentStore();
  const [videoId, setVideoId] = useState<string>(VIDEO_IDS[0]);
  const video = raw.videos.find((v) => v.id === videoId);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  useEffect(() => {
    setTitle(video?.poem?.title ?? "");
    setText(video?.poem ? poemToText(video.poem) : "");
  }, [video?.poem, videoId]);
  if (!video) return null;

  return (
    <>
      <PageHeader title="Poems & Captions" description="Write each memory's poem and the words under every frame." />
      <VideoPicker value={videoId} onChange={setVideoId} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Section
          title="Poem"
          actions={<ConfirmButton label="Reset poem" title="Reset this poem?" description="The poem goes back to the original text." onConfirm={() => { dispatch({ type: "resetPoem", videoId }); toast.success("Poem reset"); }} />}
        >
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const poem = title.trim() ? { title: title.trim(), lines: textToPoemLines(text) } : { lines: textToPoemLines(text) };
            dispatch({ type: "updatePoem", videoId, poem });
            toast.success("Poem saved");
          }}>
            <Field label="Poem title"><Input aria-label="Poem title" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
            <Field label="Poem text" hint="Each line stays on its own line. Leave an empty line between stanzas.">
              <Textarea aria-label="Poem text" rows={14} value={text} onChange={(e) => setText(e.target.value)} className="font-sans leading-7" />
            </Field>
            <button type="submit" className={btnPrimary}>Save poem</button>
          </form>
        </Section>
        <Section title="Live preview">
          <div className="-mx-4 -mt-6 sm:mx-0">
            <PoemBlock poem={title.trim() ? { title, lines: textToPoemLines(text) } : { lines: textToPoemLines(text) }} />
          </div>
        </Section>
      </div>

      <Section title="Frame captions" className="mt-5">
        <div className="space-y-4">
          {video.mediaFrames.length === 0 && <p className="text-sm text-muted-foreground">This memory has no frames yet.</p>}
          {video.mediaFrames.map((f, i) => <CaptionRow key={f.id} videoId={videoId} frame={f} index={i} />)}
        </div>
      </Section>
    </>
  );
}

function CaptionRow({ videoId, frame, index }: { videoId: string; frame: MediaFrame; index: number }) {
  const { dispatch, resolve } = useContentStore();
  const [caption, setCaption] = useState(frame.caption);
  const [desc, setDesc] = useState(frame.description ?? "");
  useEffect(() => { setCaption(frame.caption); setDesc(frame.description ?? ""); }, [frame]);
  const url = resolve(frame.src);

  return (
    <form
      className="grid gap-3 border-b pb-4 last:border-0 last:pb-0 sm:grid-cols-[96px_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        dispatch({ type: "updateFrame", videoId, frameId: frame.id, patch: desc ? { caption, description: desc } : { caption } });
        if (!desc && frame.description) dispatch({ type: "updateFrame", videoId, frameId: frame.id, patch: JSON.parse(JSON.stringify({ description: undefined })) as Partial<MediaFrame> });
        toast.success(`Frame ${index + 1} saved`);
      }}
    >
      <div className="aspect-video w-24 overflow-hidden rounded bg-muted">
        {url && frame.type === "image" && <img src={url} alt="" className="h-full w-full object-cover" />}
        {url && frame.type === "video" && <video src={url} preload="metadata" muted className="h-full w-full object-cover" />}
      </div>
      <Field label={`Caption ${index + 1}`}><Input value={caption} onChange={(e) => setCaption(e.target.value)} /></Field>
      <Field label="Description"><Input value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
      <button type="submit" className={btnPrimary}>Save</button>
    </form>
  );
}
