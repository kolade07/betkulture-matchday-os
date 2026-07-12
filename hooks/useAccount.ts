"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

export type AccountState = {
  avatarUrl?: string;
  displayName: string;
  email: string;
  initials: string;
  name: string;
  notifications: boolean;
  organisation: string;
  role: string;
  workspaceName: string;
};

const accountKey = "betkulture.account";

export const defaultAccount: AccountState = {
  displayName: "Admin User",
  email: "admin@betkulture.com",
  initials: "AD",
  name: "Admin User",
  notifications: true,
  organisation: "BetKulture Workspace",
  role: "Content Operations Lead",
  workspaceName: "Matchday OS",
};

function normaliseAccount(input?: Partial<AccountState> | null): AccountState {
  const name = input?.name ?? input?.displayName ?? defaultAccount.name;
  return {
    ...defaultAccount,
    ...input,
    displayName: input?.displayName ?? name,
    initials: input?.initials ?? getInitialsFromName(name),
    name,
  };
}

function getInitialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "AD";
}

export function getAccount() {
  if (typeof window === "undefined") return defaultAccount;
  try {
    return normaliseAccount(JSON.parse(window.localStorage.getItem(accountKey) ?? "null") as Partial<AccountState> | null);
  } catch {
    return defaultAccount;
  }
}

export function saveAccount(nextAccount: AccountState) {
  if (typeof window === "undefined") return nextAccount;
  const normalised = normaliseAccount(nextAccount);
  window.localStorage.setItem(accountKey, JSON.stringify(normalised));
  window.dispatchEvent(new Event("betkulture-account-updated"));
  return normalised;
}

export function useAccount() {
  const [account, setAccount] = useState<AccountState>(defaultAccount);
  const [error, setError] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const syncAccountDisplayAcrossApp = useCallback(() => {
    try {
      setAccount(getAccount());
      setError(null);
    } catch {
      setError("Account settings could not be restored.");
    } finally {
      setIsHydrated(true);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    syncAccountDisplayAcrossApp();
    window.addEventListener("storage", syncAccountDisplayAcrossApp);
    window.addEventListener("betkulture-account-updated", syncAccountDisplayAcrossApp);
    return () => {
      window.removeEventListener("storage", syncAccountDisplayAcrossApp);
      window.removeEventListener("betkulture-account-updated", syncAccountDisplayAcrossApp);
    };
  }, [syncAccountDisplayAcrossApp]);

  const updateAccount = useCallback((changes: Partial<AccountState>) => {
    setAccount((current) => normaliseAccount({
      ...current,
      ...changes,
      initials: changes.name && !changes.initials ? getInitialsFromName(changes.name) : changes.initials ?? current.initials,
    }));
  }, []);

  const persist = useCallback(() => saveAccount(account), [account]);

  return useMemo(() => ({
    account,
    error,
    getAccount,
    getDisplayName: () => account.name || account.displayName || account.initials || "Admin",
    getInitials: () => account.initials || getInitialsFromName(account.name || account.displayName),
    isHydrated,
    isLoading,
    saveAccount: persist,
    syncAccountDisplayAcrossApp,
    updateAccount,
  }), [account, error, isHydrated, isLoading, persist, syncAccountDisplayAcrossApp, updateAccount]);
}
