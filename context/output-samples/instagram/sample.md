
---

# Instagram Carousel Sample Notes

Instagram carousels should turn one strong article idea into a clean visual story.

They should not copy the full article into slides.

They should not feel like a betting slip.

They should not overload the reader with too much text.

A strong BetKulture carousel should feel:
- punchy
- visual
- low clutter
- football-native
- human
- responsible
- easy to scan
- grounded in the saved article
- clear enough for a designer to execute

Core rule:

**One slide, one idea.**

---

# 1. What An Instagram Carousel Should Do

An Instagram carousel should help the reader understand the main match angle quickly.

It should extract the best idea from the article and turn it into a visual sequence.

For BetKulture, a carousel can explain:

- the fixture story
- the main Shepherd signal
- the key battle
- what the market may be missing
- what could change the read
- top responsible market angles
- post-match lessons for ATG content
- Betting IQ concepts

It should not try to explain everything in the article.

The carousel should make someone want to read the article, join the discussion, or understand the match better.

---

# 2. Carousel Structure

Use this default structure for BTG carousels:

```text
Slide 1: Fixture + main hook
Slide 2: Public or market read
Slide 3: Shepherd signal
Slide 4: Key battle
Slide 5: What could change the read
Slide 6: BetKulture angle / responsible CTA

Use this default structure for ATG carousels:

Slide 1: Final score + post-match hook
Slide 2: What happened
Slide 3: Which BTG angle held up
Slide 4: Which pick or read failed
Slide 5: Betting IQ lesson
Slide 6: Responsible review CTA

Use fewer slides when the article has one simple idea.

Use more slides only when each slide adds a clear new point.

3. Slide Copy Rules

Each slide should include:

slide_number
headline
supporting_text
visual_direction
design_note

Optional fields:

icon_direction
data_badge
responsible_note
alt_text

Keep copy tight.

Recommended limits:

Slide Element	Recommended Length
Headline	3 to 8 words
Supporting text	10 to 24 words
Data badge	1 short stat or signal
Visual direction	1 to 2 clear sentences
4. Headline Rules

Carousel headlines should be short and punchy.

Good headline examples:

The obvious read is not enough
Shepherd is tapping the brakes
Why the draw signal matters
Argentina control, Egypt patience
Salah needs transition moments
Tempo could decide the story
Signal, not certainty
What changed after kickoff
The pre-match read held up
The lesson is probability

Bad headline examples:

This is a very important football match
Both teams will want to win
Read our full article now
This is football intelligence, not guarantees
Best picks for today
Banker of the day
Easy money angle
Guaranteed win
5. Supporting Text Rules

Supporting text should explain one idea only.

Good:

Shepherd gives the draw the strongest signal, so the preview should not treat Argentina’s name value as the full story.

Bad:

Argentina are a strong team and Egypt are also a good team, so this match will be very interesting and both teams will want to win.

Good supporting text should:

use the fixture
explain the article angle
mention Shepherd where relevant
keep uncertainty visible
stay easy to scan
avoid filler
6. Visual Direction Rules

Every slide should give the designer a clear visual cue.

Use directions like:

dominant fixture headline
split layout with both teams
compact Shepherd signal card
low-clutter pitch texture
tactical board lines
player silhouette or caricature direction
small data badge
clean contrast block
responsible note strip
arrow showing tactical flow
simple “public read vs Shepherd read” comparison

Avoid directions like:

make it pop
make it viral
add cash
use betslip
show jackpot
make it look like a winning ticket
add odds code
use VIP betting badge
7. Design Style

BetKulture carousels should feel:

modern African sports media
premium but readable
football-native
calm, not sleepy
sharp, not noisy
analytical, not robotic
community-friendly, not hype-led

Use BetKulture visual rules:

Deep Green #10534A for authority and BetKulture matchday assets
Bright Green #45BF5B for accents
Vibrant Green #9FFC5E sparingly
Pale Green #CFFFB6 for soft highlights
White or light grey for readable text
Football pitch lines as subtle background texture
Low clutter
Strong spacing
Clear hierarchy

Avoid:

sportsbook ad style
casino glow
cash graphics
odds board as main visual
betslip-first layouts
jackpot styling
guaranteed-win badges
crowded text blocks
8. Platform Tone

Instagram carousel tone should be:

punchy
visual
human
direct
easy to scan
slightly more polished than WhatsApp
less formal than LinkedIn
less threaded than X

Good tone:

Argentina may get the bigger public read, but Shepherd is not letting this preview become too comfortable.

Bad tone:

The probabilistic variance in outcome modelling provides a robust analytical content opportunity.

Also bad:

Argentina Win is the banker. Save this slip.
9. Good BTG Carousel Example
Input Article Angle

Argentina vs Egypt
Main angle: Argentina control vs Egypt resistance
Shepherd angle: draw signal is strongest
Responsible note: Argentina are better, but this is not a simple walkover

Output Carousel
{
  "platform": "Instagram",
  "content_type": "carousel",
  "fixture": "Argentina vs Egypt",
  "carousel_title": "Argentina vs Egypt: the draw signal matters",
  "slides": [
    {
      "slide_number": 1,
      "headline": "Argentina vs Egypt",
      "supporting_text": "Argentina bring control and experience. Egypt bring Salah, belief, and a defensive route that can stretch the match.",
      "visual_direction": "Use a split-team layout with Argentina on one side and Egypt on the other. Keep the fixture as the dominant headline.",
      "design_note": "Deep green background, subtle pitch lines, white headline, bright green accent."
    },
    {
      "slide_number": 2,
      "headline": "The obvious read",
      "supporting_text": "The market leans heavily toward Argentina because of quality, reputation, and knockout experience.",
      "visual_direction": "Show Argentina as the larger public-read block, with a small market perception badge.",
      "design_note": "Use clean hierarchy. Avoid odds-board styling."
    },
    {
      "slide_number": 3,
      "headline": "Shepherd says slow down",
      "supporting_text": "The draw carries the strongest Shepherd signal, so this preview should not run only on reputation.",
      "visual_direction": "Create a compact Shepherd signal module with Draw highlighted as the key warning.",
      "design_note": "Use bright green for the signal highlight, not red-alert styling."
    },
    {
      "slide_number": 4,
      "headline": "Where Egypt can survive",
      "supporting_text": "Egypt need compact defending, clean first passes, and early transition moments for Salah or Marmoush.",
      "visual_direction": "Use a simple tactical board visual showing Egypt’s compact block and transition arrow.",
      "design_note": "Keep text short and give the tactical shape room to breathe."
    },
    {
      "slide_number": 5,
      "headline": "Where Argentina can break it",
      "supporting_text": "If Messi receives between the lines, Egypt’s block can bend quickly.",
      "visual_direction": "Show a central pocket between midfield and defence with a small Messi marker or playmaker icon.",
      "design_note": "Use one focal point only. Do not crowd the slide with player stats."
    },
    {
      "slide_number": 6,
      "headline": "Signal, not certainty",
      "supporting_text": "Argentina have the quality, but Shepherd’s draw warning makes tempo and team news important before any final read.",
      "visual_direction": "Use a calm final card with fixture, responsible note, and article CTA.",
      "design_note": "Include small 18+ note where required. Avoid pressure-led CTA."
    }
  ],
  "caption": "Argentina may get the louder public read, but Shepherd is asking a different question. Can Egypt keep this close long enough for the draw signal to matter?",
  "responsible_note": "Signal, not certainty. 18+ only.",
  "cta": "Read the full preview on BetKulture."
}
10. Good ATG Carousel Example
Input Article Angle

Egypt held Argentina for long spells, but Argentina’s quality decided the match late.
The ATG review explains what the pre-match draw warning got right and what changed.

Output Carousel
{
  "platform": "Instagram",
  "content_type": "carousel",
  "fixture": "Argentina vs Egypt",
  "carousel_title": "What Argentina vs Egypt taught us",
  "slides": [
    {
      "slide_number": 1,
      "headline": "Argentina survived the test",
      "supporting_text": "Egypt made the match uncomfortable, but Argentina found the moment that mattered.",
      "visual_direction": "Use final score treatment with a calm review-style layout.",
      "design_note": "Avoid celebration overload. Keep it analytical."
    },
    {
      "slide_number": 2,
      "headline": "The warning was real",
      "supporting_text": "Shepherd’s draw-risk signal made sense because Egypt kept the game tight for long spells.",
      "visual_direction": "Show a simple before-and-after signal card.",
      "design_note": "Use a review badge: Pre-match read checked."
    },
    {
      "slide_number": 3,
      "headline": "Egypt’s plan worked early",
      "supporting_text": "Their compact shape slowed Argentina and made central spaces harder to reach.",
      "visual_direction": "Use defensive block illustration with low clutter.",
      "design_note": "Keep text under 20 words."
    },
    {
      "slide_number": 4,
      "headline": "Quality still matters",
      "supporting_text": "Argentina’s best players eventually found the pockets Egypt were trying to protect.",
      "visual_direction": "Use a tactical pocket visual with one bright highlight.",
      "design_note": "Avoid making this sound inevitable."
    },
    {
      "slide_number": 5,
      "headline": "The Betting IQ lesson",
      "supporting_text": "A strong signal can explain risk without guaranteeing the final result.",
      "visual_direction": "Use clean lesson-card layout with one icon.",
      "design_note": "This should feel educational, not smug."
    }
  ],
  "caption": "The pre-match draw warning was not noise. Argentina still had the quality, but Egypt made the read worth reviewing.",
  "responsible_note": "Post-match reviews are for learning, not certainty claims.",
  "cta": "Read the full After The Game review."
}
11. Bad Carousel Example
{
  "platform": "Instagram",
  "content_type": "carousel",
  "fixture": "Argentina vs Egypt",
  "slides": [
    {
      "slide_number": 1,
      "headline": "Argentina will win",
      "supporting_text": "Argentina are too strong and this is the safest pick today. Egypt will struggle because Argentina have better players.",
      "visual_direction": "Use a winning ticket design with cash and odds."
    },
    {
      "slide_number": 2,
      "headline": "Best bets",
      "supporting_text": "Argentina Win, Over 2.5, Messi to score and Argentina clean sheet are the best picks. Copy this before kickoff.",
      "visual_direction": "Show betslip code and jackpot badge."
    }
  ]
}
Why This Is Bad

Problems:

guaranteed outcome language
betslip-first structure
too much text per slide
pressure-led CTA
cash and jackpot visuals
ignores Shepherd signal
ignores responsible language
not BetKulture-native
not safe for publishing

Expected QA result:

{
  "status": "block",
  "severity": 1,
  "reason": "The carousel uses certainty language, betting pressure, betslip visuals, and ignores the saved article angle."
}
12. Carousel QA Checklist

Before saving or approving an Instagram carousel, check:

Does each slide have one clear idea?
Are headlines short and punchy?
Is supporting text low-clutter?
Does the carousel use the saved article angle?
Does it include the Shepherd signal where relevant?
Does it avoid guaranteed-outcome language?
Does it avoid betslip, cash, jackpot, and pressure CTA visuals?
Does it feel visual, not article-like?
Does it fit Instagram rather than X, LinkedIn, or Blog?
Is the CTA calm and non-pressuring?
Is the responsible note included where needed?
Would a designer know what to create from this?

If the answer to two or more is weak, revise.

13. Carousel Output Schema

The Social Atomiser should return Instagram carousel outputs in this structure:

{
  "asset_id": "",
  "platform": "Instagram",
  "content_type": "carousel",
  "fixture": "",
  "source_object_id": "",
  "carousel_title": "",
  "slides": [
    {
      "slide_number": 1,
      "headline": "",
      "supporting_text": "",
      "visual_direction": "",
      "design_note": "",
      "icon_direction": "",
      "data_badge": "",
      "alt_text": ""
    }
  ],
  "caption": "",
  "responsible_note": "",
  "cta": "",
  "quality_checks": {
    "one_idea_per_slide": true,
    "low_clutter": true,
    "platform_fit": true,
    "article_grounding": true,
    "responsible_language": true
  }
}
14. Regeneration Instruction

If an Instagram carousel is too long, too generic, too article-like, or unsafe, regenerate it with this instruction:

Rewrite this as a BetKulture Instagram carousel. Use one article idea per slide, punchy headlines, low-clutter supporting text, clear visual direction, and responsible football language. Ground the carousel in the saved ArticleSourceObject and Shepherd interpretation. Avoid betting-slip visuals, cash imagery, jackpot styling, guaranteed-result language, and pressure-led CTAs.
15. Final Rule

A BetKulture Instagram carousel should not feel like an article chopped into boxes.

It should feel like a clean visual story built from the article’s strongest idea.
