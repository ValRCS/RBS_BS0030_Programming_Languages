# Week 13 supplement: JavaScript and TypeScript for experienced programmers

This is a bridge from Python, C++, Kotlin and Clojure, not a complete JavaScript tutorial. Use Node.js (Core Codespace); browser examples require a browser. Week 14 develops promises and async/await.

## Language versus host

ECMAScript specifies the language, including functions, objects and promises. Node supplies APIs such as EventEmitter and file I/O; browsers supply the DOM. Timers and queueMicrotask are host-exposed scheduling APIs. Neither events nor callbacks imply a new thread.

## Bindings, values and equality

```javascript
let value = 3;
value = 'three';
const state = { count: 0 };
state.count++;
console.log(state.count);       // 1
console.log('3' + 1);            // '31'
console.log('3' == 3);           // true (coercion)
console.log('3' === 3);          // false
console.log({x: 1} === {x: 1});  // false (different objects)
```

Use const by default for bindings that do not change, let for reassignment. Neither const nor Kotlin val implies deep immutability. JavaScript is dynamically typed; prefer explicit conversions and strict equality where appropriate. A shallow copy with object spread still shares nested objects.

## Functions, destructuring and closures

```javascript
const double = x => x * 2;
const describe = ({name, count}) => name + ': ' + count;
function makeCounter() {
  let count = 0;
  return () => ++count;
}
const a = makeCounter();
const b = makeCounter();
console.log(a(), a(), b()); // 1 2 1
console.log([1, 2, 3].map(double)); // [2, 4, 6]
```

Functions are first-class values. A closure retains access to its lexical environment, not a frozen snapshot. Arrow functions have lexical this; ordinary functions have their own call-dependent this. Use named or stored function references when registering/removing listeners. Compare Clojure higher-order functions, Python closures and Kotlin lambdas.

## Modules

This week's Node examples use explicit CommonJS files (.cjs): require and module.exports. Modern ECMAScript modules use import/export; do not mix module conventions accidentally. A TypeScript file with export {} is a module, avoiding collisions with global names such as the DOM event. The teaching compiler emits CommonJS for the separate type exercise.

## Events and deferred work

An ordinary Node EventEmitter emit synchronously invokes registered listeners in order. The event source controls invocation (inversion of control). A timer callback is deferred; queueMicrotask registers work for a microtask checkpoint. In the standalone trace below, the output is A, B, M, T.

```javascript
console.log('A');
queueMicrotask(() => console.log('M'));
setTimeout(() => console.log('T'), 0);
console.log('B');
```

This is not a universal ordering rule for every Node phase or host API. Long synchronous work delays callbacks on that execution thread; workers are a separate parallelism mechanism. A try/catch surrounding registration does not catch an exception thrown later by a timer. See the runnable [event-loop examples](../../labs/week13/examples/event-loop-traces.cjs).

## TypeScript: static checks versus runtime evidence

```typescript
export {};
type Message = {kind: 'text'; body: string} | {kind: 'count'; value: number};
function display(m: Message): string {
  return m.kind === 'text' ? m.body : String(m.value);
}
const raw: unknown = JSON.parse('{"kind":"text","body":"hello"}');
function isText(x: unknown): x is {kind: 'text'; body: string} {
  return typeof x === 'object' && x !== null &&
    'kind' in x && x.kind === 'text' &&
    'body' in x && typeof x.body === 'string';
}
if (isText(raw)) console.log(display(raw));
```

A discriminant narrows the union inside a function accepting either alternative. An assertion such as raw as Message would not validate external data; type annotations are erased. A guard checks a specified shape, not every business invariant or authorization rule. In A7 the JavaScript application and the TypeScript fixture are separate exercises.

## Self-checks (predict, execute, explain)

1. What changes if two closures share one mutable lexical binding?
2. Why is a newly created arrow function with identical text not the registered listener?
3. What is the difference between synchronous event dispatch and a timer callback?
4. Which type errors can TypeScript detect before execution, and which input errors need runtime checks?
5. How does the Go channel pipeline differ from a Node event bus when a handler blocks?

## References

- Sebesta 12e §9.12 (Closures), §14.5 (Introduction to Event Handling); section titles are preferable to page numbers.
- [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)
- [MDN Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures)
- [MDN JavaScript execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)
- [MDN Equality comparisons and sameness](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness)
- [Node Events](https://nodejs.org/api/events.html) and [event loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html), [narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html), [Playground](https://www.typescriptlang.org/play)

Return to the [lecture](lecture.md) and [Week 13 workshop](../../labs/week13/README.md).
