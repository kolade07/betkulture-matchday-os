"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { ErrorState, PageSkeleton } from "@/components/shared/LoadingStates";
import { defaultAccount, useAccount, type AccountState } from "@/hooks/useAccount";
import { useState } from "react";

export default function AccountPage() {
  const { account, error, getInitials, isHydrated, isLoading, saveAccount, updateAccount } = useAccount();
  const [notice, setNotice] = useState("");

  function update(field: keyof AccountState, value: string | boolean) {
    setNotice("");
    updateAccount({ [field]: value } as Partial<AccountState>);
  }

  function save() {
    if (!account.name.trim() || !account.email.includes("@")) {
      setNotice("Add a display name and a valid email before saving.");
      return;
    }
    saveAccount();
    setNotice("Account settings saved.");
  }

  function cancel() {
    updateAccount(defaultAccount);
    setNotice("");
  }

  function reset() {
    window.localStorage.removeItem("betkulture.account");
    updateAccount(defaultAccount);
    setNotice("Account reset to defaults.");
  }

  if (isLoading || !isHydrated) {
    return (
      <AdminShell activePath="/account">
        <PageSkeleton />
      </AdminShell>
    );
  }

  if (error) {
    return (
      <AdminShell activePath="/account">
        <ErrorState message={error} onRetry={() => window.location.reload()} />
      </AdminShell>
    );
  }

  return (
    <AdminShell activePath="/account">
      <div className="mx-auto max-w-5xl space-y-5">
        <section className="bk-panel rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-stone-950 text-xl font-bold text-white">
              {getInitials()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-stone-950">{account.name}</h1>
              <p className="text-sm text-stone-500">{account.email}</p>
              <p className="mt-1 text-sm font-semibold text-orange-700">{account.organisation}</p>
            </div>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          <div className="bk-panel space-y-4 rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-stone-950">Profile</h2>
            <label className="block text-sm font-semibold text-stone-700">Display name<input className="mt-2 w-full rounded-md border border-stone-300 px-3 py-2" value={account.name} onChange={(event) => update("name", event.target.value)} /></label>
            <label className="block text-sm font-semibold text-stone-700">Email<input className="mt-2 w-full rounded-md border border-stone-300 px-3 py-2" type="email" value={account.email} onChange={(event) => update("email", event.target.value)} /></label>
            <label className="block text-sm font-semibold text-stone-700">Role / title<input className="mt-2 w-full rounded-md border border-stone-300 px-3 py-2" value={account.role} onChange={(event) => update("role", event.target.value)} /></label>
            <label className="block text-sm font-semibold text-stone-700">Initials<input className="mt-2 w-full rounded-md border border-stone-300 px-3 py-2" maxLength={3} value={account.initials} onChange={(event) => update("initials", event.target.value.toUpperCase())} /></label>
          </div>
          <div className="bk-panel space-y-4 rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-stone-950">Workspace & Preferences</h2>
            <label className="block text-sm font-semibold text-stone-700">Organisation<input className="mt-2 w-full rounded-md border border-stone-300 px-3 py-2" value={account.organisation} onChange={(event) => update("organisation", event.target.value)} /></label>
            <label className="block text-sm font-semibold text-stone-700">Workspace name<input className="mt-2 w-full rounded-md border border-stone-300 px-3 py-2" value={account.workspaceName} onChange={(event) => update("workspaceName", event.target.value)} /></label>
            <p className="rounded-md border border-stone-200 bg-stone-50 p-3 text-sm text-stone-600">Password and authentication can connect here when auth is enabled.</p>
            <label className="flex items-center gap-3 text-sm font-semibold text-stone-700"><input checked={account.notifications} onChange={(event) => update("notifications", event.target.checked)} type="checkbox" /> Notifications enabled</label>
          </div>
        </section>
        <div className="flex items-center gap-3">
          <button className="bk-btn bk-btn-md text-sm" onClick={save} type="button">Save Account</button>
          <button className="rounded-md border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-800 transition hover:border-orange-300 hover:bg-orange-50" onClick={cancel} type="button">Cancel</button>
          <button className="rounded-md border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-800 transition hover:border-orange-300 hover:bg-orange-50" onClick={reset} type="button">Reset</button>
          {notice ? <p className="text-sm font-semibold text-emerald-700">{notice}</p> : null}
        </div>
      </div>
    </AdminShell>
  );
}
