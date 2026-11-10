import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Menu, Search, Bell, Home, Zap, Clapperboard, UserRound, SquarePlay,
  History, ListVideo, Clock, ThumbsUp, ChevronRight, X, ArrowLeft, type LucideIcon,
} from "lucide-react";
import { useContent, useContentStore } from "@/store/content-store";
import { cn } from "@/lib/utils";

type NavItem = { label: string; icon: LucideIcon; to?: "/" };
const mainNav: NavItem[] = [
  { label: "Home", icon: Home, to: "/" },
  { label: "Shorts", icon: Zap },
  { label: "Subscriptions", icon: Clapperboard },
];
const youNav: NavItem[] = [
  { label: "Your channel", icon: SquarePlay, to: "/" },
  { label: "History", icon: History },
  { label: "Playlists", icon: ListVideo },
  { label: "Watch later", icon: Clock },
  { label: "Liked videos", icon: ThumbsUp },
];

function Logo() {
  const { channel } = useContent();
  return (
    <Link to="/" className="flex shrink-0 items-center gap-1.5 px-2" aria-label={channel.siteName}>
      <span className="grid h-6 w-8 place-items-center rounded-md bg-brand">
        <span className="ml-0.5 h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-foreground" />
      </span>
      <span className="text-[19px] font-medium tracking-tighter">{channel.siteName}</span>
    </Link>
  );
}

function SidebarRow({ item, active, mini, onClick }: { item: NavItem; active?: boolean | undefined; mini?: boolean | undefined; onClick?: (() => void) | undefined }) {
  const cls = cn(
    "flex w-full items-center rounded-lg text-sm hover:bg-chip",
    mini ? "flex-col gap-1.5 py-4 text-[10px]" : "h-10 gap-6 px-3",
    active && !mini && "bg-chip font-medium",
  );
  const inner = (
    <>
      <item.icon className="h-6 w-6 shrink-0" strokeWidth={active ? 2.2 : 1.6} />
      <span className="truncate">{item.label}</span>
    </>
  );
  return item.to ? (
    <Link to={item.to} className={cls} onClick={onClick}>{inner}</Link>
  ) : (
    <button type="button" className={cls} onClick={onClick}>{inner}</button>
  );
}

function FullNav({ onNavigate }: { onNavigate?: (() => void) | undefined }) {
  return (
    <nav className="flex flex-col px-3 py-3">
      {mainNav.map((i, n) => <SidebarRow key={i.label} item={i} active={n === 0} onClick={onNavigate} />)}
      <hr className="my-3" />
      <div className="flex h-10 items-center gap-2 px-3 text-base font-medium">You <ChevronRight className="h-4 w-4" /></div>
      {youNav.map((i) => <SidebarRow key={i.label} item={i} onClick={onNavigate} />)}
      <hr className="my-3" />
      <p className="px-3 text-xs leading-5 text-muted-foreground">Made with love, for one viewer only.</p>
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { channel } = useContent();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);

  const toggle = () => {
    if (window.matchMedia("(min-width: 1024px)").matches) setCollapsed((c) => !c);
    else setDrawer(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <PreviewBar />
      {/* Top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-2 bg-background px-2 sm:px-4">
        {mobileSearch ? (
          <div className="flex w-full items-center gap-2 sm:hidden">
            <button type="button" aria-label="Back" onClick={() => setMobileSearch(false)} className="rounded-full p-2 hover:bg-chip"><ArrowLeft className="h-6 w-6" /></button>
            <input autoFocus placeholder="Search" className="h-10 min-w-0 flex-1 rounded-full bg-chip px-4 text-base outline-none" />
          </div>
        ) : (
          <>
            <div className="flex min-w-0 items-center">
              <button type="button" aria-label="Menu" onClick={toggle} className="hidden rounded-full p-2 hover:bg-chip sm:block"><Menu className="h-6 w-6" /></button>
              <Logo />
            </div>
            <form className="hidden max-w-[640px] flex-1 items-center sm:flex" onSubmit={(e) => e.preventDefault()}>
              <input placeholder="Search" className="h-10 min-w-0 flex-1 rounded-l-full border border-input bg-search px-4 text-base outline-none focus:border-ring" />
              <button aria-label="Search" className="grid h-10 w-16 shrink-0 place-items-center rounded-r-full border border-l-0 border-input bg-chip hover:bg-chip-hover"><Search className="h-5 w-5" strokeWidth={1.6} /></button>
            </form>
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <button type="button" aria-label="Search" onClick={() => setMobileSearch(true)} className="rounded-full p-2 hover:bg-chip sm:hidden"><Search className="h-6 w-6" strokeWidth={1.6} /></button>
              <button type="button" aria-label="Notifications" className="relative rounded-full p-2 hover:bg-chip">
                <Bell className="h-6 w-6" strokeWidth={1.6} />
                <span className="absolute right-1 top-1 rounded-full bg-destructive px-1.5 text-[10px] font-medium leading-4">1</span>
              </button>
              <img src={channel.avatarUrl} alt="Profile" className="ml-1 h-8 w-8 rounded-full object-cover" />
            </div>
          </>
        )}
      </header>

      <div className="flex">
        {/* Desktop / tablet sidebar */}
        <aside className={cn("sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 overflow-y-auto sm:block", collapsed ? "lg:w-[72px]" : "lg:w-60", "w-[72px]")}>
          <div className={cn(collapsed ? "block" : "block lg:hidden")}>
            <nav className="flex flex-col px-1 py-1">
              {[...mainNav, { label: "You", icon: UserRound }].map((i, n) => <SidebarRow key={i.label} item={i} mini active={n === 0} />)}
            </nav>
          </div>
          {!collapsed && <div className="hidden lg:block"><FullNav /></div>}
        </aside>

        <main className="min-w-0 flex-1 pb-20 sm:pb-8">{children}</main>
      </div>

      {/* Mobile/tablet drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-overlay/60" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 w-60 overflow-y-auto bg-background">
            <div className="flex h-14 items-center px-4">
              <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)} className="rounded-full p-2 hover:bg-chip"><X className="h-6 w-6" /></button>
              <Logo />
            </div>
            <FullNav onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      )}

      {/* Mobile bottom bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid h-14 grid-cols-4 border-t bg-background sm:hidden">
        {[...mainNav, { label: "You", icon: UserRound }].map((i, n) => (
          <button key={i.label} type="button" onClick={() => n === 3 && setDrawer(true)} className="flex flex-col items-center justify-center gap-0.5 text-[10px]">
            <i.icon className="h-6 w-6" strokeWidth={n === 0 ? 2.2 : 1.6} />
            {i.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

function PreviewBar() {
  const { previewMode, setPreviewMode } = useContentStore();
  const navigate = useNavigate();
  if (!previewMode) return null;
  return (
    <div className="sticky top-0 z-50 flex h-9 items-center justify-center gap-3 bg-chip text-xs sm:text-sm">
      <span className="text-muted-foreground">Previewing your edits</span>
      <button
        type="button"
        onClick={() => { setPreviewMode(false); void navigate({ to: "/admin" }); }}
        className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-0.5 font-medium text-primary-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Admin
      </button>
    </div>
  );
}
