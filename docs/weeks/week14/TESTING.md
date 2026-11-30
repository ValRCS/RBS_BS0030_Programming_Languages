# Week 14 acceptance tests

Serve from the repository root:

```bash
python -m http.server 8000 --directory docs
node --check docs/weeks/week14/week14.js
```

Open http://localhost:8000/weeks/week14/index.html in Chromium and Firefox. Repeat key checks at a narrow viewport and in Classroom mode. The site has no build or runtime package dependencies. The optional automated smoke test requires Python Playwright and installed browser binaries (not required for the lecture).

```bash
python -m pip install playwright
python -m playwright install chromium firefox
python docs/weeks/week14/smoke_test.py
```

Run the server in a separate terminal. This is a reproducible acceptance suite; do not interpret its presence as a claim that browser tests have already passed.

| Area | Expected result |
| --- | --- |
| Navigation | 14 sections; all sidebar anchors resolve; direct history/textbook links reveal collapsed details. |
| Classroom | Mode hides both sidebars, enlarges text, supports previous/next and left/right when focus is outside controls; localStorage restores mode when available. Fullscreen exits normally if supported. |
| Promise | Resolve then reject: fulfilled 42; reject then resolve: original rejection; reset starts pending. |
| Chain | Initial 3 yields 7; failure rejects; fallback yields 0. Returned dependency: outer incomplete before release; missing return: outer complete with undefined before release. |
| Trace | Actual and conceptual trace: start, outside, 42; prediction feedback and reset work. |
| Overlap | 600/400 idealized overlap 600 ms, peak 2; sequential/dependent 1000 ms, peak 1. Timer run logs starts, completions and observed peak; no exact timing assertion. |
| Worker model | Five toy jobs: sequential 2000 ms; batches of two 1500 ms; pool of two 1200 ms; active never exceeds selected capacity; animation and stepper agree. |
| Aggregate | all: fulfill C/B/A yields [A,B,C]; reject B and still complete A/C. allSettled waits for all and records input order. race: first settlement; any: first fulfillment or AggregateError. |
| Errors | none/rethrow/finally preserve rejection; fallback yields 0; log only yields undefined; throwing finally replaces reason. |
| Freshness | Four steps, no guard: History (A) displayed despite newer query. Guard: Programming (B) retained and A completes. Abort: A rejects with AbortError, active count 0 at finish, B retained. |
| Timeout | Race rejects, underlying operation is still active, then it fulfills; final outcome handled. |
| Reactive | Emit 1,2,2,3 => filtered 2, output 4, suppress duplicate, output 4,6. Debounce keeps latest input; unsubscribe clears pending timer and prevents subsequent delivery. |
| Lifecycle | Reset/re-run or change mode while timers or controlled requests are pending; no old output crosses into new run; no pageerror/unhandled rejection. |
| Synthesis | Seven scenario items reveal feedback and tests, then reset. Weight sliders update relative shares; all-zero values produce zero percentages. |
| Quiz | 14 original public practice questions; individual and aggregate feedback, reset clears selection and explanation. |
| Checklist | 10 items; progress follows checks, reload preserves state when storage is available, reset clears. |
| Copy/accessibility | Copy fallback, keyboard focus, labeled inputs, status text, reduced motion; no classroom navigation interception when focused in controls. |
| No JS | Main explanations and details remain readable; interactive controls require JS. |
| Links | Home highlights Week 14; earlier week outlines, Week 13, public A7 and final guide reachable. All five SVGs load with meaningful alternatives. |

No assessed quiz bank, private instructor reference solution or A7 answer implementation belongs on this page. Browser EventTarget is a separate analogue to Node EventEmitter. The scheduler is an idealized toy timeline, not a real A7 batch implementation. External reading links are optional; demos require only local assets.

For A7, follow the public lab README and tests; starter failures are expected until students implement their work. ORTUS remains authoritative for assessment timing and submission.
