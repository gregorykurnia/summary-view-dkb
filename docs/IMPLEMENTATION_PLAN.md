# Plan: 2025 results and year-on-year growth

Light plan. One phase, seven rows, one folder, one fresh session per row. Read this file, then only the files a row names.

## What was asked
- **Client, must have:** last year's results in this same dashboard, so management's "how was last year?" can be answered
  with a sentence such as "most people were C".
- **Client, nice to have:** in Score Analysis, how many people got each grade in 2025 and in 2026, and the % change per
  grade. Company-wide; the client said per-person growth is not needed.
- **Owner, 22 Dec 2026:** the 2025 Employee List too, so the names behind a grade can be looked up as they can for 2026.
- **Left over from the 2026 round:** numbers that tally.

## Smallest design that does it
- 2025 becomes a second trimmed file in `data/`, loaded into the same `Employee` shape as 2026. The existing tabs then draw
  either year from the list they are given.
- One 2026 / 2025 switch in the page. Growth compares the two lists by grade.
- No database, no new dependency, no upload screen.

**Not in this plan:** per-person growth or matching people across years, 2025 Talent Mapping (the files have no such data),
2024, KPI items or written feedback, a login.

## Rules for every row
- Work on branch `history-2025`; it exists before the run and holds this plan. Row 1.1 checks it is on it. Commit and push there. **Never push to `main`: it deploys.**
- The raw 2025 file stays outside the repo; only the trimmed columns in row 1.3 go in. No name, NIK or person's score in a
  commit message, log or test; a failing check prints counts only. Screenshots stay outside the repo and are deleted by R1.
- 2025 scores are used **as recorded**. Never recalculate a 2025 semester or year score: 19 recorded
  year scores differ from the average of the available semesters by more than 0.01, and recalculating would change six grades.
- Grades come from the unrounded score through `scoreGrade` in `lib/grades.ts`. This matches the grade HR recorded for all
  2025 scores. Don't change its bands.
- Stay on Next.js 14, React 18, Tailwind 3 and recharts, in the current card style. Light only.
- Existing copy stays in its language: labels in English, the Ringkasan and Insight boxes in Indonesian. Numbers keep today's
  form everywhere (29.6%, 1,400%).
- Each screen row starts by taking shots of the tabs it will change, as the "before" for its own check.
- Light checks per row: `npx tsc --noEmit`, `npm run build`, and `npm test` once row 1.3 has added it. ESLint isn't installed. The app is read-only
  and has no end-to-end suite; this plan doesn't add one.
- Screen rows: look check at 390, 768 and 1440 wide on the local app with real data. Stop only the server you started.

## Facts to check against
Computed from the source files on 22 Dec 2026. A screen or file that disagrees is wrong, or the row says why.

People per grade:

| Set | Scored | A | B | C | D | Average |
|---|---|---|---|---|---|---|
| 2025 year, all | 344 | 0 | 83 | 242 | 19 | 2.76 |
| 2025 year, Core | 150 | 0 | 18 | 115 | 17 | 2.61 |
| 2025 year, Support | 194 | 0 | 65 | 127 | 2 | 2.87 |
| 2025 S1, all | 314 | 5 | 88 | 212 | 9 | 2.84 |
| 2025 S1, Core | 132 | 5 | 33 | 88 | 6 | 2.81 |
| 2025 S1, Support | 182 | 0 | 55 | 124 | 3 | 2.86 |
| 2025 S2, all | 335 | 0 | 87 | 220 | 28 | 2.72 |
| 2025 S2, Core | 144 | 0 | 25 | 92 | 27 | 2.51 |
| 2025 S2, Support | 191 | 0 | 62 | 128 | 1 | 2.89 |
| 2025 Q1, Core | 131 | 30 | 70 | 21 | 10 | 3.40 |
| 2025 Q2, Core | 130 | 4 | 6 | 45 | 75 | 1.97 |
| 2025 Q3, Core | 142 | 0 | 8 | 64 | 70 | 1.98 |
| 2025 Q4, Core | 144 | 6 | 41 | 78 | 19 | 2.66 |
| 2026 year, all | 332 | 8 | 106 | 196 | 22 | 2.84 |
| 2026 S1, all | 330 | 9 | 229 | 69 | 23 | 3.10 |
| 2026 S2, all | 331 | 10 | 79 | 203 | 39 | 2.61 |

