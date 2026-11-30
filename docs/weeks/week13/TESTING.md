# Week 13 browser smoke tests

Serve from the repository root:

```bash
python -m http.server 8000 --directory docs
```

Open http://localhost:8000/weeks/week13/index.html. Use a current Chromium or Firefox browser; repeat key checks at a narrow viewport and in Classroom mode. These are acceptance checks, not a claim that every browser has already been tested.

| Area | Expected result |
| --- | --- |
| Navigation | Ten section anchors work; sidebar current location follows scroll; direct links to history/Lisp/hosts open the collapsed target. |
| Classroom | Mode hides both sidebars and enlarges text; bottom Previous/Next and left/right when focus is outside controls navigate; exit works; refresh retains mode if localStorage is permitted. |
| DOM events | Click invokes registered handler; unsubscribe then click only records dispatch; resubscribe restores handler; reset clears log. |
| Closures | a, a, b, a yields 1, 2, 1, 3; reset recreates both counters. |
| Dispatch | A then B, or B then A, appears between Before/After dispatch. Remove A leaves only B. Reset leaves no listeners. |
| Trace scenarios | Mixed A B M T; timer A C B; nested A E B C D; finite chain A B M1 M2 T; sync A B C. Predictions give feedback. Each stepper reaches the same order. |
| Trace lifecycle | Reset or change scenario during a pending trace; old callbacks cannot write to the new output. |
| Responsiveness | Start heartbeat, defer, ping; bounded blocking increases observed gap; stop/reset clears interval and pending simulated work. Timing varies by environment. |
| Fetch | Local reading.json returns fixture over HTTP; file:// failure reports a helpful message. |
| Errors | Timer registration logged before inner catch; outer catch does not run. |
| Coercion | "3" + 3 is string "33"; "3" == 3 is true; "3" === 3 is false; undefined * 3 is NaN (number). |
| Validation | Initial payload valid; invalid example rejected; malformed JSON gets syntax error; reset restores valid fixture. |
| Quiz | Individual feedback reveals explanation; Check all scores answered and correct; Reset clears radio inputs and explanations. |
| Copy | Copy code via shared script; browser without clipboard access displays manual-copy fallback. |
| Accessibility | Tab through controls; visible focus, labels, status output; no keyboard navigation interception in input controls; reduced-motion preference respected by shared stylesheet. |
| No JS | Main lecture and collapsed reading content remain readable; interactive controls require JS. |

Do not publish private quiz keys, instructor notes or the completed lending solution. Node EventEmitter examples are for Codespaces; browser EventTarget is explicitly a separate analogue.
