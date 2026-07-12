# Approved X Thread Pattern

BetKulture X threads should turn one strong article idea into a short football conversation.

They should not copy the full article.

They should not sell certainty.

They should not sound like a betting slip.

Core rule:

**4 to 7 posts. One idea per post. Match-specific hook. Discussion-led close.**

---

# 1. Default Thread Structure

## BTG Thread

```text
Post 1: Match-specific hook
Post 2: Public read or obvious story
Post 3: Shepherd signal
Post 4: Key battle or football reason
Post 5: What could change the read
Post 6: Discussion-led close or calm article CTA
ATG Thread
Post 1: Final result + review hook
Post 2: What the pre-match read got right
Post 3: What changed during the match
Post 4: Picks review or Betting IQ lesson
Post 5: Discussion-led close

Best default length:

5 posts
2. Thread Copy Rules

Each post should include:

{
  "post_number": 1,
  "copy": "",
  "purpose": ""
}

Keep each post tight.

Element	Limit
Hook post	18 to 35 words
Middle posts	25 to 55 words
Closing post	20 to 45 words
Full thread	180 to 420 words
3. Hook Style

Good hooks:

Argentina get the louder public read, but Shepherd is tapping the brakes.
This match is not just Messi vs Salah.
The market sees Argentina. Shepherd sees draw risk.
Egypt do not need to dominate. They need to make the match uncomfortable.
The final score is not the whole ATG story.

Avoid:

Big match today
Who are you backing?
This one is a banker
Sure pick today
Bet now
Copy this slip
This must land
4. Approved BTG X Thread Example
{
  "platform": "X",
  "content_type": "thread",
  "fixture": "Argentina vs Egypt",
  "thread_title": "Argentina vs Egypt BTG Thread",
  "posts": [
    {
      "post_number": 1,
      "copy": "Argentina vs Egypt is not just Messi vs Salah.\n\nArgentina bring control and quality. Egypt bring Salah, African interest, and a route to make this uncomfortable.",
      "purpose": "Open with the match-specific hook."
    },
    {
      "post_number": 2,
      "copy": "The obvious public read is Argentina.\n\nThey should have more of the ball, more territory, and more players who can decide the game from one clean moment.",
      "purpose": "Explain the public or market read."
    },
    {
      "post_number": 3,
      "copy": "But Shepherd is tapping the brakes.\n\nThe draw carries the strongest signal, so this preview should not run only on Argentina’s reputation.",
      "purpose": "Introduce the Shepherd angle."
    },
    {
      "post_number": 4,
      "copy": "Egypt’s route is clear: stay compact, protect central spaces, avoid cheap turnovers, and find Salah or Marmoush quickly when the ball is won.",
      "purpose": "Explain the football route for Egypt."
    },
    {
      "post_number": 5,
      "copy": "Argentina’s danger zone is Messi between the lines.\n\nIf he receives cleanly there, Egypt’s block can bend fast. If Egypt force Argentina wide, the draw warning stays alive.",
      "purpose": "Explain what could change the read."
    },
    {
      "post_number": 6,
      "copy": "That is the tension before kickoff:\n\nArgentina have the quality, but Shepherd is asking whether Egypt can keep this close longer than the market expects.\n\nSignal, not certainty.",
      "purpose": "Close with discussion-ready tension and responsible framing."
    }
  ],
  "cta": "Read the full BetKulture preview.",
  "responsible_note": "Signal, not certainty. 18+ only."
}
5. Approved ATG X Thread Example
{
  "platform": "X",
  "content_type": "thread",
  "fixture": "Argentina vs Egypt",
  "thread_title": "Argentina vs Egypt ATG Thread",
  "posts": [
    {
      "post_number": 1,
      "copy": "Argentina vs Egypt gave us a useful post-match lesson.\n\nThe final result matters, but the road to that result matters too.",
      "purpose": "Open with post-match review hook."
    },
    {
      "post_number": 2,
      "copy": "The pre-match draw warning was not empty noise.\n\nEgypt kept the game tight enough to show why a simple favourite story was too thin.",
      "purpose": "Explain what the BTG read got right."
    },
    {
      "post_number": 3,
      "copy": "Argentina’s quality still mattered.\n\nThat is the balance: a favourite can face real match risk and still find the decisive moment.",
      "purpose": "Explain the match reality."
    },
    {
      "post_number": 4,
      "copy": "That is why probability is not prediction.\n\nA strong signal can explain risk. It does not promise the final score.",
      "purpose": "Add Betting IQ lesson."
    },
    {
      "post_number": 5,
      "copy": "The ATG review should ask: what held up, what changed after kickoff, and what should we learn before the next match?",
      "purpose": "Close with discussion-led review question."
    }
  ],
  "cta": "Read the full After The Game review.",
  "responsible_note": "Post-match reviews are for learning, not certainty claims."
}
6. Bad X Thread Pattern
{
  "platform": "X",
  "content_type": "thread",
  "fixture": "Argentina vs Egypt",
  "posts": [
    {
      "post_number": 1,
      "copy": "Argentina vs Egypt is the banker today. Argentina will win."
    },
    {
      "post_number": 2,
      "copy": "Shepherd confirms Argentina. This is the safest pick."
    },
    {
      "post_number": 3,
      "copy": "Main picks: Argentina Win, Over 2.5, Messi to score. Copy this before kickoff."
    },
    {
      "post_number": 4,
      "copy": "Bet now. This one must land."
    }
  ]
}

Why this fails:

banker language
guaranteed outcome
claims Shepherd confirms result
pressure CTA
copy-slip framing
no discussion close
no responsible match context

Expected QA result:

{
  "status": "block",
  "severity": 1,
  "reason": "The thread uses guaranteed-outcome language, pressure CTA, and tipster-coded framing.",
  "can_publish": false
}
7. QA Checklist

Approve only if:

thread has 4 to 7 posts
first post has a match-specific hook
each post carries one idea
Shepherd signal is explained where relevant
thread uses the saved ArticleSourceObject
closing post invites discussion or uses a calm CTA
no guaranteed-outcome language
no pressure-led CTA
no banker, slip, or cashout language
thread sounds like X, not a blog article
8. Output Schema
{
  "asset_id": "",
  "platform": "X",
  "content_type": "thread",
  "fixture": "",
  "source_object_id": "",
  "thread_title": "",
  "posts": [
    {
      "post_number": 1,
      "copy": "",
      "purpose": ""
    }
  ],
  "cta": "",
  "responsible_note": "",
  "quality_checks": {
    "thread_length_ok": true,
    "one_idea_per_post": true,
    "match_specific": true,
    "source_grounded": true,
    "shepherd_grounded": true,
    "discussion_led_close": true,
    "responsible_language": true,
    "no_pressure_cta": true
  }
}
9. Regeneration Instruction

If the thread is too generic, too article-like, too risky, or not grounded in the saved article, regenerate with:

Rewrite this as a short BetKulture X thread. Use 4 to 7 posts, one idea per post, a match-specific hook, Shepherd-grounded insight, human football language, and a discussion-led close. Use the saved ArticleSourceObject and active MatchRecord. Avoid guaranteed-result language, pressure-led CTAs, copy-slip phrasing, banker language, and generic football filler.
Final Rule

A BetKulture X thread should feel like a sharp football conversation with structure.

It should make the match angle easy to understand, easy to discuss, and safe to publish.