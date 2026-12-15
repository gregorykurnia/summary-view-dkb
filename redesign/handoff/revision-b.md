# Revision of direction B

The owner likes B's clarity, its blue, and the key numbers up front, but finds it too standard. They want it cooler, more
modern and more stylish, still light and corporate, and it must look like the work of an experienced UI/UX designer,
**not like typical AI-generated design**. Make two versions: **B1 Refined** (calm, executive, exact) and **B2 Bold** (the
same ideas pushed: bigger arc, stronger fields of blue, dramatic scale). B2 is a different composition, not B1 enlarged.

## What changes, agreed with the owner
1. **The arc is the star.** The ring becomes one very large arc sweeping across the opening view, with 72% very large in
   relation to it. S, A and B are shades of blue, so the blue stretch of the arc *is* the 72%: the number and the picture
   say the same thing. C and D continue it in warm colours; Incomplete is a quiet neutral. Lengths are exact:
   A 14, B 211, C 62, D 21, Incomplete 4, of 312. S is 0: in the key, not on the arc. Label the arc directly where you can.
2. **No left rail.** A slim bar at the top that stays over the content as it scrolls. On a phone, destinations stay in
   thumb reach.
3. **Fewer boxes, one bold block of colour.** Content sits on the ground itself, held by alignment and space. One solid
   bright blue area with white text carries the main message.
4. **Colour means something.** Blue for at or above expectation, warm only for C and D. Nothing else is warm.
5. **A typeface with character** from Google Fonts, modern sans, with true tabular figures. Not Inter, Plus Jakarta Sans,
   Poppins, Space Grotesk, Outfit or DM Sans. B1 and B2 use different ones.
6. **People are slim rows**, not cards: name, position, division, grade, final score with a small bar on the 1 to 5 scale,
   KPI, competency. A row opens into the full profile (`<details>`); show one open. It must stay quick with 328 people.
7. **A little movement, CSS only:** the arc draws once on opening. Off under `prefers-reduced-motion`. Nothing bounces, and
   everything is readable if animation never runs.
The opening view also gives a real comparison of all 11 divisions, the periods (Core Q1 to Q2 is the story: 84.0% to
68.5%), and who to follow up.

## What makes it look AI-made: none of this
- A grid of equal rounded white cards, each with a small title and a number; boxes inside boxes; everything the same
  radius, border and soft shadow.
- Pale blue or lilac page gradients, blurred colour blobs, glass blur, glows, gradient text or gradient fills.
- Icons in tinted square tiles; an icon beside every label; pills and status badges sprinkled about; sparkles, emoji.
- Small uppercase spaced-out labels above headings; one coloured word in a headline; slogans or filler sentences that
  explain the interface.
- Everything centred; everything the same size and weight; the same spacing between all things.
- Decoration that carries no information. Made-up numbers, trends or comparisons.

## What a good designer does: all of this
- Starts from the question a leader asks and gives one clear order of reading: first, second, third.
- Sets a real column grid and lets things align across sections, with deliberate asymmetry. Edges line up exactly.
- Uses strong contrast of scale: very large against quiet small, with few sizes between (5 or 6 in total).
- Varies rhythm: one dense area, one open area. Space groups things; lines and boxes only where space can't.
- Picks one or two corner radii for a reason, and shadows only on what truly floats.
- Sweats details: figures aligned on the decimal point, hanging labels, consistent stroke weights, long names that wrap
  well ("Citra Maharani Wulandari Kusumaningtyas"), a filter that looks used, visible hover and focus styles, 44px targets.
- Designs the phone as its own composition, not the laptop stacked.
