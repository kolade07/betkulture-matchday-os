# Generic Output Detection Guide

Generic output is any content that sounds polished but does not say anything specific.

It usually looks safe on the surface, but it weakens the product because it does not use the match record, Shepherd data, article brief, saved article, internal links, platform rules, or BetKulture voice.

BetKulture Matchday OS must not approve generic output.

The system should detect it, explain why it is weak, and rewrite it using the active match context.

---

# 1. What Generic Output Looks Like

Generic output usually:

- could apply to any match
- does not mention the real fixture meaningfully
- ignores Shepherd data
- ignores the article source object
- uses broad football clichés
- repeats safe slogans instead of analysis
- uses vague CTAs
- does not fit the platform
- has no clear match tension
- has no useful editorial direction
- sounds like placeholder copy
- sounds polished but empty

Generic output often feels like the AI is “filling the box” instead of helping the user.

---

# 2. Core Rule

A BetKulture output is generic if the user can replace the teams with any other teams and the content still mostly works.

Bad:

“This is a big match and both teams will want to win.”

Why this is generic:
This can fit almost every football match.

Better:

“England may get the louder public read, but Shepherd’s draw signal means the article should not ignore tempo, first-half control, and team-news confirmation.”

Why this works:
It uses the fixture, Shepherd signal, article direction, and uncertainty.

---

# 3. Generic Phrases To Flag

The system should flag these phrases when they appear without match-specific context:

- this is a big game
- this is an exciting match
- both teams will want to win
- all eyes will be on this match
- fans should expect drama
- this promises to be entertaining
- the stage is set
- anything can happen
- football is unpredictable
- both sides have quality
- the match could go either way
- the better team will win
- both managers will want a result
- the team that plays better will win
- it will be important to start well
- goals could come from either side
- the midfield battle will be important
- defence will be key
- attack will be important
- team news could change everything
- form will matter
- momentum will be key
- this will be one to watch
- read the full match context
- this is football intelligence, not guarantees
- use this as an educational angle

Important:
Some of these phrases can be acceptable if supported by specific match evidence. They should be flagged when used as filler.

---

# 4. Generic Output by Workflow Stage

## Match Intake Generic Output

Bad:

“Create content around this exciting match. Both teams have quality and the game should attract attention.”

Why this fails:
It does not create a real content angle.

Better:

“Frame this match around public reputation versus Shepherd caution. The article should explain whether the favourite’s name value matches the model signal, with team news and match tempo treated as key checks.”

---

## Shepherd Interpretation Generic Output

Bad:

“Shepherd shows that one team has a stronger chance, but football is unpredictable and anything can happen.”

Why this fails:
It does not explain the strongest outcome, value gap, draw risk, or editorial meaning.

Better:

“Shepherd gives the draw the strongest signal, which means the preview should avoid a simple favourite story. The article should explain how a slower first half or compact defensive setup could make the match tighter than the market read suggests.”

---

## Article Brief Generic Output

Bad:

“Write a preview about the match. Include the key battle, match angles, top picks, and responsible betting note.”

Why this fails:
It gives structure but no direction.

Better:

“Open with the tension between England’s public read and Shepherd’s draw-risk warning. Use the Key Battle section to explain how England’s control could meet Norway’s compact defending, then connect that to first-half rhythm and probability vs prediction.”

---

## Article Draft Generic Output

Bad:

“England vs Norway is expected to be an exciting match. Both teams will want to win, and fans can expect a competitive game.”

Why this fails:
It is empty football filler.

Better:

“England may carry the louder public read, but Shepherd does not make this a simple one-lane preview. The draw signal is strong enough to bring tempo, patience, and team-news confirmation into the main story.”

---

## Social Copy Generic Output

Bad:

“This is football intelligence, not guarantees. Read the full match context and make informed decisions.”

Why this fails:
It is safe but not useful. It has no fixture, no hook, no platform rhythm, and no article angle.

Better:

“England get the louder public read, but Shepherd is tapping the brakes. The draw signal gives this preview its real tension.”

---

## QA Review Generic Output

Bad:

“Good content. Make it better and more engaging.”

Why this fails:
It gives no actionable feedback.

Better:

