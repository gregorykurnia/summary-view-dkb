# Brief: performance appraisal report

Design this from zero. Nothing here describes how any existing version looks.

## What it is
A read-only website that shows the results of one company's staff appraisal cycle (Semester 1, 2026; the cycle has
ended). DEUS, an HR consultancy, prepared it for its client, Delamibrands. Both names appear as plain text; there is
no logo to use. Nobody enters or edits anything. About 310 people were appraised in 11 divisions.

**Who reads it:** company leaders and HR heads, often together in a meeting on a laptop or a projector, and alone on a
phone before or after. They are not analysts. They want the answer first and the detail when they ask for it.

## What people need from it, most important first
1. When I open the results, I want to know within seconds how the company did overall, so that I can say it in one
   sentence to others. (How many people, how they spread over the grades, the average, what the numbers mean in words.)
2. When someone's name comes up, I want to find that person fast and see their final, KPI and competency scores, grade,
   division, department, position and function, so that the talk stays on facts. I also want to narrow people down by
   division, grade and function, put them in order by any score, and know how many match.
3. When I compare divisions, I want to see each one's size, average score, spread of grades and share at B or above, so
   that I know where to look closer. Core and Supporting functions can be read apart.
4. When I plan follow-up, I want to see who did best and who needs attention, so that I can act on both.
5. When I look back over the cycle, I want to see how results moved between periods, so that I know if things are
   getting better or worse. Core people were appraised in Q1 and Q2, Supporting people once in S1.
6. When I see a grade or a statistic, I want its meaning close by, so that I never have to ask.

You may merge, split or reorder these needs if it reads better; say so in the README.