Nobody has an S in either year. Headcount: 352 in 2025 (157 Core, 195 Support), 382 in 2026 (168 Core, 214 Support).

2025 year grades per division (nobody has an A; Operating Management, one Support person, is left out here):

| Function | Division | People | B | C | D | No score |
|---|---|---|---|---|---|---|
| Core | Brand Management | 39 | 2 | 35 | 1 | 1 |
| Core | Commercial | 48 | 10 | 38 | 0 | 0 |
| Core | E-Commerce | 18 | 3 | 7 | 8 | 0 |
| Core | Product Development | 16 | 0 | 10 | 3 | 3 |
| Core | Supply Chain Management | 36 | 3 | 25 | 5 | 3 |
| Support | Business Development & Project Management | 7 | 3 | 3 | 1 | 0 |
| Support | Commercial | 29 | 8 | 20 | 1 | 0 |
| Support | Creative & Marketing | 34 | 19 | 15 | 0 | 0 |
| Support | Finance, Accounting & Tax | 58 | 13 | 45 | 0 | 0 |
| Support | Information Technology | 26 | 12 | 14 | 0 | 0 |
| Support | People & Organization Division | 20 | 5 | 14 | 0 | 1 |
| Support | Supply Chain Management | 20 | 4 | 16 | 0 | 0 |

**Four differences between the years, each needs a note on screen where it applies:**
1. *Company KPI:* Support's S2 2026 company KPIs (Sales, CM Selling) are empty and count as 0 until the real ratings arrive on
   18 January 2027, so Support's 2026 S2 and year scores are too low. Applies to Full year and S2, for All and Support.
2. *Leavers:* the 2025 year scores include people who have since left; 2026 gives people who resigned no year score. Applies to
   Full year.
3. *Core Q3 only:* Core's S2 uses the available Q3 and Q4 results in 2025, but only Q3 in 2026. Applies to Full year and S2, for
   All and Core.
4. *Different people:* each year counts whoever was scored in it (S1: 314 and 330), so growth is a change in the spread of
   grades, not proof that the same people improved. Applies always.

## Decisions already defaulted (the owner can change them; no row waits)
- **D1. Growth opens on S1** while the S2 company KPIs are empty, because S1 has no missing ratings. It opens on Full year by
  itself once those ratings are filled in. Both are always one click away.
- **D2. Card names stay exactly as they are today** (owner, 22 Dec 2026), in both years: the plain division name, plus the
  chosen team filter as now. No row renames a card.
- **D3. 2025 people without a year score** (8) show as "Partial Data". The file's active or resigned status is as of 2026,
  not of 2025, so the 2025 views don't use it or count resignations.
- **D4. Repository and site access stay as they are** (owner, 22 Dec 2026). The owner handles access; no row changes it or
  waits for it.

## Phase 1: 2025 and growth

| # | Task | Pick | Why | Done |
|---|---|---|---|---|
| 1.1 | Make the 2026 scores and counts tally [look] | Opus 5.6 High | Ordinary screens, first of the alternation | 22 Dec 2026 |
| 1.2 | Supply Chain team filter and the Talent Mapping division list [look] | GPT-6.3 Astra High | Ordinary screens, alternation | 22 Dec 2026 |
| 1.3 | Import 2025 and the shared counting code [no look] | Opus 5.6 High | Import, first of the risky alternation | |
| 1.4 | Year switch on Summary, Division Breakdown and Performance by Period [look] | Opus 5.6 High | Ordinary screens, alternation | 22 Dec 2026 |
| 1.5 | 2025 on Employee List and Score Analysis [look] | GPT-6.3 Astra High | Ordinary screens, alternation | 22 Dec 2026 |
| 1.6 | Growth per grade in Score Analysis [look] | Opus 5.6 High | Ordinary screens, alternation | 22 Dec 2026 |
| R1 | Phase 1 review [look] | GPT-6.3 Astra High | Mostly Claude-built, so reviewed across families | 22 Dec 2026 |
| 1.F1 | Reject broken or duplicate year rows before rendering [no look] | Opus 5.6 High | Year loading and counts | 22 Dec 2026 |
| 1.F2 | Recover from failed Talent Mapping requests [look] | GPT-6.3 Astra High | Ordinary screen, alternation | 22 Dec 2026 |
| 1.F3 | Make Employee List sorting keyboard accessible [look] | Opus 5.6 High | Ordinary screen, alternation | 22 Dec 2026 |
| 1.F4 | Keep score figures visible while explaining standard deviation [look] | GPT-6.3 Astra High | Ordinary screen, alternation | 22 Dec 2026 |

