# eQ Commerce — Foundations v4 (LOCKED)

Source: Figma "Foundations — eQ v4" (file WG54Fggc8UCTfquBFzfZPt, page "Components - v4 Final", node 822:2).
These colours and component styles are final. Do not add colours outside this list.

## Colours
- Brand: Mint #8FE6C3 · Cyan #6FD8EC · Cyan 300 #8FDCF2 · Cyan 100 #BDF3FF · Mint 50 #E8FFF6 · Mint 300 #B8F2DA · Mint 100 #E6F6F0 · Cyan 800 #3E6370 · Mint 700 #3FA37A · Mint surface #33474A · Mint 950 #06231B
- Accent: Orange #F0834E · Peach #FFD3BD · Orange bright #FF7A3D · Coral #F27459 · Coral 700 #C9563F · Coral 900 #7A3A2C
- Status: Red soft #FFA8A8 · Gold #F2C94C · Amber #F2A447 · Error #FF3B3B · Live #5EE6A0
- Text: Primary #F1F5F7 · Secondary #E6EEF1 · White #FFFFFF · Label #8F9A9F · Muted #A9B3B8 · Nav #B3BCC0 · Subtle #99A4A9 · Muted 2 #AEB7BB · Faint #66737A · Menu #D3DEE3 · Body #C3CBCF · Label 2 #8D989D
- Surface: Active #3D494F · Input #1D262B · Base #141B1F · Glass #1E262B · Raised #283238 · Deepest #0F1518 · Panel #1C262C · Card #242D32 · Chip #3A454B · Deep #11181C · Black #060A0C
- Line: Default #4A565C · Subtle #38444A · Glass #DCEBF2 · Icon #C9D6DC · Strong #56636A · Track #6C7A81 · Divider #3C484E · Faint #323E44
- Palette (extra): #8FB4FF #D3DCE0 #C9F3FF #3E4A52 #B8CAD3 #5B6A71 #FF8F8F #141C21 #404A50 #F2C46D #F1934A #F2B747 #0A1216 #7FE6FF #E8C35A #C7804F #7EE0B8 #DCE4E8 #D7E0E4 #A3ADB2 #BFD98A #0E1418

## Buttons (radius 7.5, border 1px)
| Component | Background | Border | Text |
|---|---|---|---|
| Button/Primary · 39 | Mint @12% | Mint @60% | Mint, Inter Bold 13 |
| Button/Accent · 39 / 35 | Orange @14% | Orange @65% | #F1F5F7, Inter Bold 13.5 |
| Button/Ghost · 39 / 35 / 31 | Base #141B1F @60% | Line #4A565C | #F1F5F7, Inter Regular 13.5 |
| Button/Close · 37 | Base @70% (r 8.5) | Line #4A565C | Muted #A9B3B8 |

## Controls
- Segment active · 30: Chip #3A454B, r 6, #F1F5F7 Inter Bold 13
- View toggle · 35: Panel @60%, Line border, r 8.5; active highlight #3A454B, active icon Mint
- Dropdown · 39: Mint @5%, Mint @32% border, r 8.5, label #F1F5F7 13
- Input / Select · 43: Deepest #0F1518 @70%, Line border, r 8.5, Inter Regular 14
- Plate (reg) · 24: Panel #1C262C, Line border, r 4.5, #F1F5F7 Inter Bold 12

## Pills & tags (r 4.5; 5.5 at height 24)
- Mint: Mint @7–8% bg, @35–40% border, Mint text
- Cyan: Cyan @7% bg, @40% border, Cyan text
- Amber/Gold: Gold @8% bg, @45–50% border, Gold text
- Orange: Orange @10–12% bg, @55% border, #F1F5F7 text
- Red (solid): Coral #F27459 bg, #0F1518 text
- Neutral: Base @50% bg, Line border, Muted text
- Outline: Line border, Muted text, Inter Regular 11.5–12
- Grade tags: Silver = #66737A border + #DCEBF2 text · Gold = Gold @45% border + Gold text · Bronze = Orange @50% border + Orange text
- Gate tag: Orange solid + #000 text (G2), or Chip #3A454B + #F1F5F7 (Step N), r 6
- Status dot · 26: Mint @15% / Coral @20%, round

## Toast / glass
- Glass: Base #141B1F @92%, background blur 18, border #DCEBF2 @14%, radial glow of the type colour @24%
- Glass blur styles: 2 / 16 / 18 / 20 / 24 on Surface/Glass @55%
- Toast accents: Success Mint · Error #FF3B3B · Warning #F2C94C · Info Cyan

## Type
- Display: Manrope Bold (12–64)
- Body: Inter Regular / Bold (8–17)

## Applied site-wide (all pages except Overview / index.html)
- `.glass` = Surface/Glass #1E262B @55%, blur 18, border Line/Glass #DCEBF2 @14%
- `--faint` = Text/Faint #66737A
- Buttons: Ghost/Primary 39px r7.5 · small 35px r7.5 · Dropdown 39px r8.5
