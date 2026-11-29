# Playwright UI coverage inventory

This inventory is reconciled against the committed Playwright spec files. Chromium is the blocking functional gate. The smoke selection is included in Firefox and WebKit runs.

| Area | Behavior | Coverage | Test file |
| --- | --- | --- | --- |
| Startup | Sample world loads, required controls and map render, browser/resource errors fail | UI | `startup.spec.js`, `smoke.spec.js` |
| Startup smoke | Startup is included in Firefox and WebKit smoke | Cross-browser UI | `startup.spec.js`, `smoke.spec.js` |
| Navigation | Pan, reset, zoom in/out, fit, wheel and middle-mouse behavior | UI | `navigation.spec.js` |
| Navigation | Empty-space view travel does not author data or change exact bounds | UI | `navigation.spec.js`, `export.spec.js` |
| Navigation smoke | Primary navigation in Firefox and WebKit | Cross-browser UI | `navigation.spec.js`, `smoke.spec.js` |
| Positive/negative coordinates | Mixed and negative map positions are exercised | UI/lower-level | `selection.spec.js`, `rivers.spec.js`, `view-maths.test.js`, `world-data.test.js` |
| Tool state | Tool flyouts, pressed/expanded states, cancel and Escape | UI | `tools.spec.js`, `terrain.spec.js`, `rivers.spec.js`, `roads.spec.js` |
| Placement | Named settlement type and coordinates, undo/redo, and completed placement | UI | `placement.spec.js` |
| Placement | Default settlement name receives a stable generated ID; blank name is rejected | UI | `placement.spec.js` |
| Placement | Visible and Escape cancellation add no settlement | UI | `placement.spec.js` |
| Placement | Generated settlement IDs and positive/mixed coordinates | UI/lower-level | `placement.spec.js`, `editor-actions.test.js`, `world-data.test.js` |
| Placement | Manual mountain placement/cancellation | UI | `placement.spec.js` |
| Selection | Selection box, mixed selection, clear, unsupported empty clicks | UI | `selection.spec.js` |
| Selection | Settlement movement across coordinate axes, duplicate/delete | UI | `selection.spec.js`, `history-selection.spec.js` |
| Selection | Settlement editing and keyboard Delete/Ctrl+D | UI/lower-level | `history-selection.spec.js`, `selection-source.test.js`, `editor-actions.test.js` |
| Terrain | Land, water, mountain-range and forest painting plus brush size | UI | `terrain.spec.js` |
| Terrain | Live brush/river previews and representative stroke shapes | UI | `terrain.spec.js`, `rivers.spec.js` |
| Terrain | Single, short, curved, crossed, overlapping and larger strokes | UI | `terrain.spec.js` |
| Terrain | Live removal/replacement and undo restoration | UI/lower-level | `terrain.spec.js`, `terrain-generation.test.js`, `forest-generation.test.js` |
| Generated terrain | Appearance, selection, movement, duplication, deletion, deterministic layouts | UI/lower-level | `terrain.spec.js`, `terrain-generation.test.js`, `forest-generation.test.js`, `renderer-source.test.js` |
| Generated terrain | Suppression, detachment and depth ordering | UI/lower-level/visual | `terrain.spec.js`, `visual.spec.js`, `terrain-generation.test.js`, `forest-generation.test.js` |
| Roads | Cancel and create from the real controls | UI | `roads.spec.js` |
| Roads | Select, insert a clicked bend, move/remove a bend, and exact undo/redo geometry | UI | `roads.spec.js` |
| Roads | Add/move/remove bend helper behavior | Lower-level | `editor-actions.test.js`, `road-controls-source.test.js` |
| Roads | Positive, negative and mixed endpoint geometry | Lower-level | `editor-actions.test.js`, `world-data.test.js` |
| Rivers | Draw mode, line mode, cancellation and live preview | UI | `rivers.spec.js`, `rivers-export.spec.js` |
| Rivers | Selection, duplication, deletion, undo/redo | UI | `rivers.spec.js`, `rivers-export.spec.js` |
| Rivers | Add/move/remove bend points and exact undo/redo restoration | UI | `rivers.spec.js` |
| Rivers | Two-point rivers keep Remove bend disabled; longer rivers remove exactly one selected bend with exact undo/redo | UI/lower-level | `rivers.spec.js`, `editor-actions.test.js` |
| History | Settlement placement undo/redo restores exact settlement state | UI | `placement.spec.js` |
| History | Manual mountain placement undo/redo restores exact canonical state | UI | `placement.spec.js` |
| History | Selected-object movement undo/redo restores exact state | UI | `selection.spec.js` |
| History | Duplicate/delete undo/redo and redo invalidation | UI | `history-selection.spec.js`, `history.spec.js` |
| History | Terrain painting gesture grouping and exact undo/redo | UI | `history.spec.js`, `terrain.spec.js` |
| History | Terrain replacement/restoration exact undo/redo | UI/lower-level | `terrain.spec.js`, `terrain-generation.test.js`, `forest-generation.test.js` |
| History | Road creation and bend add/move/remove exact undo/redo | UI | `roads.spec.js` |
| History | River creation/bend add/move/remove exact undo/redo | UI | `rivers.spec.js` |
| History | Valid JSON application and browser load exact undo/redo | UI | `persistence.spec.js` |
| History | One gesture, redo invalidation, limits and disabled states | UI/lower-level | `history.spec.js`, `history-selection.spec.js`, `history.test.js` |
| History | View-only and selection-only actions do not enter history | UI | `navigation.spec.js`, `history-selection.spec.js` |
| Persistence | Save/load, reload and legacy migration | UI/lower-level | `persistence.spec.js`, `world-data.test.js` |
| World JSON | Open/edit/apply/close, malformed and unsupported rejection | UI | `persistence.spec.js`, `startup.spec.js` |
| JSON export | Download, reapplication and canonical settlement preservation | UI | `persistence.spec.js` |
| SVG export | Authored content, bounded background, ordering/geometry and editor-layer exclusion | UI | `export.spec.js`, `rivers-export.spec.js` |
| SVG export | View travel does not alter authored export bounds | UI | `export.spec.js`, `navigation.spec.js` |
| Theme | Light/dark switching and persistence | UI | `tools.spec.js` |
| Responsive | Desktop, tablet, phone portrait/landscape and overflow | UI | `responsive.spec.js`, `navigation.spec.js` |
| Keyboard/accessibility | Focus, Escape, Delete, Ctrl+D, names and pressed/expanded states | UI/lower-level | `tools.spec.js`, `selection.spec.js`, `history-selection.spec.js`, `responsive.spec.js` |
| Touch | Real Chromium CDP touch drag changes view without authoring data | UI Chromium | `responsive.spec.js` |
| Touch | Physical-device pan, zoom and editing edge cases | Manual only | Exact check is below |
| Cross-browser smoke | Startup, navigation, editing, persistence and export | Blocking Firefox/WebKit UI | `startup.spec.js`, `navigation.spec.js`, `smoke.spec.js`, `persistence.spec.js`, `export.spec.js` |
| Visual regression | Default, dark, narrow and overlapping terrain states | UI snapshots | `visual.spec.js` |

## Browser policy

Chromium is the blocking functional gate. Firefox and WebKit run the `@smoke` selection and must pass; smoke failures block the Playwright workflow. Browser installation or unsupported-runner failures are not ignored.

## Manual physical-device verification

Open `http://127.0.0.1:8000` on a physical touch device. Start from the sample world, switch to Move map, drag with one finger and verify the view changes, then switch to Brush and paint a short stroke. Save in browser, reload, and verify the stroke and view persist. This is not claimed as passed until reported by the repository owner.

Desktop-only behavior: middle-mouse panning and wheel zoom are browser-level Chromium/UI tests. The same browser-native pointer behavior remains covered by lower-level view-maths tests.