### 1.1 Make the 2026 scores and counts tally
Fixes what a careful reader would catch in the current numbers before a second year is added.

Files: `components/SummaryTab.tsx`, `EmployeeTable.tsx`, `ScoreAnalysisTab.tsx`, `GradeBadge.tsx`, `lib/grades.ts`.
- The Ringkasan says most people are at B, hard-coded. Write it from the data: name the largest grade, both on a tie, and say
  "mayoritas" only above 50%. Mention each grade once. The Most Grades card uses the same result.
- Employee List with a period other than Year: people without a score in that period are left out, and the counter says
  "199 with an S2 score, of 214". With no match, the pager doesn't say "Page 1 of 0".
- A shown score never contradicts its grade: 2.9974 is grade C, so it shows 2.99, not 3.00. One `formatScore` in
  `lib/grades.ts` cuts down instead of rounding only when rounding would cross a grade line. Use it for every individual
  score and average on screen, chart labels and tooltips included.
- The grade guide starts D at 1.0, but 49 quarter scores in 2026 are below 1. Word the bands as below 2, 2 to below 3, 3 to
  below 4, 4 to below 5, and 5. `scoreGrade` stays as it is.
- Captions that call the year score "the average of S1 and S2" say "average of the semesters a person was scored in": 30
  people in 2026 have only one.

Done when:
- The Ringkasan names C as the largest grade with 196 people (59%), and B with 106.
- Employee List, Support, S2, All Grades says 199; with grade D it says 15; Support, Year, D says 4.
- No row in the Employee List shows a score that belongs to another grade than the badge beside it, in Year, S1, S2 and each
  quarter. A throwaway script reads the rendered table over all pages and prints only the number of conflicts: 0.
- The Ringkasan sentence, tried on made-up counts, reads correctly for a tie, a largest grade at 45%, and B as largest.
- Shots at the three widths show the new grade guide, the counter and the captions unclipped, and a search with no match shows
  no "Page 1 of 0".

### 1.2 Supply Chain team filter and the Talent Mapping division list
Makes the team filters add up, and stops Talent Mapping offering divisions that don't fit the chosen function.

Files: `components/DivisionTab.tsx`, `TalentMappingTab.tsx`.
- Card titles don't change (D2).
- The Supply Chain support card gets a fourth team filter, "SCM staff", for whoever the other three miss.
- Talent Mapping's division list offers only divisions with people in the chosen semester and function. If the chosen division
  drops out, the filter goes back to All. A division whose people have no ratings (Core Product Development in S2, 16 people)
  stays and says they are not mapped.

Done when:
- The four Supply Chain support filters fit the card at 390, 768 and 1440 wide, and no card title differs from the "before" shots.
- The Supply Chain support filters show 14, 10, 7 and 1, adding up to 32, and each shows its own grade list.
- Talent Mapping on Core lists every Core division and no Support-only one, in S1 and S2. With a Support-only division chosen,
  switching to Core shows All. Core Product Development in S2 shows 16 people as not mapped.

### 1.3 Import 2025 and the shared counting code
Brings the 2025 people and scores in, in the same form as 2026, with one place that counts grades for both.

Files: new `scripts/prepare-data-2025.py`, `data/pa-2025-employees.csv`, `lib/pa2025.ts`, `app/api/pa-2025-data/route.ts`,
`lib/totals.ts`, `lib/totals.test.ts`, `lib/company-kpi.ts`; edit `lib/pa2026.ts`, `app/api/pa-period-data/route.ts`,
`components/PeriodTab.tsx` and `PeriodInsightCard.tsx` (imports only), `package.json`, `tsconfig.json`. Read
`scripts/prepare-data.py` for the house pattern.

