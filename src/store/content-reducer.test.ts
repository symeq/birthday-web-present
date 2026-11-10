import { describe, expect, it } from "vitest";
import { contentReducer, defaultContent, resizeMessages, sanitize, poemToText, textToPoemLines } from "./content-reducer";

const counts = (s: ReturnType<typeof defaultContent>) => s.videos.map((v) => v.mediaFrames.length);

describe("admin content rules", () => {
  it("always keeps exactly the four fixed videos", () => {
    const s = sanitize({ videos: [{ ...defaultContent().videos[0]!, id: "extra" }] });
    expect(s.videos.map((v) => v.id)).toEqual(["food-adventures", "favourite-person", "beach-memories", "happy-birthday"]);
  });

  it("ignores attempts to change a video id", () => {
    const s = contentReducer(defaultContent(), { type: "updateVideo", id: "food-adventures", patch: { id: "hacked", title: "X" } as never });
    expect(s.videos[0]?.id).toBe("food-adventures");
    expect(s.videos[0]?.title).toBe("X");
  });

  it("moves a video down one place", () => {
    const s = contentReducer(defaultContent(), { type: "moveVideo", id: "food-adventures", delta: 1 });
    expect(s.videos.slice(0, 2).map((v) => v.id)).toEqual(["favourite-person", "food-adventures"]);
  });

  it("moves a frame up one place", () => {
    const s = contentReducer(defaultContent(), { type: "moveFrame", videoId: "food-adventures", frameId: "f2", delta: -1 });
    expect(s.videos[0]?.mediaFrames.map((f) => f.id)).toEqual(["f2", "f1", "f3", "f4"]);
  });

  it("restoring frames brings back the original 4/5/3/4", () => {
    let s = contentReducer(defaultContent(), { type: "removeFrame", videoId: "favourite-person", frameId: "a1" });
    expect(counts(s)).toEqual([4, 4, 3, 4]);
    s = contentReducer(s, { type: "resetFrames", videoId: "favourite-person" });
    expect(counts(s)).toEqual([4, 5, 3, 4]);
  });

  it("reset all restores the original channel name and settings", () => {
    let s = contentReducer(defaultContent(), { type: "updateChannel", patch: { name: "Changed", avatarUrl: "idb:img-1" } });
    s = contentReducer(s, { type: "updateSettings", patch: { birthdayPin: "1234" } });
    s = contentReducer(s, { type: "reset", section: "all" });
    expect(s.channel.name).toBe("Our Little World");
    expect(s.channel.avatarUrl.startsWith("idb:")).toBe(false);
    expect(s.settings.birthdayPin).toBe("0000");
  });

  it("NO-attempt messages resize with the attempt count", () => {
    expect(resizeMessages(["a", "b", "c"], 2)).toEqual(["a", "b"]);
    expect(resizeMessages(["a"], 3)).toHaveLength(3);
    const s = contentReducer(defaultContent(), { type: "updateSettings", patch: { noAttempts: 5 } });
    expect(s.settings.noAttemptMessages).toHaveLength(5);
  });

  it("poem text keeps line breaks and blank stanza lines", () => {
    const lines = textToPoemLines("one\ntwo\n\nthree");
    expect(lines).toEqual(["one", "two", "", "three"]);
    expect(poemToText({ lines })).toBe("one\ntwo\n\nthree");
  });
});
