"use client";

import { useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { getStatusTone, StatusPill } from "@/components/shared/StatusPill";
import type {
  Article,
  Match,
  MediaAsset,
  ScorecardItem,
  ShepherdInterpretation,
} from "@/lib/types";

type MatchDetailProps = {
  atgArticle?: Article;
  btgArticle?: Article;
  match: Match;
  relatedAssets: MediaAsset[];
  scorecard?: ScorecardItem;
  shepherd?: ShepherdInterpretation;
};

type ReadTab = "BTG" | "ATG";

function formatKickoff(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}

function getFixture(match: Match) {
  return `${match.homeTeam} vs ${match.awayTeam}`;
}

function getIntroduction(match: Match, article?: Article, shepherd?: ShepherdInterpretation) {
  if (article?.body) {
    return article.body.split(/\n|\.\s/)[0].trim().replace(/\.$/, ".");
  }

  if (shepherd?.plainLanguageRead) {
    return shepherd.plainLanguageRead;
  }

  return `${getFixture(match)} is framed through football context, tactical rhythm, and uncertainty.`;
}

function getResponsibleNote(
  match: Match,
  article?: Article,
  scorecard?: ScorecardItem,
  shepherd?: ShepherdInterpretation,
) {
  return (
    article?.responsibleWording ??
    scorecard?.responsibleWording ??
    shepherd?.responsibleAngleSummary ??
    match.responsibleWording
  );
}

function getWhatCouldChangeRead(match: Match) {
  return [
    match.keyNarrative ?? "Late team news or role changes could shift the reader view.",
    "Early tempo changes could alter territory and pressure.",
    "Set-piece discipline, fatigue, and in-match game state can change the shape of the story.",
  ];
}

function getFinalScore(scorecard?: ScorecardItem, atgArticle?: Article) {
  const sourceText = `${atgArticle?.body ?? ""} ${scorecard?.summary ?? ""}`;
  const scorePattern = /\b\d{1,2}\s*[-:]\s*\d{1,2}\b/;
  const score = sourceText.match(scorePattern)?.[0];

  return score ?? "Final score not available yet.";
}

function TextSection({
  children,
  eyebrow,
  title,
}: {
  children: React.ReactNode;
  eyebrow?: string;
  title: string;
}) {
  return (
    <section className="rounded-md border border-stone-200 bg-white p-4">
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          {eyebrow}
        </p>
      ) : null}
      <h3 className={eyebrow ? "mt-2 text-base font-semibold text-stone-950" : "text-base font-semibold text-stone-950"}>
        {title}
      </h3>
      <div className="mt-3 text-sm leading-6 text-stone-600">{children}</div>
    </section>
  );
}

