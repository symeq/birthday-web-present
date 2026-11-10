import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { collectSrcs, contentReducer, defaultContent, sanitize, type Action, type ContentState } from "./content-reducer";
import { garbageCollect, resolveAll, resolveSrc } from "@/lib/media-store";

const STORAGE_KEY = "birthday-content-v1";

type Ctx = {
  /** Raw content with stored media tokens — for the admin editors. */
  raw: ContentState;
  /** Content with every media src resolved to a playable URL — for display. */
  content: ContentState;
  dispatch: (a: Action) => void;
  resolve: (src: string) => string;
  ready: boolean;
  previewMode: boolean;
  setPreviewMode: (v: boolean) => void;
};

const ContentContext = createContext<Ctx | null>(null);

function resolveContent(s: ContentState, r: (src: string) => string): ContentState {
  return {
    ...s,
    channel: { ...s.channel, avatarUrl: r(s.channel.avatarUrl), bannerUrl: r(s.channel.bannerUrl) },
    videos: s.videos.map((v) => {
      const out = { ...v, thumbnailUrl: r(v.thumbnailUrl), mediaFrames: v.mediaFrames.map((f) => ({ ...f, src: r(f.src) })) };
      if (v.music) out.music = { ...v.music, src: r(v.music.src) };
      return out;
    }),
  };
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [raw, dispatch] = useReducer(contentReducer, undefined, defaultContent);
  const [map, setMap] = useState<Map<string, string>>(() => new Map());
  const [ready, setReady] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const skipSave = useRef(true);

  // Load saved edits after mount (server + first client render use defaults).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) dispatch({ type: "load", state: sanitize(JSON.parse(saved) as ContentState) });
    } catch { /* corrupt storage → defaults */ }
    setPreviewMode(sessionStorage.getItem("admin-preview") === "1");
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try { dispatch({ type: "load", state: JSON.parse(e.newValue) as ContentState }); } catch { /* ignore */ }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Persist + resolve IndexedDB media + clean up unreferenced files.
  useEffect(() => {
    if (!ready) return;
    if (skipSave.current) { skipSave.current = false; } else {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(raw)); } catch { /* quota */ }
    }
    const srcs = collectSrcs(raw);
    let alive = true;
    void resolveAll(srcs).then((m) => alive && setMap(m));
    const t = setTimeout(() => void garbageCollect(srcs), 1500);
    return () => { alive = false; clearTimeout(t); };
  }, [raw, ready]);

  useEffect(() => {
    if (!ready) return;
    sessionStorage.setItem("admin-preview", previewMode ? "1" : "0");
  }, [previewMode, ready]);

  const value = useMemo<Ctx>(() => {
    const r = (src: string) => resolveSrc(src, map);
    return { raw, content: resolveContent(raw, r), dispatch, resolve: r, ready, previewMode, setPreviewMode };
  }, [raw, map, ready, previewMode]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContentStore() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error("useContentStore must be used inside ContentProvider");
  return ctx;
}

/** Display-ready content for public pages. */
export const useContent = () => useContentStore().content;
