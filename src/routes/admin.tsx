import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import {
  LayoutDashboard, UserRound, Film, Images, Feather, Music2, Settings, Eye, ArrowLeft,
  PanelLeftClose, PanelLeftOpen, Menu, X, type LucideIcon,
} from "lucide-react";
import { useContentStore } from "@/store/content-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Our Little World" },
      { name: "description", content: "Manage the birthday channel content." },
      { property: "og:title", content: "Admin — Our Little World" },
      { property: "og:description", content: "Manage the birthday channel content." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});

type Item = { label: string; icon: LucideIcon; to: "/admin" | "/admin/profile" | "/admin/videos" | "/admin/media" | "/admin/poems" | "/admin/music" | "/admin/settings" };
const items: Item[] = [
  { label: "Overview", icon: LayoutDashboard, to: "/admin" },
  { label: "Channel Profile", icon: UserRound, to: "/admin/profile" },
  { label: "Video Management", icon: Film, to: "/admin/videos" },
  { label: "Media Library", icon: Images, to: "/admin/media" },
  { label: "Poems & Captions", icon: Feather, to: "/admin/poems" },
  { label: "Music Library", icon: Music2, to: "/admin/music" },
  { label: "Website Settings", icon: Settings, to: "/admin/settings" },
];

function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname.replace(/\/$/, "") || "/" });
  const { setPreviewMode, content } = useContentStore();
  const navigate = useNavigate();

  const preview = () => { setPreviewMode(true); void navigate({ to: "/" }); };

  const nav = (mini: boolean, close?: () => void) => (
    <nav className="flex flex-col gap-0.5 p-2">
      {items.map((i) => {
        const active = path === i.to;
        return (
          <Link key={i.to} to={i.to} onClick={close} title={i.label}
            className={cn("flex h-10 items-center gap-3 rounded-lg px-3 text-sm hover:bg-chip", active && "bg-chip font-medium", mini && "justify-center px-0")}>
            <i.icon className="h-5 w-5 shrink-0" strokeWidth={active ? 2.2 : 1.7} />
            {!mini && <span className="truncate">{i.label}</span>}
          </Link>
        );
      })}
      <hr className="my-2" />
      <button type="button" onClick={() => { close?.(); preview(); }} title="Preview Website"
        className={cn("flex h-10 items-center gap-3 rounded-lg px-3 text-sm hover:bg-chip", mini && "justify-center px-0")}>
        <Eye className="h-5 w-5 shrink-0" strokeWidth={1.7} />{!mini && "Preview Website"}
      </button>
      <Link to="/" onClick={() => { setPreviewMode(false); close?.(); }} title="Return to Channel"
        className={cn("flex h-10 items-center gap-3 rounded-lg px-3 text-sm hover:bg-chip", mini && "justify-center px-0")}>
        <ArrowLeft className="h-5 w-5 shrink-0" strokeWidth={1.7} />{!mini && "Return to Channel"}
      </Link>
    </nav>
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b bg-background px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <button type="button" aria-label="Open menu" onClick={() => setDrawer(true)} className="rounded-full p-2 hover:bg-chip lg:hidden"><Menu className="h-5 w-5" /></button>
          <button type="button" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed((c) => !c)} className="hidden rounded-full p-2 hover:bg-chip lg:block">
            {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
          <span className="truncate font-medium">{content.channel.siteName} <span className="text-muted-foreground">Admin</span></span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={preview} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-chip px-3 text-sm font-medium hover:bg-chip-hover"><Eye className="h-4 w-4" /><span className="hidden sm:inline">Preview</span></button>
          {content.channel.avatarUrl && <img src={content.channel.avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />}
        </div>
      </header>

      <div className="flex">
        <aside className={cn("sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 overflow-y-auto border-r lg:block", collapsed ? "w-16" : "w-60")}>
          {nav(collapsed)}
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl"><Outlet /></div>
        </main>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-overlay/60" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 w-64 overflow-y-auto bg-background">
            <div className="flex h-14 items-center gap-2 border-b px-3">
              <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)} className="rounded-full p-2 hover:bg-chip"><X className="h-5 w-5" /></button>
              <span className="font-medium">Admin</span>
            </div>
            {nav(false, () => setDrawer(false))}
          </div>
        </div>
      )}
    </div>
  );
}
