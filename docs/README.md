# BS0030 public learning website

Static scaffold for GitHub Pages, main /docs. Open index.html or serve the directory locally. All 14 units have outlines; Week 13 is a complete interactive lecture with eight browser demonstrations, five scheduling scenarios, ten formative questions, supplementary readings and classroom mode. No private notes, graded questions or solutions are included. The CSS palette is provisional, not verified official branding. Suggested Sebesta readings are editorial mappings, not newly mandated readings.

Preview from repository root: `python -m http.server 8000 --directory docs`, then open http://localhost:8000/. No build step.

## Week 13 interactive lecture

Open `weeks/week13/index.html`. Use Classroom mode to enlarge the lesson and hide sidebars; use the bottom navigation or Left/Right when focus is outside interactive controls. Supplementary sections start closed (direct links open the target). The page is self-contained except for links and an optional same-origin fixture fetch; serve over HTTP for that example. The main demonstrations execute fixed browser code, not arbitrary student code or a Node runtime. The scheduling stepper is a conceptual model; use the separate real-run controls to observe browser execution. Node and TypeScript work remains in the designated Codespace. No graded assessment bank or assignment solution is published.

Week-specific CSS and JS are intentionally isolated; shared assets and other weeks remain unchanged. The arbitrary-code playground and cross-week component extraction are deferred. See `weeks/week13/TESTING.md` for the manual smoke-test checklist.