Source (outside the repo): `/home/ubuntu/.t3/userdata/attachments/c9e10cfa-6eef-4fe6-9ac3-b03ade8dc794-e81fb90b-c1f6-4ef2-91cf-1352f7448cea-csv.csv`.
The per-item file with written feedback is not needed: don't open it.
- Keep only `Function`, `Name`, `Job Position`, `Team`, `Division`, `Q1 KPI` to `Q4 KPI`, `S1 Score`, `S2 Score`,
  `PA 2025 Calibrated`, in the source's precision. NIK, KPI and competency parts, reporting lines, status, end dates and flags
  stay out: no screen shows them.
- Before writing the file, the script stops with an error on: a missing column; a function other than Core or Support; a blank
  name; a blank or duplicate NIK; a kept score that is filled in but isn't a number from 1 to 5 (blanks are
  normal; the current file passes, its lowest score is 1.0); a semester or year score without a recorded
  rating or the other way round; a rating whose first letter disagrees with its score. Quarters have no recorded rating.
- Both years share one `Employee` type with only what screens use. It gains `q4` (null for 2026); `active` is
  `boolean | null`, null for 2025. 2025 rows get an id made from the row number. A 2025 person without a year score gets grade
  `Partial` (D3), never `Resigned`.
- `lib/totals.ts` is safe for browser code: `bucket`, `PeriodBucket` and the period counts move there from `lib/pa2026.ts` and
  the period route, and every reader's import is updated.
- `growth(from, to)` in the same file returns, per grade: people and share in both years, change in people, change as a % of
  the first year, and change in share points, all from unrounded values. 0 to some is "new"; some to 0 is -100%; 0 to 0 has no
  %; a year with nobody scored is unavailable, never 0.
- Move `COMPANY_KPI_S2` to `lib/company-kpi.ts` with `s2CompanyKpiPending`, so browser code can read it without `fs`. It is
  pending while empty. Anything other than empty or exactly the two ratings, each from 1 to 5, stops the build with a clear
  error. `loadEmployees` can be given the ratings, so tests of the facts always pass the empty set and keep passing after the
  real ratings go in on 18 January.
- `npm test` runs `node --test` on `lib/*.test.ts`. Node 26 runs TypeScript directly but needs the `.ts` ending on every local
  import the tests reach, `lib/pa2026.ts` included, so set `allowImportingTsExtensions`.

Done when:
- Tests check every row of "Facts to check against" for both years, and that 2025 has 352 people, 8 of them Partial.
- Tests for `growth` cover a normal grade, 0 to 8, some to 0, 0 to 0, an empty year, and S2 grade C reading -4.3 points
  (subtracting the rounded shares would give -4.4).
- Tests with the two sample ratings from the comment in the code give the year score worked out by hand for one made-up
  Support person, and leave Core and every S1 unchanged; one rating alone is an error.
- Each stop condition of the script is tried once on made-up rows.
- The committed file has exactly the listed columns.
- `/api/pa-data` differs from before this row only in the fields named above (compare with a saved copy kept outside the repo),
  and Performance by Period still shows the same numbers.

### 1.4 Year switch on Summary, Division Breakdown and Performance by Period
Lets the client switch to last year and answer "how was last year?".

Files: `app/page.tsx`, `app/layout.tsx`, `components/SummaryTab.tsx`, `DivisionTab.tsx`, `PeriodTab.tsx`,
`PeriodInsightCard.tsx`, `PeriodBarChart.tsx`; new `components/YearSwitch.tsx`; delete `app/api/pa-period-data/route.ts`. Read
`lib/totals.ts`.
- One 2026 / 2025 switch above the content, 2026 first. The choice stays when moving between tabs, also after a visit to a tab
  without the switch. In this row it shows on these three tabs; row 1.5 adds two more. Talent Mapping stays on 2026.
  A reload starts on 2026 again.
- The page header, chart titles, stat cards, captions and notes name the year being shown. On a
  tab without the switch the header says 2026. The browser tab title names no single year.
- Summary 2025: the same cards and charts, and a Ringkasan written from the 2025 list by the same rules as 1.1. It leaves out
  the active and resigned counts (D3) and says how many had no year score. The 2025 year score is captioned "as recorded".
