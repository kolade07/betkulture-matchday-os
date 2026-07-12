"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArticleCanvas } from "@/components/editor/ArticleCanvas";
import { ArticleOutline } from "@/components/editor/ArticleOutline";
import { GuardrailsPanel } from "@/components/editor/GuardrailsPanel";
import { InternalLinksPanel } from "@/components/editor/InternalLinksPanel";
import { RichTextToolbar } from "@/components/editor/RichTextToolbar";
import { StatusPill } from "@/components/shared/StatusPill";
import { useLocalData } from "@/hooks/useLocalData";
import { scanContent } from "@/lib/guardrails";
import type { Article, ArticleType } from "@/lib/types";

export type EditorDraft = {
  articleType: ArticleType;
  body: string;
  deck: string;
  id: string;
  internalLinks: string[];
  matchId: string;
  metaDescription: string;
  outline: string[];
  status: Article["status"];
  title: string;
};

type ArticleEditorWorkspaceProps = {
  initialDraft: EditorDraft;
};

type OutlineStatus = "drafted" | "needs polish" | "ready";

function articleToDraft(article: Article): EditorDraft {
  return {
    articleType: article.type,
    body: article.body,
    deck: article.metaDescription,
    id: article.id,
    internalLinks: article.internalLinks,
    matchId: article.matchId,
    metaDescription: article.metaDescription,
    outline: article.outline,
    status: article.status,
    title: article.title,
  };
}

function draftToArticle(draft: EditorDraft, existingArticle?: Article): Article {
  const now = new Date().toISOString();

  return {
    body: draft.body,
    createdAt: existingArticle?.createdAt ?? now,
    guardrails: existingArticle?.guardrails ?? [],
    id: draft.id,
    internalLinks: draft.internalLinks,
    matchId: draft.matchId,
    metaDescription: draft.metaDescription,
    outline: draft.outline,
    responsibleWording:
      existingArticle?.responsibleWording ??
      "18+ only. No guarantees. This article keeps football context responsible and risk-aware.",
    seoBasicsComplete: existingArticle?.seoBasicsComplete ?? draft.metaDescription.trim().length > 0,
    shepherdId: existingArticle?.shepherdId ?? `shepherd-${draft.matchId}`,
    status: draft.status,
    title: draft.title,
    type: draft.articleType,
    updatedAt: now,
    workflowStep:
      draft.status === "in_review"
        ? "qa_article"
        : draft.status === "approved"
          ? "atomiser"
          : "editor",
  };
}

function getOutlineStatus(heading: string, body: string): OutlineStatus {
  if (!body.toLowerCase().includes(heading.toLowerCase().slice(0, 12))) {
    return "needs polish";
  }

  return body.length > 900 ? "ready" : "drafted";
}

