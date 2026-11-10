import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmButton, Field, ImageField, PageHeader, Section, btnPrimary } from "@/components/admin/AdminUI";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useContentStore } from "@/store/content-store";
import { channel as original } from "@/data/channel";

export const Route = createFileRoute("/admin/profile")({
  head: () => ({ meta: [{ title: "Channel Profile — Admin" }, { name: "robots", content: "noindex" }] }),
  component: ProfileEditor,
});

function ProfileEditor() {
  const { raw, dispatch } = useContentStore();
  const [form, setForm] = useState(raw.channel);
  useEffect(() => setForm(raw.channel), [raw.channel]);
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));
  const setImage = (k: "avatarUrl" | "bannerUrl", v: string) => dispatch({ type: "updateChannel", patch: { [k]: v } });

  return (
    <>
      <PageHeader
        title="Channel Profile"
        description="Name, photos and description shown on the channel page."
        actions={<ConfirmButton label="Reset profile" title="Reset channel profile?" description="Name, username, photos and description go back to the originals." onConfirm={() => { dispatch({ type: "reset", section: "channel" }); toast.success("Profile reset"); }} />}
      />
      <div className="grid gap-5">
        <Section title="Details">
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              const { avatarUrl: _a, bannerUrl: _b, ...text } = form;
              dispatch({ type: "updateChannel", patch: { ...text, subscriberCount: Math.max(0, Math.floor(Number(form.subscriberCount) || 0)) } });
              toast.success("Profile saved");
            }}
          >
            <Field label="Channel name"><Input value={form.name} onChange={(e) => set("name", e.target.value)} aria-label="Channel name" /></Field>
            <Field label="Username"><Input value={form.handle} onChange={(e) => set("handle", e.target.value)} /></Field>
            <Field label="Website name / logo text"><Input value={form.siteName} onChange={(e) => set("siteName", e.target.value)} /></Field>
            <Field label="Subscriber count"><Input type="number" min={0} value={form.subscriberCount} onChange={(e) => set("subscriberCount", Number(e.target.value))} /></Field>
            <div className="sm:col-span-2"><Field label="Channel description"><Textarea rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} /></Field></div>
            <div className="sm:col-span-2"><button type="submit" className={btnPrimary}>Save details</button></div>
          </form>
        </Section>
        <Section title="Images">
          <div className="grid gap-8 md:grid-cols-[220px_minmax(0,1fr)]">
            <ImageField label="Profile picture" src={raw.channel.avatarUrl} defaultSrc={original.avatarUrl} onChange={(s) => setImage("avatarUrl", s)} />
            <ImageField label="Banner" wide src={raw.channel.bannerUrl} defaultSrc={original.bannerUrl} onChange={(s) => setImage("bannerUrl", s)} />
          </div>
        </Section>
      </div>
    </>
  );
}
