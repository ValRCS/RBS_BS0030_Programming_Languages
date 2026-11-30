# BS0030 Programming Languages

**Programming paradigms through representative languages**

Riga Business School · Riga Technical University (RTU)

| | |
| --- | --- |
| **Course** | BS0030 Programming Languages |
| **Academic year** | 2026/2027, Fall semester |
| **Credit points** | 8 CP |
| **Language of instruction** | English |
| **Weekly format** | 2 academic hours of lecture + 2 academic hours of practical work |
| **Instructor** | Valdis Saulespurens, Lecturer, RTU |
| **Contact** | [valdis.saulespurens@rtu.lv](mailto:valdis.saulespurens@rtu.lv) |

## Interactive course website (GitHub Pages)

**[Open the BS0030 interactive course website](https://valrcs.github.io/RBS_BS0030_Programming_Languages/)**

[Browse all 14 weeks](https://valrcs.github.io/RBS_BS0030_Programming_Languages/#weeks) · [Week 13 interactive lecture — JavaScript / TypeScript](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week13/index.html)

The website complements the repository's lecture notes and practical work with browser-based learning materials. All 14 weekly pages are available for navigation; Week 13 is a complete interactive lecture, while the other weeks currently provide outlines and resource links and will be expanded over time.

[Full course syllabus](syllabus/BS0030_Programming_Languages_Syllabus_Fall_2026.md)

## Weekly course materials

The course schedule remains syllabus-led: SQL in Week 7, midterm in Week 8, Kotlin in Weeks 9–10, Go in Weeks 11–12, and JavaScript/TypeScript in Weeks 13–14.

| Week | Lecture | Practical | Interactive page |
| --- | --- | --- | --- |
| 1 | Moodle | [Language-comparison demonstration](labs/week01/README.md) | [Weekly page](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week01/index.html) |
| 2 | Moodle | [Lab](labs/week02/README.md) | [Weekly page](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week02/index.html) |
| 3 | Moodle | [Lab](labs/week03/README.md) | [Weekly page](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week03/index.html) |
| 4 | Moodle | [Lab](labs/week04/README.md) | [Weekly page](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week04/index.html) |
| 5 | [Notes](lectures/week05/lecture.md) | [Lab](labs/week05/README.md) | [Weekly page](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week05/index.html) |
| 6 | [Notes](lectures/week06/lecture.md) | [Lab](labs/week06/README.md) | [Weekly page](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week06/index.html) |
| 7 | [Notes](lectures/week07/lecture.md) | [Lab](labs/week07/README.md) | [Weekly page](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week07/index.html) |
| 8 | [Notes](lectures/week08/lecture.md) | [Lab](labs/week08/README.md) | [Weekly page](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week08/index.html) |
| 9 | [Notes](lectures/week09/lecture.md) | [Lab](labs/week09/README.md) | [Weekly page](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week09/index.html) |
| 10 | [Notes](lectures/week10/lecture.md) | [Lab](labs/week10/README.md) | [Weekly page](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week10/index.html) |
| 11 | [Notes](lectures/week11/lecture.md) · [Goroutines supplement](lectures/week11/goroutines-supplement.md) | [Lab](labs/week11/README.md) | [Weekly page](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week11/index.html) |
| 12 | [Notes](lectures/week12/lecture.md) | [Lab](labs/week12/README.md) | [Weekly page](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week12/index.html) |
| 13 | [Notes](lectures/week13/lecture.md) | [Lab](labs/week13/README.md) | [Interactive lecture](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week13/index.html) |
| 14 | [Notes](lectures/week14/lecture.md) | [Lab](labs/week14/README.md) | [Weekly page](https://valrcs.github.io/RBS_BS0030_Programming_Languages/weeks/week14/index.html) |

[Midterm preparation](assessments/midterm-preparation.md) and [final preparation](assessments/final-preparation.md). Actual assessment questions, keys and instructor masters remain private.

Assessed specifications: [A3](labs/week06/a3-assignment.md), [A4](labs/week07/assignment.md), [A5](labs/week10/assignment.md), [A6](labs/week12/assignment.md), [A7](labs/week14/assignment.md).

## Start here: fork once, use your fork all semester

GitHub Codespaces is the officially supported development environment for BS0030.

The course workflow is:

```text
PUBLIC COURSE REPOSITORY
        ↓
      Fork once
        ↓
YOUR-GITHUB-USERNAME/RBS_BS0030_Programming_Languages
        ↓
Create Codespace from YOUR fork
        ↓
Select the environment required for the current week
        ↓
Complete the lab in your fork
        ↓
Commit and push your work
        ↓
Sync new instructor material into the same fork later
```

> **Codespace = disposable language laboratory.**  
> **GitHub fork = permanent course portfolio.**

### Select the environment for the current lab

After syncing your fork, create or reopen the Codespace appropriate for the **current week**:

| Week(s) | Codespace configuration | Verification |
| --- | --- | --- |
| 1–2, 7–8, 13–14 | **BS0030 Core** | `bash scripts/check-core-environment.sh` |
| 3–4 | **BS0030 Functional — Clojure** | `bash scripts/check-functional-environment.sh` |
| 5–6 | **BS0030 Logic — SWI-Prolog** | `bash scripts/check-logic-environment.sh` |
| 9–10 | **BS0030 Kotlin** | `kotlinc -version && java -version` |
| 11–12 | **BS0030 Go** | `go version` |

The same fork works for the entire course even when the Codespaces differ. Use the per-week lab README for exact commands. Local development is permitted, but assessed programs must work in the specified course environment. Week 1 uses complete public demonstrations; the Moodle quiz remains private.

## Keeping your fork up to date

New lecture material, labs, and environment configurations will be added to the public repository during the semester.

Before starting a newly released week:

1. open your fork on GitHub;
2. use **Sync fork** / **Update branch** to bring in upstream course changes;
3. resolve any conflicts before beginning new work;
4. open or rebuild the Codespace required for that week's language environment.

To reduce conflicts, course-provided files and student-owned files are separated where practical. In Week 6:

```text
Course-provided:
labs/week06/README.md
labs/week06/assignment.md
labs/week06/starter/

Student-managed:
labs/week06/work/
```

Copy the Week 6 starter file into `work/` once, then make your changes only in the working copy. Do not edit the course-provided starter file unless the lab explicitly tells you to do so.

## About the course

Programming Languages examines how different languages express computation and how their design choices affect the programs we write. The course is **paradigm-first rather than language-first**: representative languages are used to explore different ways of organizing state, functions, inference, relations, objects, communication, and asynchronous events.

The objective is not to master seven languages in one semester. It is to develop the conceptual vocabulary and practical experience needed to learn unfamiliar languages, compare their strengths and limitations, and select an appropriate programming model for a problem.

The course begins with language design, history, syntax, semantics, and an imperative baseline. It then examines functional, logic, relational, object-oriented, concurrent, and event-driven programming.

### Prerequisites

The course is intended for second- and third-year bachelor students who have completed introductory programming and Algorithms. Students should be comfortable with Python or another general-purpose language, including functions, collections, control flow, basic objects, and elementary debugging. BS0013 Data Structures with C++ is strongly recommended but may be taken concurrently.

### Learning objectives

By the end of the course, students should be able to explain and compare programming-language constructs; read and write simple BNF/EBNF grammars; reason about types, scope, bindings, and evaluation; implement small programs in substantially different paradigms; and justify language and design choices using evidence from program behavior.

## Semester structure and estimated schedule

| Week | Date (Monday) | Topic | Main language or focus |
| ---: | --- | --- | --- |
| 1 | 7 September 2026 | Language overview and imperative baseline | Python, C++, language history and implementation |
| 2 | 14 September 2026 | Syntax, semantics, and parsing | BNF/EBNF, tokens, ASTs, tiny parser/interpreter |
| 3 | 21 September 2026 | Functional Programming I | Clojure: functions, immutability, recursion |
| 4 | 28 September 2026 | Functional Programming II | Clojure: persistent data, closures, composition, effects |
| 5 | 5 October 2026 | Logic Programming I | Prolog: facts, rules, unification, backtracking |
| 6 | 12 October 2026 | Logic Programming II | Prolog: recursion, search, constraints |
| 7 | 19 October 2026 | Declarative / relational programming | SQL: relations, joins, aggregation, subqueries |
| **8** | **26 October 2026** | **Midterm and consolidation** | **Assessment of Weeks 1–7** |
| 9 | 2 November 2026 | Object-Oriented Programming I | Kotlin: classes, interfaces, encapsulation, polymorphism |
| 10 | 9 November 2026 | Object-Oriented Programming II / Type Systems | Kotlin: generics, nullability, data and sealed classes |
| 11 | 16 November 2026 | Concurrency I | Go: goroutines, channels, message passing |
| 12 | 23 November 2026 | Concurrency II | Go: worker pools, cancellation, coordination |
| 13 | 30 November 2026 | Event-Driven Programming | JavaScript / TypeScript: events, callbacks, event loop |
| 14 | 7 December 2026 | Asynchronous Programming and Synthesis | JavaScript / TypeScript: promises, async/await, comparison |

**Rust is optional supplementary material and is not part of the core curriculum.**

## Development environments

The repository uses several Dev Container configurations during the semester rather than one oversized environment containing every language.

Currently published environments are:

```text
.devcontainer/
├── core/
├── functional/
└── logic/
```

**Core** is used for Week 2 and supports Python, C/C++, Node.js, Git, and SQLite.

**Functional** is used for Weeks 3–4 and provides Java, the Clojure CLI, Git, and Calva. Weeks 3 and 4 each pin Clojure **1.12.6** in their respective `deps.edn` files.

**Logic** is used for Weeks 5–6 and provides SWI-Prolog and Git.

Later paradigm blocks will add their own environments for Kotlin, Go, and JavaScript/TypeScript.

Students keep the same GitHub fork even when they create a new Codespace for a different language block.

## Repository structure

- `lectures/week05` through `lectures/week14`: published reading notes and approved diagrams; earlier lecture materials and quizzes are distributed through Moodle.
- `labs/week01` through `labs/week14`: practical instructions, public examples, starter code or embedded code snippets, and student tasks.
- `.devcontainer/`: five course environment definitions.
- `scripts/`: public environment checks and Week 1 example test script.
- `assessments/`: student-facing preparation only; assessment keys remain private.
- `docs/`: public GitHub Pages website, including weekly navigation and interactive learning materials.

Student work should be stored under each lab's `work/` directory in the student's own fork. Moodle remains the authoritative source for assessment instructions and deadlines.

## Teaching and assessment

Each week normally combines a lecture, practical experimentation, and comparison with previously studied paradigms.

| Assessment component | Weight |
| --- | ---: |
| Programming assignments | 40% |
| Weekly quizzes and participation | 10% |
| Midterm examination | 20% |
| Comprehensive final examination component | 20% |
| Timed cumulative final quiz | 10% |
| **Total** | **100%** |

Moodle is the authoritative location for announcements, deadlines, quizzes, grades, and official submissions. A GitHub commit or repository link alone is not an official submission unless the assignment explicitly says so.

## Reading and reference materials

Students have semester access through RBS/Pearson to Robert W. Sebesta, *Concepts of Programming Languages*, 12th edition. Global Edition pagination may differ, so readings will normally be identified by chapter or section.

Useful official references include:

- [Clojure](https://clojure.org/) and [ClojureDocs](https://clojuredocs.org/)
- [SWI-Prolog](https://www.swi-prolog.org/)
- [SQLite documentation](https://www.sqlite.org/docs.html)
- [Kotlin documentation](https://kotlinlang.org/docs/home.html)
- [Go documentation](https://go.dev/doc/)
- [MDN JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)
- [TypeScript documentation](https://www.typescriptlang.org/docs/)
- [GitHub Codespaces documentation](https://docs.github.com/en/codespaces)

## Moodle and course communication

The RTU ORTUS Moodle course is authoritative for announcements, deadlines, quizzes, grades, and official submissions. This repository provides version-controlled student materials and code.

If a repository description and a current Moodle announcement differ on an assessment requirement, follow the Moodle announcement and contact the instructor if clarification is needed.

