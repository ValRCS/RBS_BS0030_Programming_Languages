# Week 14: Asynchronous Programming and Paradigm Synthesis

BS0030 Programming Languages, Fall 2026

## Continuity

Week 13 used callbacks and event-loop scheduling. Promises let us compose completion and failure explicitly.

## Asynchronous Programming and Synthesis

Week 14, BS0030 Programming Languages

**Promises, async/await and justified paradigm choices**

## Learning outcomes

- Trace promise chains and async functions.
- Compare dependent and independent operations.
- Handle rejections and cancellation deliberately.
- Distinguish asynchronous work from parallel execution.
- Justify a model using problem constraints and evidence.

## Promise states

![width:900](diagrams/week14-promise.svg)

A promise settles once, as fulfilled or rejected.
Handlers observe its outcome.

## A predictable ordering trace

```javascript
console.log('A');
Promise.resolve(3).then(x => console.log(x));
console.log('B');
```

Expected output: A, B, 3.

## Chaining values

```javascript
Promise.resolve(3)
  .then(x => x * 2)
  .then(x => console.log(x)); // 6
```

Each `then` returns a new promise.

## Returning dependent work

```javascript
loadMember(id)
  .then(member => loadLoans(member.id))
  .then(loans => display(loans));
```

These helpers represent promise-based APIs.

Omitting the return can detach work from the chain.

## Rejection propagation

```javascript
Promise.resolve(3)
  .then(() => { throw new Error('failed'); })
  .catch(error => console.log(error.message));
```

A thrown handler error rejects the returned promise.

## Recovery is a design decision

```javascript
Promise.reject(new Error('missing'))
  .catch(() => [])
  .then(items => console.log(items.length)); // 0
```

Returning a fallback converts this chain to success.

## async functions return promises

```javascript
async function answer() { return 42; }
console.log(answer() instanceof Promise); // true
```

A thrown exception becomes a rejected promise.

## await

```javascript
async function run() {
  console.log('start');
  const value = await Promise.resolve(42);
  console.log(value);
}
run();
console.log('outside');
```

## Dependent operations

```javascript
const member = await loadMember(id);
const loans = await loadLoans(member.id);
```

The second operation needs the first result.

This excerpt belongs inside an async function.

## Independent operations

```javascript
const memberPromise = loadMember(id);
const booksPromise = loadBooks();
const [member, books] = await Promise.all([
  memberPromise, booksPromise
]);
```

The result array preserves input order.

## Promise.all and failure

`Promise.all` rejects when an input rejects.

Other started operations can continue.
The aggregate does not automatically cancel them.

Use it when all results are required for success.

## Promise.allSettled

```javascript
const results = await Promise.allSettled([
  Promise.resolve(2), Promise.reject(new Error('bad'))
]);
```

Results describe `fulfilled` values or `rejected` reasons.
Their array order matches the input order.

## Bounded asynchronous work

Starting one operation per item may exhaust resources.

Options include:

- sequential work;
- a fixed number of async workers;
- batches when batch-level waiting is acceptable.

## try, catch and finally

```javascript
async function run() {
  try { return await loadData(); }
  catch (error) { console.error(error.message); throw error; }
  finally { console.log('finished'); }
}
```

The caller must still handle a rejected `run()` result.

## A timeout is not cancellation

```javascript
const timeout = new Promise((_, reject) => {
  setTimeout(() => reject(new Error('timeout')), 100);
});
const result = await Promise.race([operation, timeout]);
```

`operation` is an already started promise.

## Cooperative cancellation

```javascript
const controller = new AbortController();
const pending = fetch(url, { signal: controller.signal });
controller.abort();
try { await pending; }
catch (error) { console.log(error.name); }
```

This example requires a URL and a supported host API.

## Stale results

Search A starts, then search B starts.
B completes first, then A completes.

Without a freshness check, A can overwrite B's result.

Use a request identifier or cooperative cancellation.


## Worked overlap example

![Sequential versus overlapping independent operations](diagrams/week14-overlap.svg)

