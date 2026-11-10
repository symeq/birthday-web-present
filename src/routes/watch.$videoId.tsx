import { createFileRoute, notFound } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/channel/AppShell";
import { MediaViewer } from "@/components/watch/MediaViewer";
import { MusicPlayer } from "@/components/watch/MusicPlayer";
import { CompletionNote, FrameCaption, PoemBlock, UpNextList, VideoDetails } from "@/components/watch/WatchParts";
import { channel, getVideo } from "@/data/channel";
import { useContent } from "@/store/content-store";
import { stepFrame } from "@/lib/frames";

export const Route = createFileRoute("/watch/$videoId")({
  loader: ({ params }) => {
    const video = getVideo(params.videoId);
    if (!video) throw notFound();
    return { video };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.video.title} — ${channel.name}` : "Memory unavailable";
    const desc = loaderData ? loaderData.video.description : "This memory could not be found.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "video.other" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: WatchPage,
});

function WatchPage() {
  const { video: fallback } = Route.useLoaderData();
  const { channel: liveChannel, videos } = useContent();
  const video = videos.find((v) => v.id === fallback.id) ?? fallback;
  const [index, setIndex] = useState(0);
  const lastIndex = Math.max(0, video.mediaFrames.length - 1);
  useEffect(() => { setIndex((i) => Math.min(i, lastIndex)); }, [lastIndex]);
  const [direction, setDirection] = useState(1);
  const total = video.mediaFrames.length;

  useEffect(() => { setIndex(0); setDirection(1); }, [video.id]);

  const onStep = useCallback((d: number) => {
    setDirection(d);
    setIndex((i) => stepFrame(i, d, total));
  }, [total]);
  const onSelect = useCallback((i: number) => {
    setIndex((cur) => { setDirection(i >= cur ? 1 : -1); return i; });
  }, []);

  const frame = video.mediaFrames[index];
  const pos = videos.findIndex((v) => v.id === video.id);
  const next = videos[(pos + 1) % videos.length];
  const others = videos.filter((v) => v.id !== video.id);

  return (
    <AppShell>
      <div className="mx-auto grid max-w-[1720px] gap-6 sm:px-6 sm:pt-6 lg:grid-cols-[minmax(0,1fr)_402px]">
        <div className="min-w-0">
          <MediaViewer frames={video.mediaFrames} index={index} direction={direction} onStep={onStep} onSelect={onSelect} />
          {frame && <FrameCaption frame={frame} />}
          {index === total - 1 && <CompletionNote next={next} />}

          {video.music && (
            <div className="mt-3 sm:mt-4 lg:hidden">
              <div className="sm:hidden"><MusicPlayer key={video.id} music={video.music} compact /></div>
              <div className="hidden sm:block"><MusicPlayer key={video.id} music={video.music} /></div>
            </div>
          )}

          <VideoDetails video={video} avatarUrl={liveChannel.avatarUrl} channelName={liveChannel.name} />
          {video.poem && <PoemBlock poem={video.poem} />}
        </div>

        <aside className="flex flex-col gap-6 pb-8">
          {video.music && <div className="hidden lg:block"><MusicPlayer key={video.id} music={video.music} /></div>}
          <UpNextList items={others} />
        </aside>
      </div>
    </AppShell>
  );
}
