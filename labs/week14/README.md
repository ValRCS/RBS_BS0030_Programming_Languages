# Week 14: Asynchronous application and A7 completion

## Environment and portfolio

Use the **BS0030 Core** Codespace configuration from your existing student fork. Sync the fork before opening or rebuilding the appropriate environment. The Core container supports SQLite and Node; the Kotlin and Go configurations support Weeks 9–10 and 11–12 respectively.

From a terminal run:

```bash
node --version
```

Commit your source and explanations under `labs/week14/work/`. Copy the supplied starter into your own work folder; preserve your Week 13 baseline and do not overwrite existing work.

## Offline asynchronous fixture and working copy

From the repository root, create a working directory and copy the starter **only if it does not already exist**:

```bash
mkdir -p labs/week14/work
cp -n labs/week14/starter/batch.cjs labs/week14/work/batch.cjs
```

The supplied [local lookup API](fixtures/lookup.cjs) accepts an AbortSignal and configurable delay. It rejects invalid IDs, cleans up timers/listeners and needs no network. The [controlled lookup fixture](fixtures/controlled-lookup.cjs) exposes pending IDs, explicit release, active and peak counts for deterministic tests.

Implement the contract in your working copy of batch.cjs, then integrate it with your Week 13 event shell in work/app.cjs. Use your previous pure lending function, named decision/audit listeners and TypeScript guard. If the Week 13 baseline is incomplete, finish its TODOs using the Week 13 instructions and tests before integration.

```bash
node labs/week14/examples/event-async-demo.cjs
node --unhandled-rejections=strict --test labs/week14/tests/batch.test.cjs
```

The tests initially fail because the starter is intentionally incomplete. They check empty input, limit validation, mixed outcomes, input order and a limit of two using controlled releases. If you choose freshness rather than cancellation, run the common tests with the cancellation test explicitly skipped:

```bash
A7_FRESHNESS_ONLY=1 node --unhandled-rejections=strict --test labs/week14/tests/batch.test.cjs
```

For the freshness route, supply your own deterministic old/new request test and verify listener cleanup. A skipped cancellation test is not evidence of cancellation. For either route, test the integrated application separately; these tests check only the async core.

## Reproducible test evidence

| Case | Expected evidence |
| --- | --- |
| Empty IDs | Empty result, no hang |
| Valid IDs | Correct records |
| Invalid and mixed IDs | Explicit failures, no unhandled rejection |
| Reversed completion order | Results associated with correct input |
| More than two IDs | At most two active operations or justified sequential batching |
| Abort or newer request | Clean abort settlement **or** stale display prevented |
| Event lifecycle | Listeners removed; no duplicate handlers |

Use the controlled fixture to reverse completion order and inspect peak active operations; use assertions, not exact elapsed-time benchmarks. Timeout alone is not cancellation. See the [event-to-promise teaching scaffold](examples/event-async-demo.cjs), which does not solve the full A7.

## Workshop sequence (90 minutes)

1. **15 min:** refactor a dependent callback sequence into an awaited sequence.
2. **20 min:** compare independent operations with Promise.all and mixed outcomes with allSettled.
3. **20 min:** implement at most two active lookup workers, or sequential batches of at most two with the throughput limitation explained.
4. **20 min:** add AbortController cancellation or request-ID freshness protection. Test valid, invalid and empty input.
5. **15 min:** complete A7 and compare three paradigms on the same domain.

Run `node labs/week14/work/app.cjs`. A rejected lookup must not cause an unhandled rejection. Return or await all work that belongs to the app's completion contract.

Core: async composition and handled failure. Standard: full A7 with bounded overlap and cancellation/freshness. Extension: compare a Go service pipeline with the Node event shell. Do not require measured speedup or live networking.


## Submission

Follow [the portfolio instructions](../../submission.md). For assessed work, include a commit link, reproducible run commands, tests or observed outputs, and a short explanation of the relevant programming model. Deadlines and final administrative rules come from Moodle.

## Lecture and next step

[Week 14 lecture](../../lectures/week14/lecture.md). The final assessment asks for cumulative explanation, modification and justified paradigm choices.