For independent operations, starting both before awaiting permits overlap. If B needs A's result, sequential execution is necessary. A bound of two can be implemented with batches:

```javascript
for (let i = 0; i < ids.length; i += 2) {
  const pair = ids.slice(i, i + 2);
  const outcomes = await Promise.allSettled(pair.map(id => lookup(id)));
  // Consume outcomes before starting the next batch.
}
```

This is an illustrative fragment inside an async function, not the complete assignment. A slow member of a batch delays the next batch; a worker pool can refill a freed slot instead.

![Generation guard timeline](diagrams/week14-freshness.svg)

Freshness prevents a logically outdated display; it does not stop the old operation or undo its effects.

## Deterministic async tests

- Use local fixtures and controlled failures.
- Test empty input and mixed outcomes.
- Check result ordering separately from completion order.
- Verify cleanup after cancellation.
- Avoid exact elapsed-time assertions.

## Practical: complete A7

[Week 14 lab](../../labs/week14/README.md)

- Refactor callback flow into promises and async/await.
- Handle expected failures without hiding them.
- Compare sequential and bounded overlap.
- Demonstrate cancellation or stale-result protection.
- Explain the event shell and pure core.

## Seven approaches to computation

| Approach | Main abstraction |
| --- | --- |
| imperative | ordered state changes |
| functional | values and functions |
| logic | relations and proof search |
| relational | queries over tables |
| object-oriented | objects and contracts |
| concurrent | independent tasks and communication |
| event-driven / async | reactions and eventual outcomes |

## A design comparison

A library needs:

- monthly borrowing reports;
- constrained staff scheduling;
- validated lending operations;
- responsive search over slow data sources.

Which models fit, and where would you combine them?


## Integrated Week 13–14 example

Run the offline Node teaching scaffold:

```bash
node labs/week14/examples/event-async-demo.cjs
```

The EventEmitter listener starts asynchronous lookups but emit() does not await them. The first search is slower; a generation check ensures only the newer search displays. The listener is removed explicitly. This example illustrates freshness, **not** cancellation or a full A7 solution.

## Reactive intuition

A promise settles once. An event source produces multiple notifications over time. A reactive stream represents sequences of values and introduces subscription lifecycle, transformation and potentially backpressure. Neither promises nor event listeners automatically cancel old requests.

## One library, seven paradigms

| Paradigm | Library use | Tradeoff to test |
| --- | --- | --- |
| Imperative | Orchestrate loan transaction steps | Partial state updates |
| Functional (Clojure) | Pure eligibility checks | Side-effect boundaries |
| Logic (Prolog) | Lending and staff constraints | Rule completeness and search cost |
| Relational (SQL) | Monthly borrowing reports | Joins, indexes and transactions |
| Object-oriented (Kotlin) | Encapsulate loan invariants | Validation at boundaries |
| Concurrent (Go) | Bounded catalog workers | Cancellation and shared state |
| Event-driven/async (JavaScript) | Responsive searches | Stale results and error handling |

These are overlapping models, not mutually exclusive language capabilities. Design exercise: follow search → eligibility → loan transaction → report. Choose an abstraction for each boundary and justify a guarantee, failure mode and test.

## Cancellation lifecycle

Create an AbortController, pass its signal to a supporting operation, abort when needed, clean up timers and listeners, await settlement and handle rejection. A timeout winning Promise.race does not stop the losing operation. A generation guard prevents stale display but does not reclaim resources. Cooperative abort does not roll back completed side effects.

## Final-assessment preparation

- Trace unfamiliar code using known concepts.
- Explain one submitted assignment in depth.
- Repair a small defect and justify the change.
- Compare models under explicit constraints.

[Final preparation guide](../../assessments/final-preparation.md)

## Further study

- [Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
- [Async functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)
- [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
- Sebesta 12e Chapters 13–16 for concurrency, events and paradigm comparison; consult section titles if the Global edition differs.

## Next unit

The final assessment asks for cumulative explanation, modification and justified paradigm choices.
