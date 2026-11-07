import type { Video } from "@/data/channel";

export type SortMode = "latest" | "popular" | "oldest";

export function sortVideos(list: Video[], mode: SortMode): Video[] {
  const copy = [...list];
  const t = (v: Video) => new Date(v.uploadedAt).getTime();
  if (mode === "popular") return copy.sort((a, b) => b.views - a.views);
  if (mode === "oldest") return copy.sort((a, b) => t(a) - t(b));
  return copy.sort((a, b) => t(b) - t(a));
}

export function formatDuration(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

export function formatCount(n: number) {
  if (n >= 1e6) return `${+(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${+(n / 1e3).toFixed(n >= 1e4 ? 0 : 1)}K`;
  return String(n);
}

export function timeAgo(iso: string, now = new Date()) {
  const diff = Math.max(0, now.getTime() - new Date(iso).getTime());
  const d = Math.floor(diff / 86400000);
  if (d < 1) return "today";
  const units: [number, string][] = [[365, "year"], [30, "month"], [7, "week"], [1, "day"]];
  for (const [size, name] of units) {
    const n = Math.floor(d / size);
    if (n >= 1) return `${n} ${name}${n > 1 ? "s" : ""} ago`;
  }
  return "today";
}