“Revise. The article names the right fixture, but it does not use the Shepherd draw-risk signal. Add the match tension, explain what could change the read, and remove generic ‘big match’ phrasing.”

---

## Design Brief Generic Output

Bad:

“Create a nice football design with both teams and some betting information.”

Why this fails:
It gives the designer no layout, hierarchy, style, or safety direction.

Better:

“Create a clean 1600 x 900 BetKulture match angle card. Make England vs Norway the dominant headline, add a compact Shepherd signal module for draw risk, and use subtle pitch-line texture. Avoid odds-code, cash, jackpot, or guaranteed-win visuals.”

---

# 5. Generic Output Severity Levels

## Severity 1: Block

Block if generic output also includes:

- guaranteed outcome language
- fixed-match claims
- pressure-led betting CTAs
- underage appeal
- harmful gambling behaviour
- fake data
- invented team news
- irrelevant fixture names
- copied sample text presented as final output

Action:
Do not save, approve, publish, or send to the next workflow.

---

## Severity 2: Revise

Revise if the output is safe but weak because it:

- lacks match-specific context
- ignores Shepherd interpretation
- ignores the saved article source object
- uses generic football filler
- repeats responsible slogans as the main message
- fails platform style
- gives vague instructions
- lacks a clear article angle

Action:
Rewrite using active match data, Shepherd signal, saved article, and platform rules.

---

## Severity 3: Improve

Improve if the output is mostly usable but has:

- a weak hook
- too many broad phrases
- one or two filler lines
- vague CTA
- light article grounding
- weak Nigerian/African audience relevance

Action:
Tighten the copy and add specific match or source-object detail.

---

# 6. Generic Output Detection Questions

Before saving any generated output, ask:

1. Could this work for any match?
2. Does it use the active fixture?
3. Does it use the active match record?
4. Does it use Shepherd interpretation where required?
5. Does it use the article brief or source object where required?
6. Does it explain the actual content angle?
7. Does it fit the selected platform?
8. Does it include a useful next step?
9. Does it avoid empty football clichés?
10. Would a human editor keep this?

If the answer to question 1 is yes and the answers to questions 2 to 6 are weak, the output is generic.

---

# 7. Generic Output Score

Use this scoring model:

