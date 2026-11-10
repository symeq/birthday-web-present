import { Music2, Pause, Play, Volume1, Volume2, VolumeX } from "lucide-react";
import type { Music } from "@/data/channel";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import { cn } from "@/lib/utils";

export function MusicPlayer({ music, compact }: { music: Music; compact?: boolean }) {
  const { playing, volume, progress, toggle, setVolume, seek } = useAudioPlayer(music.enabled && music.src ? music.src : undefined);
  if (!music.enabled || !music.src) return null;
  const VolIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div className={cn("bg-chip", compact ? "px-4 py-2.5" : "rounded-xl p-4")}>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause music" : "Play music"}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground hover:opacity-90"
        >
          {playing ? <Pause className="h-5 w-5" fill="currentColor" /> : <Play className="ml-0.5 h-5 w-5" fill="currentColor" />}
        </button>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 truncate text-sm font-medium">
            <Music2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">{music.title}</span>
          </p>
          {music.artist && <p className="truncate text-xs text-muted-foreground">{music.artist}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button type="button" aria-label={volume === 0 ? "Unmute" : "Mute"} onClick={() => setVolume(volume === 0 ? 0.6 : 0)} className="rounded-full p-1.5 hover:bg-chip-hover">
            <VolIcon className="h-5 w-5" />
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume"
            className="w-16 accent-foreground sm:w-20"
          />
        </div>
      </div>
      <div
        role="slider"
        aria-label="Music progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        tabIndex={0}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          seek((e.clientX - r.left) / r.width);
        }}
        className="mt-2.5 h-1 cursor-pointer rounded-full bg-chip-hover"
      >
        <div className="h-full rounded-full bg-foreground" style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  );
}
