import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/channel/AppShell";
import { getVideo } from "@/data/channel";
import { formatCount, timeAgo } from "@/lib/format";

export const Route = createFileRoute("/watch/$videoId")({
  loader: ({ params }) => {
    const video = getVideo(params.videoId);
    if (!video) throw notFound();
    return { video };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? loaderData.video.title : "Memory unavailable";
    const desc = loaderData ? loaderData.video.description : "This memory could not be found.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "video.other" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: WatchPage,
});

function WatchPage() {
  const { video } = Route.useLoaderData();
  return (
    <AppShell>
      <div className="mx-auto max-w-5xl sm:px-6 sm:pt-6">
        <div className="relative aspect-video overflow-hidden bg-muted sm:rounded-xl">
          <img src={video.thumbnailUrl} alt={video.title} className="h-full w-full object-cover opacity-40" />
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <p className="text-lg font-medium">This memory is coming soon</p>
          </div>
        </div>
        <div className="px-4 sm:px-0">
          <h1 className="mt-4 text-xl font-bold">{video.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{formatCount(video.views)} views · {timeAgo(video.uploadedAt)}</p>
          <p className="mt-4 rounded-xl bg-chip p-3 text-sm">{video.description}</p>
          <Link to="/" className="mt-6 inline-flex h-9 items-center gap-2 rounded-full bg-chip px-4 text-sm font-medium hover:bg-chip-hover">
            <ArrowLeft className="h-4 w-4" /> Back to channel
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
