# Brief: the other four tabs, in the approved style

## The job
The owner has chosen the restyled Summary and Employee List of a performance appraisal report. Now design the other four tabs
so that all six look like one product. The owner wants the report much nicer and more modern, but clearly still the one
they know: not a blank slate, not radically different. Make visuals look better.

It is a read-only website. DEUS, an HR consultancy, made it for its client Delamibrands, whose management and HR read it on
a laptop and on a phone. Every person, score and count here is invented.

## What is in this folder
- `approved/`: the two approved screens, as HTML and as pictures (`-laptop`, `-phone`). **This is the style. Read both files
  and look at all four pictures first.**
- `current/`: the four tabs as they look today, as pictures and as HTML. Take every word and number from the HTML. It is a
  laptop capture, so for the phone trust the pictures. `talent-mapping-box-open-*.png` shows a chosen box.
- `logo.jpeg`, and `shot.cjs`, which takes pictures of your pages.

Use only this folder. Ignore any house style, taste file or skill: the approved screens set the style.

## Follow the approved style exactly
- Copy the header, tabs, year switch, page width, gutters, panels, radius, shadow, headings, font (Figtree), colours, grade
  letters, breakpoints and scrolling behaviour (the name row slides away, the tabs stay) from `approved/`. The header must
  not move or change when someone goes from tab to tab. Same tokens, same names.
- Grade bars look like Summary's grade chart. Counts and rates that aren't grades use the headcount blue-grey. Tables and
  person lists look like the Employee List. Indonesian summaries look like the Ringkasan. Notes look like its "Catatan".
- When you need something the approved screens don't have, make the quietest thing that belongs with them.

## The four tabs
Every section, number, label, note and control stays, word for word. You may move, resize, regroup or merge sections within a
tab, and draw the same numbers better. Don't add numbers, sentences, features or controls.

1. **`division-breakdown.html`** Core Function has 5 divisions and Supporting Function 8. Today each is a card with a ring,
   grade counts and a passing rate; three have team filters. It is the longest tab: 13 tall cards that are hard to compare,
   with small text and uneven heights. Make the divisions easy to compare. The rings may become another form.
2. **`score-analysis.html`** Growth by Grade (2025 vs 2026, with two switches, a summary sentence, a chart, a table and
   notes), then the full-year results: average, median and standard deviation, average score by division, Top Performers and
   Needs Attention. 2025 stays quiet and 2026 strong. "Standard Deviation" opens a short explanation: draw it closed. Today
   the Top Performers list scrolls inside its card: show all 13 people.
3. **`performance-by-period.html`** Three groups of the same small chart: S1 and S2 for everyone, Q1 to Q3 for Core, S1 and
   S2 for Supporting, then the Insight. Today they are boxes inside boxes. The charts in one group share one scale, so
   their bars can be compared. Replace the light-bulb emoji with a line icon.
4. **`talent-mapping.html`** No year switch on this tab, as today. The four boxes keep their places (Will goes up, Skill goes
   right), their names and their colour families: Guide green, Empower blue, Direct red, Motivate amber.
   Also make **`talent-mapping-open.html`**: the same page with Empower chosen and its people listed below, using the rows at
   the end of this brief, then cut the list off with a soft fade, since there are 127.

## Rules for the files
- Each page works at every width from 360 to 1440px, with no sideways scrolling of the whole page. The phone layout is
  designed, not squeezed.
- Plain HTML with the CSS inside the file. No JavaScript, no libraries, no images except `logo.jpeg`. Charts are HTML, CSS or
  inline SVG, with bar lengths that match the numbers. Icons are line icons in the approved style, never emoji.
- The tabs link to each other: `summary.html`, `division-breakdown.html`, `employee-list.html`, `score-analysis.html`,
  `performance-by-period.html`, `talent-mapping.html`. On a phone, the open tab must be in sight; without JavaScript, do it in CSS.
- Other controls are drawn without working, with hover and keyboard focus styles.
- No text under 13px. Text contrast meets WCAG AA. It will be built in Next.js with Tailwind and Recharts.
- `README.md`, at most 15 lines: what you decided for each tab and why, and every new part that the approved screens don't have.

## Check your own work
1. After writing each page, run `node shot.cjs <file>` and open its phone and laptop pictures next to the approved ones and
   today's. Look for anything clipped, overlapping, misaligned, doubled, cramped or unlike the approved screens, and for any
   word or number that differs from today. Fix by removing or aligning before adding. Two rounds at most per page.
2. At the end, put all the laptop pictures side by side: the header, gutters, headings, panels and grade colours must match.

## People in the Empower box, S2
127 people. First ten:

| Name | Division | Team | Function |
|---|---|---|---|
| Bayu Dewanti | Brand Management | Brand Management | Core |
| Citra Wibowo | Brand Management | Brand Management | Core |
| Dewi Hidayat | Brand Management | Brand Management | Core |
| Eka Mahendra | Brand Management | Brand Management | Core |
| Hana Saputra | Brand Management | Brand Management | Core |
| Hendra Setiawan | Brand Management | Brand Management | Core |
| Kevin Anindya | Brand Management | Brand Management | Core |
| Lukman Pranata | Brand Management | Brand Management | Core |
| Maya Firmansyah | Brand Management | Brand Management | Core |
| Naufal Permata | Brand Management | Brand Management | Core |
