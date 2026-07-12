"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/layout/AdminShell";
import { ErrorState, PageSkeleton } from "@/components/shared/LoadingStates";

type SettingsState = {
  articleType: string;
  blockedPhrases: string;
  defaultPlatforms: string;
  defaultTargetGeo: string;
  defaultTone: string;
  defaultTournament: string;
  internalLinks: string;
  seoChecklist: string;
};

const defaults: SettingsState = {
  articleType: "BTG",
  blockedPhrases: "sure win, banker, guaranteed, fixed, all in",
  defaultPlatforms: "X, Instagram, TikTok, Facebook, WhatsApp",
  defaultTargetGeo: "Nigeria",
  defaultTone: "clear, football-native, responsible",
  defaultTournament: "World Cup 2026",
  internalLinks: "/public-hub, /scorecard, /match/[matchId]",
  seoChecklist: "title length, meta description, H1, H2/H3, internal links, responsible note",
};

export default function SettingsPage() {
  const [error, setError] = useState("");
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [settings, setSettings] = useState<SettingsState>(defaults);
  const [notice, setNotice] = useState("");

  function loadSettings() {
    setError("");
    setIsLoading(true);
    try {
      const stored = window.localStorage.getItem("betkulture.settings");
      setSettings(stored ? { ...defaults, ...(JSON.parse(stored) as Partial<SettingsState>) } : defaults);
    } catch {
      setError("Product settings could not be restored.");
    } finally {
      setIsHydrated(true);
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  function update(field: keyof SettingsState, value: string) {
    setNotice("");
    setSettings((current) => ({ ...current, [field]: value }));
  }

  function save() {
    try {
      window.localStorage.setItem("betkulture.settings", JSON.stringify(settings));
      setError("");
      setNotice("Settings saved.");
    } catch {
      setError("Settings could not be saved.");
    }
  }

  function reset() {
    setSettings(defaults);
    window.localStorage.setItem("betkulture.settings", JSON.stringify(defaults));
    setNotice("Settings reset to defaults.");
  }

  if (isLoading || !isHydrated) {
    return (
      <AdminShell activePath="/settings">
        <PageSkeleton />
      </AdminShell>
    );
  }

  if (error) {
    return (
      <AdminShell activePath="/settings">
        <ErrorState message={error} onRetry={loadSettings} />
      </AdminShell>
    );
  }

  return (
    <AdminShell activePath="/settings">
      <div className="mx-auto max-w-6xl space-y-5">
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="bk-panel space-y-4 rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
            <h1 className="text-xl font-bold text-stone-950">Product & Workflow Settings</h1>
            <label className="block text-sm font-semibold text-stone-700">Default target geo<input className="mt-2 w-full rounded-md border border-stone-300 px-3 py-2" value={settings.defaultTargetGeo} onChange={(event) => update("defaultTargetGeo", event.target.value)} /></label>
            <label className="block text-sm font-semibold text-stone-700">Default tournament<input className="mt-2 w-full rounded-md border border-stone-300 px-3 py-2" value={settings.defaultTournament} onChange={(event) => update("defaultTournament", event.target.value)} /></label>
            <label className="block text-sm font-semibold text-stone-700">Default article type<select className="mt-2 w-full rounded-md border border-stone-300 px-3 py-2" value={settings.articleType} onChange={(event) => update("articleType", event.target.value)}><option>BTG</option><option>ATG</option></select></label>
          </div>
          <div className="bk-panel space-y-4 rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-stone-950">Content Style Settings</h2>
            <label className="block text-sm font-semibold text-stone-700">Default tone<textarea className="mt-2 min-h-20 w-full rounded-md border border-stone-300 px-3 py-2" value={settings.defaultTone} onChange={(event) => update("defaultTone", event.target.value)} /></label>
            <label className="block text-sm font-semibold text-stone-700">Default platforms<textarea className="mt-2 min-h-20 w-full rounded-md border border-stone-300 px-3 py-2" value={settings.defaultPlatforms} onChange={(event) => update("defaultPlatforms", event.target.value)} /></label>
          </div>
          <div className="bk-panel space-y-4 rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-stone-950">Responsible Language Settings</h2>
            <label className="block text-sm font-semibold text-stone-700">Blocked phrases<textarea className="mt-2 min-h-24 w-full rounded-md border border-stone-300 px-3 py-2" value={settings.blockedPhrases} onChange={(event) => update("blockedPhrases", event.target.value)} /></label>
          </div>
          <div className="bk-panel space-y-4 rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-stone-950">SEO, Links & Exports</h2>
            <label className="block text-sm font-semibold text-stone-700">Internal link library<textarea className="mt-2 min-h-20 w-full rounded-md border border-stone-300 px-3 py-2" value={settings.internalLinks} onChange={(event) => update("internalLinks", event.target.value)} /></label>
            <label className="block text-sm font-semibold text-stone-700">SEO checklist<textarea className="mt-2 min-h-20 w-full rounded-md border border-stone-300 px-3 py-2" value={settings.seoChecklist} onChange={(event) => update("seoChecklist", event.target.value)} /></label>
          </div>
        </section>
        <div className="flex items-center gap-3">
          <button className="bk-btn bk-btn-md text-sm" onClick={save} type="button">Save Settings</button>
          <button className="rounded-md border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold" onClick={reset} type="button">Reset to Defaults</button>
          {notice ? <p className="text-sm font-semibold text-emerald-700">{notice}</p> : null}
        </div>
      </div>
    </AdminShell>
  );
}
