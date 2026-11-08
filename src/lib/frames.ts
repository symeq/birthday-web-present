/** Clamp frame navigation so it never goes past the first or last frame. */
export function stepFrame(current: number, delta: number, total: number) {
  if (total <= 0) return 0;
  return Math.min(total - 1, Math.max(0, current + delta));
}
