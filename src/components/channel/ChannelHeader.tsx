import { useState } from "react";
import { BadgeCheck, Bell, ChevronDown, X, Globe, Calendar, MapPin } from "lucide-react";
import type { ChannelProfile } from "@/data/channel";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";

const pill = "inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium";

export function ChannelHeader({ channel, videoCount }: { channel: ChannelProfile; videoCount: number }) {
  const [subscribed, setSubscribed] = useState(false);
  const [about, setAbout] = useState(false);
  const subs = channel.subscriberCount + (subscribed ? 1 : 0);
  const subLabel = `${formatCount(subs)} subscriber${subs === 1 ? "" : "s"}`;

  return (
    <section>
      <div className="aspect-[6.2/1] w-full overflow-hidden sm:rounded-xl">
        <img src={channel.bannerUrl} alt="" className="h-full w-full object-cover" />
      </div>

      <div className="mt-4 flex gap-4 px-4 sm:mt-6 sm:gap-6 sm:px-0">
        <img src={channel.avatarUrl} alt={channel.name} className="h-[72px] w-[72px] shrink-0 rounded-full object-cover sm:h-32 sm:w-32 lg:h-40 lg:w-40" />
        <div className="min-w-0 flex-1">
          <h1 className="flex items-center gap-2 text-2xl font-bold leading-tight sm:text-4xl">
            <span className="truncate">{channel.name}</span>
            {channel.verified && <BadgeCheck className="h-5 w-5 shrink-0 text-muted-foreground" />}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground sm:mt-2">
            <span className="font-medium text-foreground sm:font-normal sm:text-muted-foreground">{channel.handle}</span>
            <span className="hidden sm:inline"> · {subLabel} · {videoCount} videos</span>
            <span className="block sm:hidden">{subLabel} · {videoCount} videos</span>
          </p>
          <button type="button" onClick={() => setAbout(true)} className="mt-2 hidden max-w-xl text-left text-sm text-muted-foreground sm:flex">
            <span className="line-clamp-1">{channel.description}</span>
            <span className="shrink-0 font-medium text-foreground">...more</span>
          </button>
          <div className="mt-3 hidden flex-wrap gap-2 sm:flex">
            <Actions subscribed={subscribed} onToggle={() => setSubscribed((s) => !s)} />
          </div>
        </div>
      </div>

      <div className="px-4 sm:hidden">
        <button type="button" onClick={() => setAbout(true)} className="mt-3 flex text-left text-sm text-muted-foreground">
          <span className="line-clamp-1">{channel.description}</span>
          <span className="shrink-0 font-medium text-foreground">...more</span>
        </button>
        <div className="mt-3 grid grid-cols-[1fr_auto_auto] gap-2">
          <Actions subscribed={subscribed} onToggle={() => setSubscribed((s) => !s)} />
        </div>
      </div>

      {about && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-overlay/60 p-4" onClick={() => setAbout(false)}>
          <div className="w-full max-w-lg rounded-xl bg-popover p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">About</h2>
              <button type="button" aria-label="Close" onClick={() => setAbout(false)} className="rounded-full p-2 hover:bg-chip"><X className="h-5 w-5" /></button>
            </div>
            <p className="mt-3 text-sm leading-6">{channel.description}</p>
            <h3 className="mt-6 font-bold">Channel details</h3>
            <ul className="mt-3 space-y-3 text-sm">
              <li className="flex items-center gap-3"><Globe className="h-5 w-5" />{channel.handle}</li>
              <li className="flex items-center gap-3"><Calendar className="h-5 w-5" />Joined {new Date(channel.joinedDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</li>
              {channel.location && <li className="flex items-center gap-3"><MapPin className="h-5 w-5" />{channel.location}</li>}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

function Actions({ subscribed, onToggle }: { subscribed: boolean; onToggle: () => void }) {
  return (
    <>
      <button type="button" onClick={onToggle} className={cn(pill, "justify-center", subscribed ? "bg-chip hover:bg-chip-hover" : "bg-primary text-primary-foreground hover:opacity-90")}>
        {subscribed ? (<><Bell className="h-5 w-5" strokeWidth={1.6} />Subscribed<ChevronDown className="h-4 w-4" /></>) : "Subscribe"}
      </button>
      <button type="button" className={cn(pill, "justify-center border border-input hover:bg-chip")}>Join</button>
      <button type="button" className={cn(pill, "justify-center bg-chip hover:bg-chip-hover")}>Community</button>
    </>
  );
}