- Division Breakdown 2025: card titles as today (D2), and team filters under the 2025 team names (Quality Assurance, Procurement, SCM
  staff; Distribution Centre, Support staff; Inventory Control, Finance staff). Changing year sets each card back to All.
- Performance by Period is drawn from the chosen year's list. 2025 has S1 and S2 for All and Support, Q1 to Q4 for Core, and an
  Insight text that fits four quarters.
- The 18 January notes show only on 2026, and only while `s2CompanyKpiPending` is true.
- Where the 2025 numbers differ in kind from 2026, a small note says so: on Summary and Division Breakdown, that people who
  have since left are included; on Performance by Period, that Core's S2 uses Q3 and Q4.
- Each year loads and fails on its own: loading, an error with Try again, or the data; never zeros. A late answer for one year
  never shows under the other.

Done when:
- With 2025 chosen, each number on the three tabs matches "Facts to check against", every division card included, and the Ringkasan says most people were
  at C: 242 of 344 (70%).
- With 2026 chosen, the three tabs look and read as in the row's "before" shots, apart from the switch.
- No 2025 view names 2026 outside the switch, or shows "Resigned", NaN or an empty chart. The 2025 Supply Chain support filters
  show 11, 8 and 1.
- With the 2025 request blocked, 2025 shows the error, 2026 still works, and Try again recovers. With it slowed by
  five seconds, 2025 shows loading, and going back to 2026 meanwhile keeps 2026 numbers once it arrives.
- Four quarter charts fit without clipped labels at 390, 768 and 1440 wide.
- The switch works by keyboard and shows which year is on without relying on colour.

### 1.5 2025 on Employee List and Score Analysis
Lets the client look up who got a grade in 2025.

Files: `app/page.tsx`, `components/EmployeeTable.tsx`, `ScoreAnalysisTab.tsx`.
- **Employee List** follows the switch: same columns and filters, headers and period names with the chosen year
  (the Q4 column appears when Q4 is chosen, as the other quarters do). Q4 is offered
  for 2025 only, "Resigned" for 2026 only.
- Changing year keeps the search and function and goes to page 1. A period the other year lacks goes back to Year; a grade or
  division it lacks goes back to All; sorting on a column that is gone goes back to the year score.
- **Score Analysis** follows the switch for its averages, division chart and two lists; the 2025 captions say
  "as recorded". An empty Top Performers list in 2025 is
  correct (nobody has a year A) and says so in a sentence.

Done when:
- Employee List 2025: Year with grade D lists 19 people, 17 Core and 2 Support; S1 with grade A lists 5, all Core; Q4 with
  grade A lists 6. The counter agrees with the rows each time.
- On 2025 with Q4 and grade A chosen, switching to 2026 shows Year, grade A, 8 people, page 1.
- Score Analysis 2025 shows average 2.76, median 2.82, standard deviation 0.37, no Top Performers and 19 at D.
- A throwaway script reading the rendered 2025 table over all pages, in every period, finds 0 scores that contradict their
  badge; the division averages don't contradict their colour either.

### 1.6 Growth per grade in Score Analysis
Shows how the spread of grades moved from 2025 to 2026.

Files: `components/ScoreAnalysisTab.tsx`; new `components/GrowthSection.tsx`. Read `lib/totals.ts` and `lib/company-kpi.ts`.
- **Growth by Grade: 2025 vs 2026** is the first section of the tab, always shows both years, and its controls change nothing
  below it. Two controls: Full year / S1 / S2 (default from D1) and All / Core / Support.
- A chart with grades D to S along the bottom and two bars per grade, 2025 muted and 2026 in the grade's colour, by share of
  scored people, because the number of people differs per year. Each bar carries its share; the legend carries each year's
  number of people.
- Under it, a table per grade: people 2025, people 2026, change in people with %, share 2025, share 2026, change in points.
  "new" and dashes follow `growth()`.
- One Indonesian sentence written from the data: the share at B or above in both years, and the average in both. It says
  "dari karyawan yang dinilai", and doesn't claim that people improved.
