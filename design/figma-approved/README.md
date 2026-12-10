# Overview — approved Figma design

Source: Figma file "EQ Commerce – Overview Dashboard", page "eQ Commerce v5"
https://www.figma.com/design/WG54Fggc8UCTfquBFzfZPt/EQ-Commerce-%E2%80%93-Overview-Dashboard?node-id=1272-52

Status: approved by the client (10 Dec 2026). This is the reference for the HTML/CSS update of `index.html` (Overview). Not yet built in code.

## Frames (PNG, 1x)

| File | Figma node | Size |
|---|---|---|
| grid-01-overview.png | 1334:19952 | 1440 × 2951 |
| grid-02-fleet-grid.png | 1292:20799 | 1440 × 3333 |
| orbit-01-capital-margin.png | 1292:21446 | 1440 × 900 |
| orbit-02-bus-flow.png | 1292:21694 | 1440 × 900 |
| orbit-03-inventory-health.png | 1292:21944 | 1440 × 900 |
| orbit-04-money-flow.png | 1292:22266 | 1440 × 900 |
| orbit-05-cash-gates.png | 1292:22526 | 1440 × 900 |
| orbit-06-fleet.png | 1292:22765 | 1440 × 900 |
| orbit-06-fleet-list-full.png | 1351:19949 | 1778 × 1128 |
| orbit-06-fleet-grid-full.png | 1354:19949 | 1440 × 1776 |

## Approved changes vs current code

### Glass style (boxes and buttons, from eQ Connect Portal)
- Fill: `rgba(19,27,30,.36)` + linear gradient white `.10 → .04 (45%) → .01`.
- Border 1px inside: linear gradient white `.38 → .14 (50%) → .22`.
- Shadow: `0 6px 18px rgba(0,0,0,.14)`, inset `0 1px 0 rgba(255,255,255,.22)`, inset `0 0 24px rgba(255,255,255,.06)`, inset `0 -1px 0 rgba(0,0,0,.18)`; backdrop blur 16.
- Active segment / active pill: `rgba(241,245,247,.12)`.
- Applied to: cards, KPI boxes, fleet bus cards, search, sort, view switch, Export, pagination, and every top-bar box (eQ Orbit, nav, search, filter, bell, AA).

### Header (all frames)
- Removed: Admin dropdown, Multi dashboard dropdown.
- Row 1 (y 22, height 40): eQ Orbit, Search, Filter, Bell, AA — right-aligned to x 1416, gap 12; icon chips 40 × 40.
- Nav box (Home / Operate / Manage): height 46 (was 49), y 19.
- All header boxes (eQ Orbit, chips, Export, switch) corner radius 12; active pill inside the switch radius 8.
- Row 2 (y 100, height 40): Export (download icon + label, width 101) then Grid/Orbit switch (77 × 40), gap 13, right edge 1416.
- Row 3 (y 162): "Live, as of 22 Jul 2026, 08:00" with green dot, right-aligned to 1416.

### Orbit view
- No outer box around the panel.
- Panel content aligned left x 551 (nav line) to right x 1416 (AA / Export line).

### Orbit 06 · The Fleet (top list)
- Heading "The Fleet" + tag "Latest Arrivals"; right side "Show more →" button.
- Search / sort / view toggle and pagination removed in this view.
- Table header flush with the card top, full card width, top corners rounded (15), height 48.
- Table side padding 20 left and right; Vehicle column −10, Grade column −9 so Location fits.
- Card height fits the 7 rows + 20 bottom padding; card radius 16.
- Note: rows are still sorted by days in stock (oldest first), not by arrival date.

### Locked components
- "Show more →" button: 106 × 27, pill, text 12 Medium `#6FD8EC`, fill `rgba(111,216,236,.08)`, border `rgba(111,216,236,.28)`. Use it wherever a "View all / see more" link is needed.

## Open points
- Segment text in eQ Connect is 13px; our type tokens are 11/12/14/18/24/32/40 (+64 for the big number). 13px was not used.

## Other pages (approved, `pages/` folder, JPG 1x)

Figma section "Grid View - Layout" (node 1277:22984), 38 frames:
Approvals 01–05, My Work 01–02, Leads 01–06, Sales 01–04, Listings 01–03, Finance 01–04,
Logistics 01–03, Depot Manager 01–03, Prep 01–03, Pipeline 01–03, Stock 01–02.

