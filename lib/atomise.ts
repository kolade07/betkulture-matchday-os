import type { Article } from "@/lib/types";

function fixtureFromTitle(article: Article) {
  return article.title.split(":")[0] || article.title;
}

function responsibleLine(article: Article) {
  return `${article.responsibleWording} Responsible football discussion only.`;
}

export function generateXThread(article: Article) {
  const fixture = fixtureFromTitle(article);
  const responsible = responsibleLine(article);

  return `1/ ${fixture} is a match context story, not a certainty story.

2/ The useful angle: ${article.metaDescription}

3/ Keep the read grounded in rhythm, game states, and what could change after team news.

4/ ${responsible}`;
}

export function generateIGCarousel(article: Article) {
  const fixture = fixtureFromTitle(article);
  const responsible = responsibleLine(article);

  return `Slide 1: ${fixture}
Slide 2: Main context from the source article
Slide 3: Key battle to watch
Slide 4: What could change the read
Slide 5: ${responsible}`;
}

export function generateTikTokScript(article: Article) {
  const fixture = fixtureFromTitle(article);
  const responsible = responsibleLine(article);

  return `Hook: ${fixture} is worth reading through context, not certainty.
Beat 1: Start with the main source article angle.
Beat 2: Explain the game-state warning in plain language.
Beat 3: Remind viewers what could change after team news.
Close: ${responsible}`;
}

export function generateFacebookPost(article: Article) {
  const fixture = fixtureFromTitle(article);
  const responsible = responsibleLine(article);

  return `${fixture}: ${article.metaDescription}

This post should keep the discussion football-led, cautious, and useful for readers.

${responsible}`;
}

export function generateWhatsAppTeaser(article: Article) {
  const fixture = fixtureFromTitle(article);
  const responsible = responsibleLine(article);

  return `${fixture} context note: ${article.metaDescription}

Read the full match angle before kickoff and keep uncertainty visible.

${responsible}`;
}

export function generateGraphicBrief(article: Article) {
  const fixture = fixtureFromTitle(article);
  const responsible = responsibleLine(article);

  return `Graphic title: ${fixture}
Source article: ${article.id}
Layout: headline, key battle, what could change the read, responsible footer.
Visual direction: football pitch texture, team-neutral accents, clean public-facing typography.
Footer: ${responsible}`;
}