- Up is not always good: more people at D is worse. Changes use plus and minus signs in plain text colour, no green or red.
- S is left out of the chart while nobody has it in either year; the table keeps it.
- The four notes from "Facts to check against", each only where it applies, one line each at 1440 wide, in one block under the table. While the company
  KPI note shows, the legend also marks 2026 "provisional".
- If either year fails to load, the section says so; it never draws one year as zero.

Done when:
- It opens on S1 today; B reads 88 to 229 people (28.0% to 69.4%), D reads 9 to 23, and the sentence says B or above went from
  29.6% to 72.1%.
- Full year, All shows A 0 to 8 as "new", B 83 to 106 (+27.7%), C 242 to 196 (-19.0%), D 19 to 22 (+15.8%).
- At 390 wide, every bar's share label is readable and none overlap, in Full year All (most notes) and S2 Support (a 0 and a
  tiny bar).
- S2, Support shows D 1 to 15 (+1,400%) without breaking the table at 390 wide, and the page itself never scrolls sideways.
- "Provisional" shows on Full year and S2 for All and Support, and not on Core or on S1.
- With the two sample ratings put in `COMPANY_KPI_S2` locally, the tab opens on Full year and every company KPI note is gone
  from the whole app. The sample ratings are not committed.

### R1 Phase 1 review
Checks the whole phase as the client would use it.
- Compare what every tab shows, in both years, with "Facts to check against".
- Walk through every tab in both years at the three widths with a throwaway browser script kept outside the repo: switch years
  quickly, block one request, filter, page. Try to answer: how was last year, which grades grew, who got D in S2 in each year.
- Confirm the branch's diff holds no 2025 column beyond the list in 1.3 and no personal data outside `data/`.
- Read all Indonesian text for grammar and for sentences that would be false if the numbers moved.
- Fix what takes a few lines, 15 minutes in all. Anything bigger becomes rows `1.F1`, `1.F2` under this one, each with the check
  that fails. Keep final 390 and 1440 shots of 2025 Summary, 2025 Division Breakdown and Growth in
  `~/shots/history-2025/` for the owner, and delete the run's other screenshots.

Done when: each check above has a result in the commit body saying what was compared and what was found (counts
  only, never just "ok"), and `npm test` and `npm run build` pass.

### 1.F1 Reject broken or duplicate year rows before rendering
In `lib/years.ts` and `lib/years.test.ts`, validate the employee list at the fetch boundary. Keep valid null scores and
distinct people with the same name. Done when tests reject a null row, missing fields, nonnumeric scores and repeated
IDs in either year. In a local browser, a broken 2025 response must offer Try again, leave 2026 usable and recover on retry.

### 1.F2 Recover from failed Talent Mapping requests
In `components/TalentMappingTab.tsx`, handle failed, stalled and invalid responses. Done when blocking the request,
returning HTTP 500 or withholding a response leads to a visible retry, with no unhandled error or false counts.
Retry must restore the filters and the 16 unmapped Core Product Development people in S2. Check all three widths.

### 1.F3 Make Employee List sorting keyboard accessible
In `components/EmployeeTable.tsx`, give each sortable header a keyboard control, clear focus, legible arrows and
the correct sort state. Done when Tab, Enter and Space reach and reverse each sort in Year and S2 in both years,
including the sticky Name column. Check that the focused control clears the pinned columns at all three widths.

### 1.F4 Keep score figures visible while explaining standard deviation
In `components/ScoreAnalysisTab.tsx`, move the help text clear of the figures and make it accessible on touch and by
keyboard. Done when the open explanation at 390, 768 and 1440 fits the viewport and overlaps none of the three
figures or labels, measured in the browser and checked in a screenshot. Verify both years.

## Owner steps (gate the release, not the build)
- [ ] *owner* Row 1.3: decide whether `data/pa-2025-employees.csv` goes to GitHub, given who can see the repository. It is only on the
  build machine, left out of git by `.git/info/exclude`; a build anywhere else fails without it. Then commit it and tick 1.3.
- [ ] *owner* Confirm D1.
- [ ] *owner* Release: merge `history-2025` into `main`, before the client's meeting on 8 January 2027.
- [ ] *owner* On 18 January 2027, fill in both ratings in `lib/company-kpi.ts` and release again; the notes and the default
  period then change by themselves.
