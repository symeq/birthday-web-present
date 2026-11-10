import { createFileRoute, Link } from "@tanstack/react-router";
import { Film, Images, UserRound, AlertTriangle } from "lucide-react";
import { PageHeader, Section, ConfirmButton, btnSecondary } from "@/components/admin/AdminUI";
import { useContentStore } from "@/store/content-store";
import { isExpired } from "@/lib/media-store";
import { collectSrcs } from "@/store/content-reducer";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Overview — Admin" }, { name: "robots", content: "noindex" }] }),
  component: Overview,
});

function Overview() {
  const { content, raw, dispatch } = useContentStore();
  const frames = content.videos.flatMap((v) => v.mediaFrames);
  const stats = [
    { label: "Videos", value: content.videos.length },
    { label: "Media frames", value: frames.length },
    { label: "Photos", value: frames.filter((f) => f.type === "image").length },
    { label: "Video clips", value: frames.filter((f) => f.type === "video").length },
    { label: "Poems", value: content.videos.filter((v) => v.poem && v.poem.lines.some((l) => l.trim())).length },
    { label: "Music tracks", value: content.videos.filter((v) => v.music?.src).length },
  ];
  const expired = collectSrcs(raw).filter(isExpired).length;

  return (
    <>
      <PageHeader title="Overview" description="Everything on your birthday channel at a glance." />
      {expired > 0 && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-destructive/50 p-4 text-sm">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
          <p>{expired} temporary file{expired > 1 ? "s" : ""} expired after a refresh. Open Media Library or Music Library and upload {expired > 1 ? "them" : "it"} again.</p>
        </div>
      )}
      <Section className="mb-5">
        <div className="flex items-center gap-4">
          {content.channel.avatarUrl ? <img src={content.channel.avatarUrl} alt="" className="h-16 w-16 shrink-0 rounded-full object-cover" /> : <div className="h-16 w-16 shrink-0 rounded-full bg-muted" />}
          <div className="min-w-0">
            <p className="truncate text-xl font-bold">{content.channel.name}</p>
            <p className="truncate text-sm text-muted-foreground">{content.channel.handle} · {content.channel.subscriberCount} subscriber{content.channel.subscriberCount === 1 ? "" : "s"}</p>
          </div>
        </div>
      </Section>
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border bg-card p-4">
            <p className="text-3xl font-bold">{s.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
      <Section title="Quick actions">
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/profile" className={btnSecondary}><UserRound className="h-4 w-4" />Edit profile</Link>
          <Link to="/admin/videos" className={btnSecondary}><Film className="h-4 w-4" />Edit videos</Link>
          <Link to="/admin/media" className={btnSecondary}><Images className="h-4 w-4" />Manage media</Link>
          <ConfirmButton
            label="Reset everything"
            title="Reset all content?"
            description="Profile, videos, frames, poems, music and settings all go back to the originals. Uploaded files are removed."
            onConfirm={() => { dispatch({ type: "reset", section: "all" }); toast.success("All content reset to original"); }}
          />
        </div>
      </Section>
    </>
  );
}