**States to allow for later (don't draw them now):** loading, could not load, nobody matches, incomplete scores.

## Grades
S Outstanding (5.0 and up) · A Above Expectation (4.0–4.99) · B Meet Expectation (3.0–3.99) · C Need Improvement
(2.0–2.99) · D Under Performance (1.0–1.99) · Incomplete (has a competency score but no KPI score, so no grade yet).
Grades need their own colours, readable as an order and never by colour alone: the letter is always there.

## Words
Plain, short, a little warm, no jokes. Labels and headings in English. The written summaries are in Bahasa Indonesia,
formal but easy. People are talked about with respect: "needs attention", never "worst".

## Taste (the owner's)
- It should look **beautiful** first, and work well on a phone. Pretty, polished, light, airy; calm in tone.
- This is a report full of data: modern, clean, light and bright, restrained colour. Never old-fashioned or gimmicky.
- Behind everything, a light soft gradient leaning light blue with large blurred shapes in sky blue and mint you can
  actually see. Put data on **solid or nearly solid** surfaces; keep very see-through frosted glass for navigation and
  the lead area. Dense text must pass contrast.
- One accent: clear purple `#7b3fe4`, bright blue `#2f7bea` or bright teal `#0f9d8a`. Full strength only on one or two
  things, a soft tint elsewhere. Never indigo, never dark or muddy. The two directions use different accents.
- Plus Jakarta Sans or Inter (Google Fonts). Headings 700, not heavier. On a big number only the figure is bold; its unit
  or "of 312" is lighter (400–500), muted and smaller.
- Type: title 30px phone, 36–40px laptop; hero number 40–56px; section heads 20px; body 16–17px; meta 14–15px; nothing
  under 13px; at most 6–7 sizes. `font-variant-numeric: tabular-nums`.
- Extra roomy: 22–24px padding, about 70px for a one-line row, 12–14px gaps, corners 14–16px, pills fully round. If the
  first view fills up, show fewer things; never shrink the spacing.
- Flat: no boxes inside boxes. Few large words beat many small ones. No small uppercase labels everywhere.
- One lead that does one job: a title, or one huge number, with one plain sentence that explains it.
- Smooth rounded bars, not segments. A ring only with a key of coloured dots and labels.
- Thin line icons (inline SVG, 1.7 stroke). Soft visible shadows:
  `0 18px 40px -24px rgba(30,70,140,.38), 0 2px 6px -3px rgba(30,70,140,.10)`.
- Background values: `#eef6ff → #deedff`; shapes sky `#a7d4ff`, mint `#b5efe3`, 320–520px, blur 64–72px, opacity .7–.85.
  Text `#13203a`, muted `#475873`.
- On a phone, moving around happens within thumb reach. On a laptop it suits the idea of the direction.
- No photos, no drawn illustrations, no gradient-filled buttons.

## Sample data (all invented; use exactly these figures, they add up)
**Overall:** 312 people. S 0 · A 14 (4%) · B 211 (68%) · C 62 (20%) · D 21 (7%) · Incomplete 4 (1%). At B or above: 225
(72%). Average 3.18, median 3.20, standard deviation 0.58. Core 132 people, Supporting 180.

| Division | People | Average | At B or above |
|---|---|---|---|
| Retail Operations | 64 | 3.21 | 73% |
| Brand Marketing | 51 | 3.34 | 80% |
| Supply Chain & Logistics | 48 | 2.96 | 63% |
| Finance & Accounting | 34 | 3.28 | 76% |
| Merchandising | 31 | 3.05 | 65% |
| People & Culture | 27 | 3.31 | 81% |
| Information Technology | 19 | 3.19 | 74% |
| Visual Merchandising & Store Development | 18 | 2.88 | 50% |
| Legal & Corporate Affairs | 12 | 3.42 | 83% |
| Internal Audit | 6 | 3.25 | 83% |
| Strategy Office | 2 | 3.10 | 50% |

**Periods (people rated, then A / B / C / D, then share at B or above):** Core Q1: 131, 22 / 88 / 16 / 5, 84.0%.
Core Q2: 108, 6 / 68 / 24 / 10, 68.5%. Supporting S1: 180, 8 / 134 / 29 / 9, 78.9%.

**Summary sentence:** "Sebagian besar karyawan memenuhi ekspektasi: 225 dari 312 orang berada di grade B atau lebih
tinggi. Sebanyak 21 orang di grade D memerlukan pendampingan lebih lanjut."

| Person | Division | Department | Position | Function | Final | KPI | Competency | Grade |
|---|---|---|---|---|---|---|---|---|
| Ayu Larasati | Brand Marketing | Digital Campaign | Campaign Manager | Core | 4.46 | 4.52 | 4.31 | A |
| Bima Prakoso | Retail Operations | Store Operations Jakarta | Area Manager | Core | 4.31 | 4.40 | 4.10 | A |
| Citra Maharani Wulandari Kusumaningtyas | Legal & Corporate Affairs | Corporate Legal | Senior Legal Officer | Supporting | 4.18 | 4.20 | 4.13 | A |
| Dimas Hartanto | Finance & Accounting | Tax | Tax Supervisor | Supporting | 3.86 | 3.92 | 3.72 | B |
| Eka Puspitasari | People & Culture | Learning | Learning Specialist | Supporting | 3.64 | 3.60 | 3.73 | B |
| Fajar Nugroho | Information Technology | Infrastructure | Network Engineer | Supporting | 3.42 | 3.38 | 3.51 | B |
| Gita Anindya | Merchandising | Buying | Buyer | Core | 3.15 | 3.08 | 3.31 | B |
| Hendra Wijaya | Supply Chain & Logistics | Warehouse | Inbound & Outbound Warehouse Operations Supervisor | Supporting | 2.74 | 2.61 | 3.04 | C |
| Intan Permata | Visual Merchandising & Store Development | Store Design | Store Designer | Core | 2.48 | 2.35 | 2.78 | C |
| Joko Santoso | Supply Chain & Logistics | Distribution | Delivery Coordinator | Supporting | 1.82 | 1.64 | 2.24 | D |
| Kirana Dewanti | Retail Operations | Store Operations Bandung | Store Supervisor | Core | 1.67 | 1.50 | 2.07 | D |
| Lukman Hidayat | Merchandising | Planning | Merchandise Planner | Core | no score | no score | 3.22 | Incomplete |
