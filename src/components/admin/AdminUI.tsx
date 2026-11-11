import { useRef, useState, type ReactNode } from "react";
import { AlertTriangle, ImageOff, Link2, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isExpired, isTemporary, storeUpload, type UploadKind } from "@/lib/media-store";
import { useContentStore } from "@/store/content-store";
import { cn } from "@/lib/utils";

export const adminBtn = "inline-flex h-9 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors disabled:opacity-50";
export const btnPrimary = cn(adminBtn, "bg-primary text-primary-foreground hover:opacity-90");
export const btnSecondary = cn(adminBtn, "bg-chip hover:bg-chip-hover");
export const btnGhost = cn(adminBtn, "px-2.5 hover:bg-chip");
export const btnDanger = cn(adminBtn, "text-destructive hover:bg-chip");

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 grid grid-cols-1 gap-3 sm:flex sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Section({ title, children, actions, className }: { title?: string; children: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border bg-card p-4 sm:p-5", className)}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-semibold">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm text-muted-foreground">{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function ConfirmButton({ label, title, description, onConfirm, className, icon }: {
  label: string; title: string; description: string; onConfirm: () => void; className?: string; icon?: ReactNode;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button type="button" className={className ?? btnSecondary}>{icon}{label}</button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Confirm</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function TempBadge({ src }: { src: string }) {
  if (!src || !isTemporary(src)) return null;
  if (isExpired(src)) {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-destructive/20 px-1.5 py-0.5 text-[11px] font-medium text-destructive">
        <AlertTriangle className="h-3 w-3" /> Needs re-upload
      </span>
    );
  }
  return <span className="rounded bg-chip-hover px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">Temporary until Phase 4</span>;
}

/** Shows any media src (stored token or URL), with friendly states for expired or broken files. */
export function MediaPreview({ src, kind, className }: { src: string; kind: "image" | "video" | "audio"; className?: string }) {
  const { resolve } = useContentStore();
  const [broken, setBroken] = useState<string | null>(null);
  const url = resolve(src);
  const failed = broken === url;

  if (!src) return <Empty className={className} text="No media" />;
  if (isExpired(src)) return <Empty className={className} warn text="This temporary file expired after a refresh. Please upload it again." />;
  if (!url) return <Empty className={className} text="Loading…" loading />;
  if (failed) return <Empty className={className} warn text="This link couldn't be loaded. Check the URL or upload the file." />;

  if (kind === "audio") return <audio src={url} controls preload="none" className={cn("w-full", className)} onError={() => setBroken(url)} />;
  return (
    <div className={cn("aspect-video overflow-hidden rounded-lg bg-search", className)}>
      {kind === "video"
        ? <video src={url} controls preload="metadata" className="h-full w-full object-contain" onError={() => setBroken(url)} />
        : <img src={url} alt="" className="h-full w-full object-cover" onError={() => setBroken(url)} />}
    </div>
  );
}

function Empty({ text, className, warn, loading }: { text: string; className?: string | undefined; warn?: boolean; loading?: boolean }) {
  return (
    <div className={cn("grid aspect-video place-items-center rounded-lg border border-dashed p-3 text-center text-xs", warn ? "border-destructive/60 text-destructive" : "text-muted-foreground", className)}>
      <span className="flex flex-col items-center gap-1.5">
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : warn ? <AlertTriangle className="h-5 w-5" /> : <ImageOff className="h-5 w-5" />}
        {text}
      </span>
    </div>
  );
}

const ACCEPT: Record<UploadKind | "media", string> = { image: "image/*", video: "video/*", audio: "audio/*", media: "image/*,video/*" };

/** Upload a file or paste a URL. Calls onChange with the stored src. */
export function MediaInput({ accept, onChange, label = "Upload" }: {
  accept: UploadKind | "media"; onChange: (src: string, kind: UploadKind) => void; label?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const guessKind = (u: string): UploadKind =>
    accept === "media" ? (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(u) ? "video" : "image") : accept;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnSecondary} disabled={busy} onClick={() => fileRef.current?.click()}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}{label}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept={ACCEPT[accept]}
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            setBusy(true);
            try {
              const { src, kind } = await storeUpload(file);
              onChange(src, kind);
              toast.success(kind === "image" ? "Photo uploaded (saved in this browser)" : "File added — temporary until the page is closed");
            } catch {
              toast.error("Couldn't store that file. Try a smaller one or paste a link.");
            } finally { setBusy(false); }
          }}
        />
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const u = url.trim();
          if (!/^https?:\/\//i.test(u) && !u.startsWith("/")) { toast.error("Paste a full link starting with https://"); return; }
          onChange(u, guessKind(u));
          setUrl("");
          toast.success("Link saved");
        }}
      >
        <div className="relative min-w-0 flex-1">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste a link" className="pl-9" aria-label="Media link" />
        </div>
        <button type="submit" className={btnSecondary} disabled={!url.trim()}>Use link</button>
      </form>
    </div>
  );
}

export function ImageField({ label, src, onChange, defaultSrc, wide }: {
  label: string; src: string; onChange: (src: string) => void; defaultSrc: string; wide?: boolean;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <p className="text-sm font-medium">{label}</p>
        <TempBadge src={src} />
      </div>
      <div className={cn(wide ? "max-w-xl" : "max-w-[220px]")}>
        <MediaPreview src={src} kind="image" className={wide ? "aspect-[6.2/1]" : "aspect-square rounded-full"} />
      </div>
      <MediaInput accept="image" label={src ? "Replace" : "Upload"} onChange={(s) => onChange(s)} />
      <div className="flex gap-2">
        {src && <button type="button" className={btnDanger} onClick={() => { onChange(""); toast.success(`${label} removed`); }}><Trash2 className="h-4 w-4" />Remove</button>}
        {src !== defaultSrc && <button type="button" className={btnGhost} onClick={() => { onChange(defaultSrc); toast.success(`${label} restored`); }}>Use original</button>}
      </div>
    </div>
  );
}

/** Picker for one of the four memories. */
export function VideoPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { content } = useContentStore();
  return (
    <div className="mb-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
      {content.videos.map((v) => (
        <button
          key={v.id}
          type="button"
          onClick={() => onChange(v.id)}
          className={cn("flex shrink-0 items-center gap-2 rounded-lg py-1.5 pl-1.5 pr-3 text-sm font-medium", value === v.id ? "bg-primary text-primary-foreground" : "bg-chip hover:bg-chip-hover")}
        >
          {v.thumbnailUrl ? <img src={v.thumbnailUrl} alt="" className="h-7 w-12 rounded object-cover" /> : <span className="h-7 w-12 rounded bg-muted" />}
          {v.category ?? v.title}
        </button>
      ))}
    </div>
  );
}
