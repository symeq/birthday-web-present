import {
  channel as defaultChannel,
  defaultSettings,
  videos as defaultVideos,
  isVideoId,
  type ChannelProfile,
  type MediaFrame,
  type Music,
  type Poem,
  type SiteSettings,
  type Video,
} from "@/data/channel";

export type ContentState = { channel: ChannelProfile; videos: Video[]; settings: SiteSettings };

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
export const defaultContent = (): ContentState => ({
  channel: clone(defaultChannel),
  videos: clone(defaultVideos),
  settings: clone(defaultSettings),
});

type VideoPatch = Partial<Omit<Video, "id" | "mediaFrames" | "poem" | "music">>;

export type Action =
  | { type: "load"; state: ContentState }
  | { type: "updateChannel"; patch: Partial<ChannelProfile> }
  | { type: "updateVideo"; id: string; patch: VideoPatch }
  | { type: "moveVideo"; id: string; delta: number }
  | { type: "addFrame"; videoId: string; frame: MediaFrame }
  | { type: "updateFrame"; videoId: string; frameId: string; patch: Partial<Omit<MediaFrame, "id">> }
  | { type: "removeFrame"; videoId: string; frameId: string }
  | { type: "moveFrame"; videoId: string; frameId: string; delta: number }
  | { type: "updatePoem"; videoId: string; poem: Poem }
  | { type: "updateMusic"; videoId: string; music: Music | undefined }
  | { type: "updateSettings"; patch: Partial<SiteSettings> }
  | { type: "reset"; section: "all" | "channel" | "videos" | "settings" }
  | { type: "resetFrames"; videoId: string }
  | { type: "resetMusic"; videoId: string }
  | { type: "resetPoem"; videoId: string };

function move<T>(list: T[], index: number, delta: number): T[] {
  const to = index + delta;
  if (index < 0 || to < 0 || to >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(to, 0, item as T);
  return copy;
}

/** Keep the attempt-message list exactly as long as the attempt count. */
export function resizeMessages(messages: string[], count: number): string[] {
  const n = Math.max(0, Math.min(10, Math.floor(count)));
  return Array.from({ length: n }, (_, i) => messages[i] ?? `Attempt ${i + 1} message`);
}

export const poemToText = (p: Poem) => p.lines.join("\n");
export const textToPoemLines = (t: string) => t.replace(/\r\n/g, "\n").split("\n");

const defaultsFor = (id: string) => defaultContent().videos.find((v) => v.id === id);

function mapVideo(state: ContentState, id: string, fn: (v: Video) => Video): ContentState {
  if (!isVideoId(id)) return state;
  return { ...state, videos: state.videos.map((v) => (v.id === id ? fn(v) : v)) };
}

export function contentReducer(state: ContentState, action: Action): ContentState {
  switch (action.type) {
    case "load":
      return sanitize(action.state);
    case "updateChannel":
      return { ...state, channel: { ...state.channel, ...action.patch } };
    case "updateVideo": {
      const { id: _ignored, ...patch } = action.patch as VideoPatch & { id?: string };
      return mapVideo(state, action.id, (v) => ({ ...v, ...patch }));
    }
    case "moveVideo":
      return { ...state, videos: move(state.videos, state.videos.findIndex((v) => v.id === action.id), action.delta) };
    case "addFrame":
      return mapVideo(state, action.videoId, (v) => ({ ...v, mediaFrames: [...v.mediaFrames, action.frame] }));
    case "updateFrame":
      return mapVideo(state, action.videoId, (v) => ({
        ...v,
        mediaFrames: v.mediaFrames.map((f) => {
          if (f.id !== action.frameId) return f;
          const next: MediaFrame = { ...f, ...action.patch };
          // empty optional fields are removed rather than stored as ""
          if (!next.date) delete next.date;
          if (!next.description) delete next.description;
          return next;
        }),
      }));
    case "removeFrame":
      return mapVideo(state, action.videoId, (v) => ({ ...v, mediaFrames: v.mediaFrames.filter((f) => f.id !== action.frameId) }));
    case "moveFrame":
      return mapVideo(state, action.videoId, (v) => ({
        ...v,
        mediaFrames: move(v.mediaFrames, v.mediaFrames.findIndex((f) => f.id === action.frameId), action.delta),
      }));
    case "updatePoem":
      return mapVideo(state, action.videoId, (v) => ({ ...v, poem: action.poem }));
    case "updateMusic":
      return mapVideo(state, action.videoId, (v) => {
        const { music: _m, ...rest } = v;
        return action.music ? { ...rest, music: action.music } : rest;
      });
    case "updateSettings": {
      const settings = { ...state.settings, ...action.patch };
      settings.noAttemptMessages = resizeMessages(settings.noAttemptMessages, settings.noAttempts);
      settings.noAttempts = settings.noAttemptMessages.length;
      return { ...state, settings };
    }
    case "reset": {
      const d = defaultContent();
      if (action.section === "all") return d;
      if (action.section === "channel") return { ...state, channel: d.channel };
      if (action.section === "settings") return { ...state, settings: d.settings };
      // videos: restore text/thumbnail/order but keep edited frames, poems and music
      return {
        ...state,
        videos: d.videos.map((dv) => {
          const cur = state.videos.find((v) => v.id === dv.id);
          if (!cur) return dv;
          const merged: Video = { ...dv, mediaFrames: cur.mediaFrames };
          if (cur.poem) merged.poem = cur.poem;
          if (cur.music) merged.music = cur.music; else delete merged.music;
          return merged;
        }),
      };
    }
    case "resetFrames": {
      const d = defaultsFor(action.videoId);
      return d ? mapVideo(state, action.videoId, (v) => ({ ...v, mediaFrames: d.mediaFrames })) : state;
    }
    case "resetMusic": {
      const d = defaultsFor(action.videoId);
      return d?.music ? mapVideo(state, action.videoId, (v) => ({ ...v, music: d.music as Music })) : state;
    }
    case "resetPoem": {
      const d = defaultsFor(action.videoId);
      return d?.poem ? mapVideo(state, action.videoId, (v) => ({ ...v, poem: d.poem as Poem })) : state;
    }
  }
}

/** Guarantee exactly the four fixed videos, whatever was stored. */
export function sanitize(input: Partial<ContentState> | null | undefined): ContentState {
  const d = defaultContent();
  if (!input) return d;
  const stored = Array.isArray(input.videos) ? input.videos : [];
  const ordered = stored.filter((v) => v && isVideoId(v.id));
  const seen = new Set<string>();
  const videos: Video[] = [];
  for (const v of ordered) {
    if (seen.has(v.id)) continue;
    seen.add(v.id);
    videos.push({ ...(d.videos.find((x) => x.id === v.id) as Video), ...v });
  }
  for (const dv of d.videos) if (!seen.has(dv.id)) videos.push(dv);
  const settings = { ...d.settings, ...(input.settings ?? {}) };
  settings.noAttemptMessages = resizeMessages(settings.noAttemptMessages ?? [], settings.noAttempts);
  return { channel: { ...d.channel, ...(input.channel ?? {}) }, videos, settings };
}

/** Every media src referenced by the content (used for IndexedDB cleanup). */
export function collectSrcs(state: ContentState): string[] {
  const out = [state.channel.avatarUrl, state.channel.bannerUrl];
  for (const v of state.videos) {
    out.push(v.thumbnailUrl);
    v.mediaFrames.forEach((f) => out.push(f.src));
    if (v.music) out.push(v.music.src);
  }
  return out.filter(Boolean);
}
