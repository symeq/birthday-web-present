import { useCallback, useEffect, useRef, useState } from "react";

// Only one track may play at a time across the whole app.
let activeAudio: HTMLAudioElement | null = null;

export function useAudioPlayer(src: string | undefined) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.6);
  const [progress, setProgress] = useState(0); // 0..1
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!src) return;
    const a = new Audio(src);
    a.loop = true;
    a.preload = "metadata";
    a.volume = volume;
    ref.current = a;
    const onTime = () => setProgress(a.duration ? a.currentTime / a.duration : 0);
    const onMeta = () => setDuration(a.duration || 0);
    const onPause = () => setPlaying(false);
    const onPlay = () => setPlaying(true);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("pause", onPause);
    a.addEventListener("play", onPlay);
    return () => {
      a.pause();
      if (activeAudio === a) activeAudio = null;
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onMeta);
      a.removeEventListener("pause", onPause);
      a.removeEventListener("play", onPlay);
      ref.current = null;
      setPlaying(false);
      setProgress(0);
    };
    // volume intentionally not a dep: applied via setVolume
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  const toggle = useCallback(() => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) {
      if (activeAudio && activeAudio !== a) activeAudio.pause();
      activeAudio = a;
      void a.play().catch(() => setPlaying(false));
    } else a.pause();
  }, []);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    if (ref.current) ref.current.volume = v;
  }, []);

  const seek = useCallback((ratio: number) => {
    const a = ref.current;
    if (a && a.duration) a.currentTime = ratio * a.duration;
  }, []);

  return { playing, volume, progress, duration, toggle, setVolume, seek };
}
