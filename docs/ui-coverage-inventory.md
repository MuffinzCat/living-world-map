# Playwright UI coverage inventory

This inventory maps each discovered user-facing feature to either a Playwright UI test or a demonstrably appropriate lower-level test.

| Area | Behavior | Coverage | Test |
| --- | --- | --- | --- |
| Startup | Sample world loads without errors; controls and map render | UI | `startup.spec.js` |
| Startup | Missing/failed resources report failure | UI harness | `startup.spec.js` captures response failures, page errors, and console errors |
| Navigation | Pan, middle-mouse pan, wheel/button zoom, reset, fit | UI | `navigation.spec.js` |
| Navigation | Positive, negative, and mixed coordinates | UI and lower-level | `navigation.spec.js`; `world-data.test.js`, `view-maths.test.js` |
| Navigation | Panning empty space does not author data or alter bounds | UI | `navigation.spec.js` |
| Tool state | Every tool, pressed/expanded/collapsed state, Escape and cancel | UI | `tools.spec.js` |
| Placement | Settlement name/type, generated ID/name, cancellation, placement | UI | `placement.spec.js` |
| Placement | Mountain placement/cancellation | UI | `placement.spec.js` |
| Selection | Click, box, mixed selection, clear, duplicate, delete | UI | `selection.spec.js` |
| Selection | Settlement editing and movement | UI | `selection.spec.js` |
| Terrain | Land, water, mountain-range, forest painting and brush size | UI | `terrain.spec.js` |
| Terrain | Live preview and committed strokes | UI | `terrain.spec.js` |
| Generated terrain | Deterministic layouts, selection, move, duplicate, delete, depth | Lower-level and UI | `terrain.spec.js`; `terrain-generation.test.js`, `forest-generation.test.js`, `renderer-source.test.js` |
| Roads | Create, cancel, select, delete, add/remove/move bends | UI | `roads.spec.js` |
| Roads | Endpoint behavior and exact history restoration | UI/lower-level | `roads.spec.js`; `editor-actions.test.js`, `history.test.js` |
| Rivers | Draw/line modes, preview, cancel, select, duplicate, delete, bends | UI | `rivers.spec.js` |
| Rivers | Mixed-sign paths and exact undo/redo | UI/lower-level | `rivers.spec.js`; `editor-actions.test.js`, `world-data.test.js` |
| History | Undo/redo, gesture grouping, redo invalidation, limits, disabled states | UI | `history.spec.js`; `history.test.js` |
| History | View/selection-only actions do not enter history | UI | `history.spec.js`, `selection.spec.js` |
| Persistence | Save/load, reload persistence | UI | `persistence.spec.js` |
| World JSON | Open/edit/apply/close, malformed and unsupported rejection | UI | `persistence.spec.js` |
| Legacy migration | Visible legacy migration path | UI/lower-level | `persistence.spec.js`; `world-data.test.js` |
| JSON export | Download and reapplication preserve canonical data | UI | `persistence.spec.js` |
| SVG export | Downloaded SVG content, bounds, and editor-layer exclusion | UI | `export.spec.js` |
| Theme | Light/dark switching and persistence | UI | `responsive.spec.js` |
| Responsive | Desktop, tablet, phone, portrait/landscape, no overflow | UI | `responsive.spec.js` |
| Keyboard | Accessible controls, Escape, Delete, Ctrl/Cmd+D, focus behavior | UI | `tools.spec.js`, `selection.spec.js`, `responsive.spec.js` |
| Touch | Touch emulation for primary navigation/editing | UI (Chromium touch emulation) | `responsive.spec.js` |
| Cross-browser | Startup, navigation, editing, persistence, export | UI smoke | `smoke.spec.js` |
| Cross-browser | Physical-device-only gestures | Manual only | Pointer hardware and OS gesture edge cases; use a touch device with the setup below |

Chromium is the blocking browser gate in GitHub Actions. Firefox and WebKit smoke failures are warnings: their steps use `continue-on-error` and do not fail the Playwright UI check.

## Manual touch verification

Open `http://127.0.0.1:8000` on a physical touch device. Load the sample world, switch to Move map, pan with one finger, zoom using supported browser gestures, switch to Brush, paint a stroke, then use Save in browser and reload. Confirm the same stroke and view persistence. This physical gesture check cannot be represented faithfully in every test environment.

## Desktop-only behavior

Middle-mouse panning and wheel zoom are covered in Chromium and classified as desktop behavior. Keyboard Delete and Ctrl/Cmd+D are keyboard-only behavior.