export function ArticleEditorWorkspace({ initialDraft }: ArticleEditorWorkspaceProps) {
  const router = useRouter();
  const {
    data: localArticles,
    hydrated: articlesHydrated,
    upsert: upsertArticle,
  } = useLocalData("articles");
  const { update: updateMatch } = useLocalData("matches");
  const [draft, setDraft] = useState<EditorDraft>(initialDraft);
  const [activeHeading, setActiveHeading] = useState(initialDraft.outline[0]);
  const [newLink, setNewLink] = useState("");
  const [saveState, setSaveState] = useState("Loaded");
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!articlesHydrated) {
      return;
    }

    const storedArticle = localArticles.find((article) => article.id === initialDraft.id);

    if (storedArticle) {
      const storedDraft = articleToDraft(storedArticle);
      setDraft(storedDraft);
      setActiveHeading(storedDraft.outline[0]);
      setSaveState("Restored local article");
    }
  }, [articlesHydrated, initialDraft.id]);

  useEffect(() => {
    setSaveState("Autosaving...");
    const timer = window.setTimeout(() => {
      upsertArticle(draftToArticle(draft));
      setSaveState("Autosaved locally");
    }, 600);

    return () => window.clearTimeout(timer);
  }, [draft, upsertArticle]);

  const guardrailScan = useMemo(
    () =>
      scanContent(
        `${draft.title}\n${draft.deck}\n${draft.metaDescription}\n${draft.body}`,
      ),
    [draft],
  );

  const outlineItems = useMemo(
    () =>
      draft.outline.map((heading) => ({
        heading,
        note:
          heading === activeHeading
            ? "Selected section is highlighted for editing in the article body."
            : "Click to focus this section in the article body.",
        status: getOutlineStatus(heading, draft.body),
      })),
    [activeHeading, draft.body, draft.outline],
  );

  const qaHref = `/qa?contentType=article&articleId=${encodeURIComponent(draft.id)}`;
  const previewHref = `/match/${encodeURIComponent(draft.matchId)}`;

  function updateDraft(patch: Partial<EditorDraft>) {
    setDraft((current) => ({
      ...current,
      ...patch,
    }));
  }

  function handleSaveDraft() {
    const nextDraft = {
      ...draft,
      status: "draft" as const,
    };

    upsertArticle(
      draftToArticle(
        nextDraft,
        localArticles.find((article) => article.id === nextDraft.id),
      ),
    );
    updateMatch(nextDraft.matchId, {
      status: "qa",
      updatedAt: new Date().toISOString(),
      workflowStep: "qa_article",
    });
    setDraft(nextDraft);
    setSaveState("Draft saved");
  }

  function handleSendToQa() {
    const nextDraft = {
      ...draft,
      status: "in_review" as const,
    };

    upsertArticle(
      draftToArticle(
        nextDraft,
        localArticles.find((article) => article.id === nextDraft.id),
      ),
    );
    setDraft(nextDraft);
    setSaveState("Sent to QA");
    router.push(qaHref);
  }

  function handleOutlineSelect(heading: string) {
    setActiveHeading(heading);
    bodyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleAddLink() {
    const cleanLink = newLink.trim();

    if (!cleanLink || draft.internalLinks.includes(cleanLink)) {
      return;
    }

    updateDraft({
      internalLinks: [...draft.internalLinks, cleanLink],
    });
    setNewLink("");
  }

  function handleRemoveLink(link: string) {
    updateDraft({
      internalLinks: draft.internalLinks.filter((item) => item !== link),
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-lg border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-stone-950">{draft.articleType} source article</p>
          <p className="mt-1 text-sm text-stone-600">
            Autosave indicator: {saveState}
          </p>
        </div>
        <StatusPill tone={guardrailScan.status === "pass" ? "green" : guardrailScan.status === "fail" ? "red" : "amber"}>
          {guardrailScan.status}
        </StatusPill>
      </div>

      <RichTextToolbar />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div ref={bodyRef}>
          <ArticleCanvas
            body={draft.body}
            deck={draft.deck}
            metaDescription={draft.metaDescription}
            onBodyChange={(body) => updateDraft({ body })}
            onDeckChange={(deck) => updateDraft({ deck })}
            onMetaDescriptionChange={(metaDescription) =>
              updateDraft({ metaDescription })
            }
            onSaveDraft={handleSaveDraft}
            onSendToQa={handleSendToQa}
            onTitleChange={(title) => updateDraft({ title })}
            previewHref={previewHref}
            statusLabel={draft.status.replace("_", " ")}
            title={draft.title}
          />
        </div>

        <div className="space-y-5 xl:sticky xl:top-24 xl:self-start">
          <ArticleOutline
            activeHeading={activeHeading}
            items={outlineItems}
            onSelect={handleOutlineSelect}
          />
          <GuardrailsPanel scan={guardrailScan} />
          <InternalLinksPanel
            links={draft.internalLinks}
            newLink={newLink}
            onAddLink={handleAddLink}
            onNewLinkChange={setNewLink}
            onRemoveLink={handleRemoveLink}
          />
        </div>
      </div>
    </div>
  );
}
