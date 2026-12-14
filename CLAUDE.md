# eQ Commerce — working rules (LOCKED)

## Design source of truth
- Final design: Figma file WG54Fggc8UCTfquBFzfZPt, page "eQ Commerce v5", Orbit section node 1277:22985
  (https://www.figma.com/design/WG54Fggc8UCTfquBFzfZPt/EQ-Commerce-%E2%80%93-Overview-Dashboard?node-id=1277-22985).
  Grid section: node 1277:22984. Exported frames: design/figma-v5/orbit/ and design/figma-v5/grid/.
- This UI is final and locked. Every new screen (Figma and HTML) is built on this UI: same Orbit layout,
  nodes, hero readout, glass panels, chips, List/Grid seg, tables/cards, footers, header and top bar.
- HTML must match the Figma v5 frames: layout, style AND content/text/data as shown in Figma.
- Colours and components: FOUNDATIONS-v4.md (locked). Type sizes 11/12/14/18/24/32/40 (+64 for the one big number).
- No black shadows. No new colours. Keep the existing staging animations (node fly-in, readout swap,
  gauge, zap, ripple, countup). Never edit countup.js or pagefx.js.

## Orbit HTML pattern (see leads.html)
- Orbit nodes = exactly the nodes in the Figma frame; readout = tag / title / big number / lines / mint or red last line.
- The grid page's own list panel moves into #orbitV in orbit mode, absolute at left:528px (Figma x=552 at 1920 or 1440);
  the old o-card is hidden; panel changes reuse the ob-rise-a animation.

## Process
- Talk to the user in Roman Urdu; UI text stays English.
- Report every own addition or choice. Ask before anything unclear.
- Commit/push only when the user asks; never force-push.
