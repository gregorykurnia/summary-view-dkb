# Brief: restyle the performance appraisal report

## The job
The owner's words: "a much nicer, more modern design, but still inspired by the current style and the current user
interface", "not blank slate", "don't make it radically different from right now's one".

So start from the current app. Someone who uses it today should open yours and recognise it at once, and also see
straight away that it looks far better. Make visuals look better.

It is a read-only website with one company's yearly staff appraisal results. DEUS, an HR consultancy, made it for its client
Delamibrands. The client's management and HR read it, on a laptop and on a phone. Nobody enters or edits anything.

## What is in this folder
- `current/*-laptop.png` and `current/*-phone.png`: all six tabs as they look today. **Look at all of them first.**
- `current/summary.html` and `current/employee-list.html`: today's markup and CSS for the two screens you will design. Take
  every word and number from here. They are laptop captures: on a phone, trust the pictures.
- `logo.jpeg`: the DEUS logo. `shot.cjs`: takes pictures of your pages.

Every person, score and count is invented.

Use only this folder. Ignore any house style, taste file or earlier design you know of: the current app and this brief set
the style.

## Your assignment
Your prompt names one of these two.

**Polish.** Every section stays where it is, in the same order and at about the same size. Change how everything looks:
type, spacing, colour shades, surfaces, borders, how charts and tables are drawn, controls and small details.

**Step further.** Everything Polish allows. Within a tab you may also move, resize, regroup or merge sections, and draw the
same numbers in a different kind of chart. On a phone, the Employee List may show each person in another form than
a sideways-scrolling table, if every column can still be reached. Nothing may be hard to find for someone who knows today's
version.

## What must stay, in both
- **The tabs:** the same six, same names, same order, across the top under the company name. No sidebar.
- **The header:** DELAMIBRANDS, the line under it, and the DEUS logo unchanged (don't redraw or recolour it).
- **The year switch** (2026 / 2025) above the content.
- **All content:** every number, label, note and Indonesian paragraph, word for word. Some labels are Indonesian
  and some English; leave them. Don't add numbers, sentences, features or controls.
  One exception, for Step further only: the "Period" and "Review Status" cards may be folded into something smaller, since the
  header already says the same.
- **The feel:** light, white surfaces on a pale background, blue as the main colour. The exact blue may change. Light only,
  no dark mode.
- **The grade colours:** S violet, A green, B blue, C amber, D red. Shades may change; the colour families may not.
  The letter always appears with the colour. Charts run from D on the left to S on the right, as today.
- **The Employee List's tools:** search, the four filters, the count, sortable columns with the sorted one marked, every
  column, and the page buttons.

## What is weak today
Solve these in your own way, within your assignment.
1. **Everything has the same weight.** Each section is the same white box with the same border, corner and shadow, so nothing
   leads the eye.
2. **Two of the four top cards say nothing new.** "Period 2026" and "Review Status Year End" repeat the header, as large
   as the real figures.
3. **Small text.** Legends, notes, badges and chart labels are 11 to 12px.
4. **Colours compete.** Large blocks of strong blue and amber sit next to teal headcount bars whose colour means nothing. In
   the list, the "Core" and "Support" badges use the same blue and amber as grades B and C.
5. **Charts look like library defaults.** On Summary, the legend wraps over three lines, the grade chart leaves an empty
   band below it, and a division name wraps over four lines.
6. **The most useful text is the hardest to read.** The Ringkasan is a long block of blue text on a blue box, at the bottom.
7. **The Employee List is uneven.** Names, divisions and positions wrap, so row heights jump. On a phone, text in columns
   you can't see makes some rows tall and empty, and a long name breaks in the middle of a word. On a laptop, the count
   drops to a line of its own.

## What to make
Two screens, both showing 2026, in the state the pictures show:
1. `summary.html`: the Summary tab
2. `employee-list.html`: the Employee List tab, with all 20 people of page 1, unfiltered, highest 2026 score first

And `README.md`, at most 12 lines: the idea in one sentence, the font, the main colours, what you changed and why,
and one line for each of the other four tabs on how your style would carry over to it (the division rings, the 2025 and 2026
bars, the period charts, the four talent boxes). Your style has to work for those tabs too, so look at their pictures
before you decide.

**Rules for the files**
- One page per screen that works at every width from 360 to 1440px, with no sideways scrolling of the whole page. The phone
  layout is designed, not just squeezed.
- Plain HTML with the CSS inside the file. No JavaScript, no libraries, no images except `logo.jpeg`. Charts are
  HTML, CSS or inline SVG, with bar lengths that match the numbers. Icons are inline SVG, never emoji.
- One font family from Google Fonts, with its `<link>`. Numbers in columns line up (tabular figures).
- The Summary and Employee List tabs link to each other's file. Other controls can be drawn without working; give them
  hover and keyboard focus styles.
- No text under 13px. Text contrast meets WCAG AA (4.5:1, or 3:1 for large text).
- It will be built in Next.js with Tailwind and Recharts, so avoid effects those can't do.

## Check your own work
1. When both screens are written, run `node shot.cjs summary.html employee-list.html`. It saves a phone and a laptop picture
   of each and prints any sideways overflow and small text.
2. Open all four pictures next to today's. Look for anything clipped, overlapping, misaligned, cramped or uneven, for the long
   name in row 4 and the long position in row 6, and for any word or number that differs from today.
3. Fix what you find, take the pictures again, and stop. One round of fixes.
