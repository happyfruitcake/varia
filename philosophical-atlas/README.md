# Philosophical Atlas

Static bilingual application (RU/EN) for GitHub Pages.

- `atlas.json`: shared graph corpus; localized text keyed by `ru` and `en`, stable entity/relationship IDs, inherited broad topic tags plus additional approximate annotation-based topic tags.
- `atlas.js`, `atlas.css`: timeline, local philosopher graph, topic explorer, path and comparison views.
- `ru/`, `en/`: localized entry points. Query parameters preserve the active view, thinker, relationship, filters and pinned/expanded nodes.
- `canvas/ru/`, `canvas/en/`: original full chronological canvas, retained for free-form exploration.

Relationship categories: D = influence/reception, M = mediated influence, P = critique (source → critic), R = undirected conceptual parallel. Topic tags are navigation aids, not independently verified propositions. Specific primary-source verification remains incomplete.

The timeline uses fixed-size readable cards; the local graphs use deterministic layouts, obstacle-aware orthogonal routing and screen-space labels. At distant zoom levels, less readable/overlapping labels are omitted while nodes remain represented. Use the SVG export for a complete layout; the PDF button opens the browser's print-to-PDF workflow.
