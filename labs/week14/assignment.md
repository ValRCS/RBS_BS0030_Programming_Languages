# A7: Event-Driven and Asynchronous Application

Course weight: **5%**. Local rubric: **100 points**. Deadline and submission procedure are announced in Moodle.

## Week 13 baseline

Preserve the Week 13 commit showing two synchronous named `borrow-request` subscribers (decision and audit), exact-reference listener disposal, a pure eligibility function, and a TypeScript runtime payload guard. Week 14 extends the same application with asynchronous local lookups, promise composition, bounded overlap and cancellation or freshness protection. The rubric below grades the complete A7; Week 13 is not a separate graded assignment.

## Task and evidence

Extend the Week 13 app using the Week 14 local lookup fixture. Demonstrate valid, invalid and empty inputs. Include one TypeScript payload example with runtime validation of unknown data. The main runnable Node app can remain JavaScript. No remote service, framework or real network benchmark is required.

Submit working source, run instructions, result evidence and your explanation in the week work folder. The expected solution must run in the designated course environment and be explainable and modifiable in a code defence.

## Rubric

| Points | Criterion |
| ---: | --- |
| 20 | Event-driven shell, named events and explicit listener cleanup. |
| 20 | Correct promise/async composition with all application work returned or awaited. |
| 20 | Deliberate success/failure handling and deterministic local fixtures. |
| 15 | Bounded overlap of at most two operations or clearly explained sequential batching. |
| 15 | Cancellation or freshness protection with evidence of cleanup. |
| 10 | Pure core, typed/validated payload example and comparison with two previous paradigms. |

Use the supplied executable batch tests (see README), plus integration tests for the event shell and your chosen cancellation/freshness strategy. Preserve the Week 13 baseline commit. The tests define a common batch interface; equivalent designs may provide a thin adapter. Use the [lab test evidence matrix](README.md#reproducible-test-evidence) when preparing your submission. Include reproducible run commands, assertions or observed outputs and explanation of listener cleanup, input order, bounded overlap and cancellation or freshness. The supplied teaching scaffold is not a complete A7 implementation.

## Assistance and authorship

Follow the syllabus assistance policy and any stricter Moodle instructions. Disclose substantial external or AI-generated code when requested, and be able to explain every submitted part. Copying another student's assessed implementation is not permitted.