export function MatchDetail({
  atgArticle,
  btgArticle,
  match,
  relatedAssets,
  scorecard,
  shepherd,
}: MatchDetailProps) {
  const [activeTab, setActiveTab] = useState<ReadTab>("BTG");
  const fixture = getFixture(match);
  const keyBattle = shepherd?.outcomes[0];
  const shepherdAngles = shepherd?.outcomes ?? [];

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Fixture header
            </p>
            <h1 className="mt-2 text-3xl font-bold text-stone-950">{fixture}</h1>
            <p className="mt-3 text-sm leading-6 text-stone-600">
              {match.competition} · {match.stage} · {formatKickoff(match.kickoffAt)}
            </p>
            <p className="mt-1 text-sm leading-6 text-stone-600">{match.venue}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusPill tone={match.editorialPriority === "high" ? "amber" : "stone"}>
              {match.editorialPriority}
            </StatusPill>
            <StatusPill tone={getStatusTone(scorecard?.status)}>
              {scorecard?.status ?? "scorecard pending"}
            </StatusPill>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-lg border border-stone-200 bg-stone-50 shadow-sm">
        <div className="border-b border-stone-200 bg-white p-2">
          <div className="grid gap-2 sm:grid-cols-2">
            {(["BTG", "ATG"] as const).map((tab) => {
              const active = activeTab === tab;
              const label = tab === "BTG" ? "Read BTG" : "Read ATG";

              return (
                <button
                  aria-pressed={active}
                  className={[
                    "h-11 rounded-md px-4 text-sm font-semibold transition",
                    active
                      ? "bg-orange-400 text-white shadow-[0_0_16px_rgba(255,179,71,0.38)]"
                      : "bg-stone-50 text-stone-700 hover:bg-orange-50",
                  ].join(" ")}
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  type="button"
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === "BTG" ? (
          <article className="space-y-4 border-l-4 border-emerald-700 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                BTG read
              </p>
              <h2 className="mt-2 text-2xl font-bold text-stone-950">
                {btgArticle?.title ?? `${fixture}: before the game read`}
              </h2>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <TextSection title="Introduction">
                <p>{getIntroduction(match, btgArticle, shepherd)}</p>
              </TextSection>

              <TextSection title="Match info">
                <dl className="grid gap-2">
                  <div>
                    <dt className="font-semibold text-stone-950">Competition</dt>
                    <dd>{match.competition}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-stone-950">Round</dt>
                    <dd>{match.stage}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-stone-950">Kickoff</dt>
                    <dd>{formatKickoff(match.kickoffAt)}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-stone-950">Venue</dt>
                    <dd>{match.venue}</dd>
                  </div>
                </dl>
              </TextSection>

              <TextSection eyebrow="Key Battle" title={keyBattle?.label ?? "Tempo and control"}>
                <p>
                  {keyBattle?.summary ??
                    "The main battle is how each side manages pressure, rhythm, and space."}
                </p>
              </TextSection>

              <TextSection title="What Could Change The Read?">
                <ul className="space-y-2">
                  {getWhatCouldChangeRead(match).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </TextSection>
            </div>

            <TextSection title="Shepherd Match Angles summary">
              <p>
                {shepherd?.plainLanguageRead ??
                  "The match angle is being prepared from tactical and contextual signals."}
              </p>
              {shepherdAngles.length > 0 ? (
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {shepherdAngles.map((outcome) => (
                    <div
                      className="rounded-md border border-stone-200 bg-stone-50 p-3"
                      key={outcome.id}
                    >
                      <h4 className="text-sm font-semibold text-stone-950">{outcome.label}</h4>
                      <p className="mt-2 text-sm leading-6 text-stone-600">
                        {outcome.editorialUse}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}
            </TextSection>

            <section className="rounded-md border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                Responsible note
              </p>
              <p className="mt-2 text-sm leading-6 text-emerald-950">
                {getResponsibleNote(match, btgArticle, scorecard, shepherd)}
              </p>
            </section>
          </article>
        ) : (
          <article className="space-y-4 border-l-4 border-stone-700 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-600">
                ATG review
              </p>
              <h2 className="mt-2 text-2xl font-bold text-stone-950">
                {atgArticle?.title ?? scorecard?.headline ?? `${fixture}: after the game review`}
              </h2>
            </div>

            {!scorecard && !atgArticle ? (
              <EmptyState
                description="The post-match memory for this fixture is not ready yet. You can return to the full scorecard or continue browsing the public hub."
                primaryAction={{ href: "/scorecard", label: "Open Scorecard" }}
                secondaryAction={{ href: "/public-hub", label: "Back to Public Hub" }}
                title="No scorecard entry yet"
              />
            ) : null}

            {scorecard || atgArticle ? (
            <>
            <div className="grid gap-4 lg:grid-cols-2">
              <TextSection title="Final score">
                <p>{getFinalScore(scorecard, atgArticle)}</p>
              </TextSection>

              <TextSection title="Scorecard status">
                <div className="flex items-center gap-2">
                  <StatusPill tone={getStatusTone(scorecard?.status)}>
                    {scorecard?.status ?? "draft"}
                  </StatusPill>
                  <span>{scorecard?.headline ?? "Scorecard memory preparing."}</span>
                </div>
              </TextSection>

              <TextSection title="What held">
                <ul className="space-y-2">
                  {(scorecard?.whatHeld?.length
                    ? scorecard.whatHeld
                    : ["The review will show which pre-match ideas remained useful."]).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </TextSection>

              <TextSection title="What failed">
                <ul className="space-y-2">
                  {(scorecard?.whatFailed?.length
                    ? scorecard.whatFailed
                    : ["The review will name where the BTG read needed more evidence."]).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </TextSection>
            </div>

            <TextSection title="Learning note">
              <p>
                {scorecard?.learningNote ??
                  atgArticle?.body ??
                  "The learning note will compare the BTG read with the match once post-game review is available."}
              </p>
            </TextSection>

            <section className="rounded-md border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                Responsible note
              </p>
              <p className="mt-2 text-sm leading-6 text-emerald-950">
                {getResponsibleNote(match, atgArticle, scorecard, shepherd)}
              </p>
            </section>
            </>
            ) : null}
          </article>
        )}
      </section>

      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Related generated assets
            </p>
            <h2 className="mt-2 text-base font-semibold text-stone-950">
              Public assets for this fixture
            </h2>
          </div>
          <StatusPill tone="stone">{relatedAssets.length} assets</StatusPill>
        </div>

        {relatedAssets.length > 0 ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {relatedAssets.map((asset) => (
              <article className="rounded-md border border-stone-200 bg-stone-50 p-4" key={asset.id}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold leading-6 text-stone-950">
                    {asset.title}
                  </h3>
                  <StatusPill tone="stone">{asset.channel}</StatusPill>
                </div>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-stone-500">
                  {asset.format}
                </p>
                <p className="mt-3 text-sm leading-6 text-stone-600">
                  {asset.previewText ?? asset.content}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm leading-6 text-stone-600">
            Related public assets will appear here when available.
          </p>
        )}
      </section>
    </div>
  );
}
