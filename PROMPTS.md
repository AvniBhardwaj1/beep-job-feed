You are helping me finish a hiring task for a company called Beep. I have about 60-90 minutes. Work fast, stay honest, and don't over-engineer.

## THE TASK
I have a small Python repo, job-feed-starter.zip, with 325 fictional job posts (a "fresher job feed"). 
1. Unzip it, run `pip install pytest` and `pytest -q`. Exactly 3 tests fail.
2. Fix the CODE so they pass. NEVER edit the tests. Read ISSUE.md first.
3. Then do the FRONTEND track: one mobile-first page showing the fresher feed with a city filter and a search box, deployed publicly.
4. Write NOTES.md (max 10 lines).
5. Push to a public GitHub repo.
The company runs HIDDEN TESTS on my code, so keep every existing function name, file name, and signature exactly as they are.

## STEP 1: DIAGNOSE BEFORE FIXING
- Run `pytest -q` and paste me the 3 failures.
- Read ISSUE.md and the code under jobfeed/.
- For EACH failing test, tell me in one or two plain sentences: what the test expects, what the code does instead, and the root cause. 
- Check for the usual traps: wrong date or timezone handling, case-sensitive city or role matching, whitespace in city names (" Pune" vs "Pune"), duplicates, None/empty fields, off-by-one in "fresher" experience filters, sorting order, and mutating input lists.
- Then fix with the smallest change that works. No rewrites.
- Run pytest again. All tests must pass. Also scan the data for edge cases the hidden tests might hit, and handle them. Do not hardcode answers to the tests.
- Keep a running log of what you changed and anything you tried and deleted. I need it for NOTES.md.

## STEP 2: FRONTEND TRACK
Even though this is the frontend track, ALSO add this to jobfeed/feed.py as a small bonus, because it's cheap and the hidden tests may touch it:
  search(jobs, city=None, role_contains=None, fresher_only=True)
  - city match is case-insensitive and trims whitespace
  - role_contains is a case-insensitive substring match on the role/title
  - fresher_only=True keeps only fresher posts (use the repo's own definition of fresher; don't invent one)
  - returns a new list and never mutates the input
  - add 2-3 tests of my own in a NEW test file (tests/test_search_extra.py), not in the existing test files

Page build:
- Write a tiny script (scripts/export_jobs.py) that uses the repo's own (fixed) code to export the fresher feed to web/jobs.json. The frontend must use the fixed Python logic's output, not a second copy of the filtering rules.
- Build plain HTML + CSS + vanilla JS in web/ (index.html, style.css, app.js). No framework, no build step, no npm dependencies. It must load fast on a cheap phone.
- Features:
  - A header with the title and a live count ("42 fresher jobs")
  - A search box that filters as you type (debounced about 150ms), matching role or company
  - A city filter as horizontally scrollable pill chips: "All" first, then the unique cities from the data sorted alphabetically. Tapping a chip selects it, and only one is active at a time.
  - Job cards in a single column (2 columns from 768px up)
  - An empty state ("No jobs match. Try another city or clear the search.") with a Clear filters button
  - A loading state and an error state if jobs.json fails to load
  - Accessible: labels on inputs, visible focus rings, aria-pressed on chips, aria-live on the count, 44px minimum tap targets, semantic HTML
  - Escape all data before putting it in the DOM (use textContent, not innerHTML with raw data)

## DESIGN SPEC (follow exactly)
Mood: warm, friendly, "first step in your career." Not corporate and not neon. Clean, with generous whitespace.

Palette, only 3 colours (plus tints made from them with opacity):
- Cream  #FBF7F0: page background and card surface tint
- Deep Ink  #17203A: all text, header band, borders at 12% opacity
- Saffron  #FFB020: the single accent. Active chip, primary button, focus ring, badges. Always put Ink text on Saffron, never white (contrast).
Define them as CSS variables (--cream, --ink, --saffron). Don't use any other hue. Greys are only Ink at lower opacity.

Typography:
- Google Font "Poppins" 600 for headings and "Inter" 400/500 for body, with system-ui fallback. Base 16px, line-height 1.5.
- The job title is 17-18px semibold. Company and meta text is 14px at 70% ink.

Layout and components:
- Sticky top header in Ink with a cream title, a saffron small dot logo, and the job count on the right
- Below the header, a sticky controls bar on cream: the search input (full width, 12px radius, 1px ink/15% border, search icon via inline SVG) and the chip row under it
- Chips: pill shape, 1px ink/20% border, cream fill. Active = saffron fill, ink text, and slightly bolder.
- Card: white-ish cream (#FFFDF9), 16px radius, 1px ink/10% border, soft shadow (0 2px 8px ink/6%), 16px padding, 12px gap between cards. Contents: job title, company, a row of small badges (city, experience, salary if present in the data), and a posted date shown as relative time ("3 days ago"). A full-width "View details" or "Apply" button in saffron if the data has a link, otherwise omit it.
- Badges: 12px text, ink at 8% background, 999px radius
- Subtle motion only: 150ms transitions on chip/button hover and press, and cards fade in. Respect prefers-reduced-motion.
- Mobile first at 360px width. Test at 360, 768, and 1280. Nothing may overflow horizontally.
- Add a favicon (inline SVG data URI), a theme-color meta tag set to #17203A, and proper title/description meta tags.

## STEP 3: DEPLOY
- Deploy the web/ folder as a static site (Vercel, Netlify, or GitHub Pages, whichever I'm already logged into; ask me if unsure). 
- Confirm the live URL loads jobs.json and the filters work. Give me the URL.
- Make sure the URL is public with no login wall.

## STEP 4: NOTES.md (max 10 lines, hard limit)
Three short sections in this order: what broke, what I changed, what I threw away. Plus one honest line on what I couldn't do or didn't test.
Voice rules:
- First person, plain words, short sentences. Like I'm explaining it to a friend who codes.
- Say the actual thing: "the city filter was case-sensitive so 'pune' returned nothing", not "an issue with string comparison logic".
- No buzzwords, no "robust", "seamless", "leverage", "comprehensive", "ensure", no em-dash chains, no bullet-point-of-three patterns, no wrap-up sentence.
- Mention real file or function names. Admit mistakes and dead ends.
- Style sample to imitate (Avni's writing): [PASTE 5-6 LINES OF AVNI'S WRITING HERE. If I leave this empty, use the rules above.]

## STEP 5: REPO + SUBMISSION PREP
- Repo structure: original jobfeed/ and tests/ untouched except for the fixes, plus web/, scripts/, NOTES.md, a short README.md with run instructions, and PROMPTS.md.
- PROMPTS.md: save the exact prompts I used in this session, unedited. The form requires them.
- Run the full pytest suite one last time and show me the output.
- git init, commit in small meaningful commits (fix per bug, then search, then frontend, then notes), create a PUBLIC GitHub repo, and push. Give me the repo link.
- Finally give me a submission checklist: GitHub link (for "link to your answer sheet"), live URL (for "Your answers"), the NOTES.md text to paste, and the prompts.

## RULES
- Never edit the existing tests.
- Never fake a pass, and never hardcode results.
- If something fails or you can't do it, say so plainly and tell me. I'll write it into the form, since honest limits score higher than polished claims.
- Ask me before anything destructive or anything that needs my accounts or credentials.
- I may be asked to change this code live on a call, so keep the code simple enough for me to explain line by line. Add a short comment only where the logic isn't obvious.
