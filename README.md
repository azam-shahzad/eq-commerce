# eQ Business

HTML prototype of the eQ Business app (Truxco AB). Every page has a Classic view (`#grid`) and an Orbit view.

**Live:** https://azam-shahzad.github.io/eq-commerce/

## Download the whole project

- One click: https://github.com/azam-shahzad/eq-commerce/archive/refs/heads/gh-pages.zip
- Or on GitHub: switch the branch to `gh-pages`, then **Code → Download ZIP**.

Unzip and open `index.html` in a browser. No install or server needed.

## Pages

| Page | File |
|---|---|
| Dashboard | `index.html` |
| My Work | `mywork.html` |
| Approvals | `approvals.html` |
| AI Assistant | `assistant.html` |
| Leads | `leads.html` |
| Sales | `sales.html` |
| Listings | `listings.html` |
| Finance | `finance.html` |
| Logistics | `logistics.html` |
| Prep | `prep.html` |
| Pipeline | `pipeline.html` |
| Stock | `stock.html` |
| Damage and exits | `damage.html` |
| Projects | `projects.html` |
| Depot Manager | `depot.html` |
| Holding | `holding.html` |
| Stakeholders | `stakeholders.html` |
| Decision Log | `decisions.html` |
| Administration | `admin.html` |

With **View as: Driver**, `mywork.html` shows the driver's jobs, Form 1 (pre-departure inspection) and Form 2 (arrival report). The code is in `driverforms.js` and `driverforms.css`.

`depot.html` has the depot manager's forms: Accept custody, Record a defect, the Depot sheet and Hand over to Sales. The code is in `depotforms.js` and `depotforms.css` (the panel style comes from `driverforms.css`).

`sales.html#decide-NOT119` is where Sales decides after the depot handover: workshop, hold or back to the seller. The repairs (step 16) wait for it. The code is in `salesdecide.js` and `salesdecide.css`.

`damage.html#return-NOT119` is the return of a bus to the seller: the seller's answer, the approval, the signed agreement, the settlement and the trip back. Logistics plans the trip at `logistics.html#return-NOT119`; the driver hands the bus over at `mywork.html#driver-NOT119` once the agreement is signed and the money is in. Only then does the return close. The code is in `returnflow.js` and `returnflow.css`. Its approval also shows in `approvals.html`. Finance shows the refund at `finance.html#refund-NOT119`.

The totals on `finance.html` are added up from its own bus rows (`totals()`): purchase plus prep, excl. VAT, for buses that are bought and not closed.

`journey.html` is an old address. It now opens NOT119 in `projects.html`.

## Colour palette

Every page uses one palette of 22 colours plus black. The Figma file uses the same colours as the `Core/…` variables. The blue moon in the background is an image and keeps its own colours.

| Group | Colours |
|---|---|
| Brand | Mint `#8FE6C3`, Cyan `#6FD8EC` |
| Status | Success `#5EE6A0`, Warning `#F2C94C`, Error `#FF3B3B`, Orange `#F0834E` |
| Text | White `#FFFFFF`, Primary `#F1F5F7`, Body `#C3CBCF`, Muted `#A9B3B8`, Faint `#66737A` |
| Surface | Deepest `#0F1518`, Base `#141B1F`, Panel `#1C262C`, Card `#242D32`, Raised `#283238`, Chip `#3A454B` |
| Line | Faint `#323E44`, Default `#4A565C`, Glass `#DCEBF2` |
| Chart | Blue `#8FB4FF`, Coral `#F27459` |
| Other | Black `#000000` |

## Archive

`archive/eQ-Commerce-Overview-HTML.zip` holds the earlier Overview v4 and v5 source files (20 Nov).

Design file (Figma): https://www.figma.com/design/WG54Fggc8UCTfquBFzfZPt