Same changes as Overview, applied to every page:
- Top bar: Admin removed; eQ Orbit + Search + Filter + Bell + AA right-aligned, 40 px, radius 12, glass; nav 46 px glass, active pill `rgba(241,245,247,.12)`.
- Row 2 (y 100, 40 px, radius 12, gap 13, right edge 1416): Grid/Orbit switch, then the page List/Grid switch, then the page action (Log a lead, New offer, Create listing, Book an invoice, Review routine items). Mint action buttons keep their mint colours.
- Row 3 (y 162): "Updated 14:48" with green dot, right-aligned.
- Glass on cards, KPI boxes, table boxes, search, filter selects, ghost buttons and switches.
- Not changed: form inputs in drawers, coloured status cards (My Work), small tags, hatched filter chips, inner active pill of List/Grid switches inside cards.
- Export only on Listings (already had a download icon); not added to other pages.
- Tight spots: "Updated" text sits 4–10 px above the KPI row on My Work, Finance, Depot and Prep.

### Type and colour tokens on the pages (same as Overview)
- Font sizes mapped to the locked tokens: 9.5/10/10.5 → 11 · 11.5/12.5 → 12 · 13/13.5/14.5/15/15.5 → 14 · 16/17/19 → 18 · 21/26/28 → 24 · 30 → 32.
- Text colours mapped to the Overview palette: `#DCEBF2` → `#F1F5F7`, `#C3CBCF` → `#A9B3B8`, `#757575` / `#4A565C` → `#66737A`. Kept: `#000000` (bell badge "4") and `#141B1F` ("UP FIRST" chip text).
- JetBrains Mono → Inter (Overview uses only Inter and Manrope).
- "All notifications" (My Work) and "Manage leads" (Sales) are now the locked Show more button style with their own label.
- Not converted: "Open project" (Listings drawer) and "Open the full detail…" (Leads drawer) – these open a detail, they are not "see more" links.
- Layout fixes after the size change: My Work "On track" chip moved right 19 px; Stock/Pipeline list address truncates with "…" before the Owner column.

## LOCK – every new page
Every new page uses everything from Overview: the same type tokens (11/12/14/18/24/32/40, 64 for the big number), the same colour palette, the same glass, the same header layout (rows y 22 / 100 / 162, 40 px boxes, radius 12, nav 46) and the locked "Show more →" button for any view-all / see-more link.

## LOCK – Grid view and Orbit view pattern (from Overview)
The Overview is built in two views that show the same content in the same style:
- **Grid view** (Grid 01, node 1334:19952): one long page, content grouped by category, one after another:
  Capital & margin → Bus flow → Inventory health → Money flow → Cash gates → The Fleet.
- **Orbit view** (Orbit 01–06): one category per screen (1440 × 900), in the same order:
  01 Capital & margin · 02 Bus flow · 03 Inventory health · 04 Money flow · 05 Cash gates · 06 The Fleet.
- Same cards, glass, colours, type tokens and charts in both views; only the layout changes (stacked page vs one category per screen). In Orbit the category title is 24, in Grid the category title is 18.
- Header is the same in both, with the Grid/Orbit switch in row 2 (active pill shows the current view).
- Every new page that has a Grid and an Orbit view follows this pattern: group the content into categories, show all of them stacked in Grid, and give each category its own Orbit screen with the same style.
- **No outer box in Orbit view:** the category content sits directly on the background under the title + chip (like Overview Orbit 03 Inventory health). Do not wrap the category cards in an outer container box. Content area runs x 552–1412 (860 wide), top y 264; "Show more →" is right-aligned to 1412.
- **Glass on every box, in every view (Grid, List and Orbit):** cards, notification cards, table boxes, empty-state boxes and toolbar controls all use the glossy glass (fill + gradient sheen + inner shadows + backdrop blur 16). Status borders (UP FIRST yellow, unread mint) stay on top of the glass.
- **LOCK – list pages (toolbar + table):** on every page that has a search/filter toolbar and a table (e.g. Leads, Approvals), the toolbar and the table sit in ONE glass box (like Approvals list view and My Work All work): search 44 high on the left, filters/chips 44 high next to it, List/Grid switch 44 high at the right end; 20.5 px above and below the toolbar; the table runs edge to edge inside the box (top line only, bottom corners 16); footer "Showing x-y of z" inside the box. Grid view swaps the table for cards in the same box.

## LOCK – no black shadow
- Do not use a black drop shadow (`0 6px 18px rgba(0,0,0,.14)`) on buttons or controls: buttons, chips, the List/Grid switch, icon buttons and the header chips. The rest of the glass stays (fill, inner shadows, backdrop blur 16).
- Removed from every button-sized element on the "eQ Commerce v5" page (695 nodes).
