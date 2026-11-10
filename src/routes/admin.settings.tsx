import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { ConfirmButton, Field, PageHeader, Section, btnPrimary } from "@/components/admin/AdminUI";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useContentStore } from "@/store/content-store";
import { resizeMessages } from "@/store/content-reducer";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({ meta: [{ title: "Website Settings — Admin" }, { name: "robots", content: "noindex" }] }),
  component: SettingsEditor,
});

function SettingsEditor() {
  const { raw, dispatch } = useContentStore();
  const [s, setS] = useState(raw.settings);
  useEffect(() => setS(raw.settings), [raw.settings]);
  const set = <K extends keyof typeof s>(k: K, v: (typeof s)[K]) => setS((cur) => ({ ...cur, [k]: v }));

  return (
    <>
      <PageHeader
        title="Website Settings"
        description="Saved now and used by the birthday surprise in later phases."
        actions={<ConfirmButton label="Reset settings" title="Reset settings?" description="All settings go back to their defaults." onConfirm={() => { dispatch({ type: "reset", section: "settings" }); toast.success("Settings reset"); }} />}
      />
      <form className="grid gap-5" onSubmit={(e) => { e.preventDefault(); dispatch({ type: "updateSettings", patch: s }); toast.success("Settings saved"); }}>
        <Section title="General">
          <Field label="Website title"><Input value={s.websiteTitle} onChange={(e) => set("websiteTitle", e.target.value)} /></Field>
        </Section>

        <Section title="Access (placeholders)">
          <div className="mb-4 flex items-start gap-2 rounded-lg bg-chip p-3 text-sm text-muted-foreground">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            These aren't secure yet — they're stored in this browser only. Real PIN and admin protection arrive in Phase 4. Don't reuse a real password here.
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Birthday PIN"><Input inputMode="numeric" maxLength={8} value={s.birthdayPin} onChange={(e) => set("birthdayPin", e.target.value.replace(/\D/g, ""))} /></Field>
            <Field label="Admin password (placeholder)"><Input type="password" value={s.adminPasswordPlaceholder} placeholder="Set up in Phase 4" onChange={(e) => set("adminPasswordPlaceholder", e.target.value)} /></Field>
          </div>
        </Section>

        <Section title="Final question">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Relationship question"><Input value={s.finalQuestion} onChange={(e) => set("finalQuestion", e.target.value)} /></Field></div>
            <Field label="YES button text"><Input value={s.yesText} onChange={(e) => set("yesText", e.target.value)} /></Field>
            <Field label="NO button text"><Input value={s.noText} onChange={(e) => set("noText", e.target.value)} /></Field>
            <Field label="Number of NO attempts" hint="Between 0 and 10. One message per attempt.">
              <Input type="number" min={0} max={10} aria-label="Number of NO attempts" value={s.noAttempts}
                onChange={(e) => { const n = Math.max(0, Math.min(10, Number(e.target.value) || 0)); setS((c) => ({ ...c, noAttempts: n, noAttemptMessages: resizeMessages(c.noAttemptMessages, n) })); }} />
            </Field>
          </div>
          <div className="mt-4 space-y-3">
            {s.noAttemptMessages.map((m, i) => (
              <Field key={i} label={`Message after NO attempt ${i + 1}`}>
                <Input value={m} onChange={(e) => set("noAttemptMessages", s.noAttemptMessages.map((x, j) => (j === i ? e.target.value : x)))} />
              </Field>
            ))}
          </div>
          <div className="mt-4 grid gap-4">
            <Field label="YES celebration message"><Textarea rows={2} value={s.yesMessage} onChange={(e) => set("yesMessage", e.target.value)} /></Field>
            <Field label="Final NO confirmation message"><Textarea rows={2} value={s.noConfirmMessage} onChange={(e) => set("noConfirmMessage", e.target.value)} /></Field>
          </div>
        </Section>
        <div><button type="submit" className={btnPrimary}>Save settings</button></div>
      </form>
    </>
  );
}