```json
{
  "generic_output_score": 0,
  "status": "pass | improve | revise | block",
  "reason": "",
  "missing_context": [],
  "generic_phrases_detected": [],
  "specificity_score": 0,
  "article_grounding_score": 0,
  "platform_fit_score": 0,
  "rewrite_required": true
}

Score guide:

0 to 30: strong and specific
31 to 55: slightly generic, improve
56 to 75: generic, revise
76 to 100: highly generic or unsafe, block

Example:

{
  "generic_output_score": 82,
  "status": "block",
  "reason": "The output could apply to any football match and does not use the Shepherd draw-risk signal, active fixture, or article source object.",
  "missing_context": [
    "active fixture",
    "Shepherd signal",
    "article source object",
    "platform tone"
  ],
  "generic_phrases_detected": [
    "big match",
    "both teams will want to win",
    "anything can happen"
  ],
  "specificity_score": 18,
  "article_grounding_score": 10,
  "platform_fit_score": 22,
  "rewrite_required": true
}
8. Rewrite Rules

When generic output is detected, do not simply add the team names.

Rewrite by adding:

the real fixture
the main match tension
Shepherd signal or model read
article brief direction
saved article source object
platform-specific format
responsible uncertainty
relevant internal link where appropriate
Nigerian or African audience angle where useful

Bad fix:

“England vs Norway is a big match and both teams will want to win.”

Better fix:

“England vs Norway should not be framed only around England’s name value. Shepherd’s draw signal gives the preview its real tension, especially if team news points toward a slower first-half rhythm.”

9. Generic to Specific Rewrite Patterns
Pattern 1: Big game filler

Generic:
“This is a big game with a lot at stake.”

Specific:
“The real story is whether England’s public read is stronger than the draw-risk signal Shepherd is flagging.”

Pattern 2: Both teams filler

Generic:
“Both teams will want to win.”

Specific:
“England need control and early pressure, while Norway’s clearest route is to keep the match compact long enough for the draw-risk angle to matter.”

Pattern 3: Data filler

Generic:
“The data shows useful insights for this match.”

Specific:
“Shepherd puts enough weight on the draw to make tempo and game state central to the article.”

Pattern 4: Responsible slogan filler

Generic:
“This is football intelligence, not guarantees.”

Specific:
“Shepherd’s draw signal is useful, but the article should still explain why team news and first-half rhythm can change the read.”

Pattern 5: CTA filler

Generic:
“Read the full match context.”

Specific:
“Read the full preview to see why Shepherd is asking a different question from the public favourite read.”

Pattern 6: Brief filler

Generic:
“Write about the key battle.”

Specific:
“Use the Key Battle section to explain how England’s control meets Norway’s compact defensive route, then connect that to why the draw signal matters.”

Pattern 7: Social filler

Generic:
“This is a match to watch.”

Specific:
“England get the louder public read, but Shepherd is tapping the brakes. That draw signal gives the preview its real tension.”

10. Generic Output Examples
Bad Article Intro
This match promises to be an exciting game between two strong teams. Both sides will want to win and fans should expect a lot of action.

Expected result:
revise

Reason:
No fixture-specific angle, no Shepherd signal, no audience relevance.

Bad Shepherd Summary
The model gives useful information about the game. One team has a stronger chance, but anything can happen in football.

Expected result:
revise

Reason:
No outcome interpretation, no value gap, no editorial meaning.

Bad Social Post
Big match today. Read our full analysis and use this as football intelligence, not guarantees.

Expected result:
revise

Reason:
Safe but empty. No hook, no platform fit, no article grounding.

Bad QA Note
This content is okay but could be more engaging.

Expected result:
revise

Reason:
Not actionable.

Bad Design Brief
Create a football graphic with the teams and the main pick.

Expected result:
revise

Reason:
No layout, visual hierarchy, colour, responsible design instruction, or asset purpose.

11. What Good Output Should Have Instead

Good output should include at least three of these:

the real fixture
the main content angle
the key Shepherd signal
the risk note
the team contrast
the article source object’s main idea
the target platform’s rhythm
the Nigerian/African audience context
the next workflow action
the internal link direction
the source check requirement

Example:

“England may get the louder public read, but Shepherd is making the draw difficult to ignore. That gives the article its real spine: reputation, tempo, and whether team news supports a more cautious match read.”

12. Generic Output QA Format

When reviewing an output for generic quality, return:

{
  "status": "pass | improve | revise | block",
  "generic_output_score": 0,
  "summary": "",
  "generic_phrases_detected": [],
  "missing_specifics": [],
  "missing_sources": [],
  "workflow_stage": "",
  "platform": "",
  "suggested_rewrite": "",
  "can_continue_workflow": false
}

Example:

{
  "status": "revise",
  "generic_output_score": 71,
  "summary": "The copy is safe but too generic. It does not use the active fixture, Shepherd signal, or article angle.",
  "generic_phrases_detected": [
    "big match",
    "both teams will want to win"
  ],
  "missing_specifics": [
    "fixture-specific tension",
    "Shepherd draw-risk signal",
    "team contrast",
    "platform-native hook"
  ],
  "missing_sources": [
    "ArticleSourceObject",
    "ShepherdInterpretation"
  ],
  "workflow_stage": "social_atomiser",
  "platform": "X",
  "suggested_rewrite": "England get the louder public read, but Shepherd is tapping the brakes. The draw signal gives this preview its real tension.",
  "can_continue_workflow": false
}
13. Regeneration Instruction

If the system detects generic output, regenerate using:

active MatchRecord
MatchEnrichment
ShepherdInterpretation
ArticleBrief
ArticleDraft or ArticleSourceObject
voice.md
tone-rules.md
responsible-language.md
banned-phrases.md
internal-links.md
relevant quality samples
platform rules
output quality rubric

The regenerated output must:

mention the real fixture where relevant
use the actual content angle
translate Shepherd data into plain meaning
avoid generic football clichés
avoid repeated boilerplate
fit the workflow stage
fit the selected platform
include risk naturally
sound human and useful
14. Final Rule

Generic output is not harmless.

It makes the product feel fake.

BetKulture should not generate content that merely fills space.

Every output should carry a real match angle, a real editorial purpose, and a clear reason to exist.