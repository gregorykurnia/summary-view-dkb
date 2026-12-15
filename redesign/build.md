# Build: the approved redesign on the real data

**Design to match:** `redesign/design/directions/opening-2-distribution/` (`index.html` and `people.html`). It is approved:
match its layout, type, spacing, colours and words at every width. `redesign/design/decisions.md` holds the owner's
decisions. Ignore the other directions. Do not apply `design-preferences.md` or any house style.

**Stack:** stay on this repo's Next.js 14, React 18, Tailwind 3 and TypeScript; add no dependency. Manrope through
`next/font/google`. Light only. Charts are plain HTML and CSS, so remove `recharts` once nothing uses it.

## Must not change
- `data/`, `lib/parseExcel.ts`, and both files under `app/api/`. Scores, grades and how they are calculated stay exactly
  as they are. Grade rules, the Core flag and the period counts come from there; don't re-derive them differently.
- Never show or use the `feedback`, `srStatus`, `lrStatus` or `reportTo` fields.

## Screens
`/` is the overview (opening, Divisions, Periods, Follow-up, with anchor links that mark the current section). `/people`
is the list. On a phone the links sit in the bottom bar, as designed.

**Opening.** Every figure computed from the data. "Incomplete" is grade `-`; if anyone is `Not Eligible`, show that as its
own line, otherwise leave it out. The Indonesian summary is built from the real numbers and keeps what today's
summary says (`components/SummaryTab.tsx`): total, B count and share, A, C, D, average, the largest division, and the
people who have a competency score but no KPI score, by name. Lead with the designed sentence; put the rest in a second,
quieter paragraph. The guide holds the grade meanings and ranges and the plain-Indonesian explanation of standard
deviation from `components/ScoreAnalysisTab.tsx`.

**Divisions.** All functions / Core / Supporting recalculates the division rows for that group (the mock shows sample
people there; replace that). Divisions with nobody in the group are left out, and the company mark becomes that group's
share, labelled to say so. Sort by Division, People, Average, At B or above; start with most people first. Each row opens
to show that division's count and share in every grade, in the same style as an open person. Strip " Division" from names.
Divisions with no scored person show a dash for the average.

**Periods.** From `/api/pa-period-data`. Show "rated" counts only: don't print a total for Core next to the heading, because that
source counts Core differently from the opening and two totals would confuse. Keep the Indonesian insight from
`components/PeriodInsightCard.tsx` as a quiet paragraph, with wording that stays true whichever way the numbers move.

**Follow-up.** High performers is S and A, Needs attention is D (lowest score first). Show the first 5 of each, then
"All N" linking to `/people?grade=…`. If S is empty, link to A only; otherwise make `/people` accept both.

**People.** Search by name, filter by division, grade and function, and sort, all working together, with the number of
matches. Sort by clicking a column header, again to reverse: Name, Position, Division, Grade, Final, KPI, Competency. The
"Sort by" menu offers the same plus Department and Function, and is how phones sort. Header and menu always agree, the
sorted column shows its direction (`aria-sort`), and people without the sorted score always come last, both ways. Start
with Final, high to low. 25 per page with clear Previous and Next; any change of search, filter or sort returns to page 1.
Search, filters, sort and page live in the URL, so Back and shared links work. Rows open with the keyboard too.

**States.** Loading (quiet placeholders that don't jump), could not load with a Try again button, nobody matches with a
Clear filters button, and a person or division with missing scores ("no score").

## How to work
- Fetch data the way the app does now (client side from the two APIs), once for both screens if that stays simple.
- Put sorting, filtering and the statistics in small pure functions in `lib/`, with tests run by `node --test` (Node runs
  TypeScript directly). Cover: missing scores last in both directions, ties kept in a stable order by name, filters combined,
  median, share at B or above, and an empty group. Add `"test"` to `package.json`.
- Delete the old components once replaced. Set `lang` correctly on the Indonesian paragraphs.
- Real names reach 39 characters, positions 66, divisions 41. Nothing may overflow from 320 to 1920 wide. AA contrast, visible
  focus, 44px targets, reduced motion respected.

## Done when
`npx tsc --noEmit`, `npm test` and `npm run build` pass, and you have looked at both screens in a local browser on real data at
390 and 1440 beside the approved HTML and fixed what differs. Use port 3418 and stop only what you started. Never print or
copy real people's names or scores into files, logs or your report. Don't commit, push or deploy. Report what you built, what
differs from the design and why, and the check results.
