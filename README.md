# THU Introduction to Decision Making

A student-built study companion for **Introduction to Decision Making (70160513-1)** at Tsinghua University, based on the lecture materials by **Associate Professor Hai Jiang**, Department of Industrial Engineering.

**[Open the study website](https://lenniaconrad.github.io/thu-decision-making/)** · [Read the lectures](https://lenniaconrad.github.io/thu-decision-making/lectures.html) · [Practice with hints](https://lenniaconrad.github.io/thu-decision-making/practice.html)

The reader follows the white, purple and teal design of the Intro to AI and EEE companions. It contains 88 topics in eight reading sections: foundations and airline pricing; LP formulation and geometry; sensitivity analysis; simplex and bases; computer solution; modeling examples; assignment practice; and exam review. The course materials index links all four chapters, the COPT practical tutorial, all nine problem sets, both in-class quizzes, class notes, the midterm with its official answers and the available official answer keys. Repeated Chapter 2 material is consolidated.

- Reflowed explanations, equations, worked examples and native HTML/SVG graphs. No embedded slides or copied teaching images.
- Experiments for break-even, airline fares, feasible production, objective coefficients and labor availability.
- Search (including Homework/Assignment aliases), direct links, whole-section reading and printing, keyboard navigation, and controls retained within the current browser tab.
- Accessible source-data tables, selectable LP/command/Python examples, downloadable COPT scripts, and native feasible-region graphs for the graphical assignments.
- Practice for every lecture section: 52 exercises covering Homework 1–9, both quizzes, class examples, both midterm parts and solver examples, three progressive hints each, a private working area, hidden comparison solutions, checklists and graphical comparisons where relevant.
- Session-only reading and practice state. No account, analytics, completion dashboard or permanent progress record. Working notes stay in the current browser tab; nothing is submitted.
- Lecturer portrait and official profile links, with image provenance in `assets/ATTRIBUTIONS.json`.

## 2 December update

Rewrote everything from just before the midterm onwards so that a beginner can learn from it: standard form, simplex by algebra and by tableau, matrices, rank and bases, basic feasible solutions, bases as points, the optimality test and the canonical tableau. The lessons now teach directly in plain language (idea, one fully worked example, method, common mistakes, check question) instead of describing where each note came from. All tableaux use the course layout: −Z in the top-left cell, reduced costs in the top row, pivot marked with *.

Added the 2 December class (9 photos, kept private): building the tableau for a given basis, minimization problems, the Big M method with artificial variables, and how the tableau shows an infeasible or unbounded problem. Four new lessons and four practice questions.

Added Homework 8 (rank and bases), Homework 9 (inverse of a basis, basic solutions, the reduced-cost formula) and both in-class quizzes (18 and 25 November) as lessons with practice. Homework 7 now follows its official answers. The midterm review now follows the official midterm answers, including the two written problems (feed mix and studio packages, with figures). The 2025 paper's minimum problem is solved with Big M. Generic practice hints were replaced with three problem-specific hints each.

Every number was recomputed independently with exact fractions, SymPy and HiGHS. `scripts/audit-board-exam.py` now checks every published tableau in the course layout against B⁻¹ of its basis. Desktop and 390 px mobile layouts were checked headlessly.

## 1 December update

Added the latest board notes, “Correctness of the simplex method”, from 10 supplied photos (received 1 December; the class date is not confirmed). Three new lessons in the simplex section:

- **Every basis is a point**: the six pottery bases drawn in the (x2, x3) plane and in (x1, x2, x3) space as native SVG, with a table of all six basic solutions.
- **Why the simplex stopping rule is correct**: the optimality theorem (reduced costs ≤ 0 at a basic feasible solution means optimal) with its proof in four steps.
- **Derive the canonical tableau and the reduced cost**: the tableau in matrix form, the reduced-cost definition, and the pottery tableau built straight from the inverse basis.

Board corrections are stated on the page: D = (40, 0, 0) with Z = 1600 and E = (0, 40, −40) are basic but infeasible, so 1,600 and 2,000 are not reachable profits; the Z = 1200 line crosses the x2 axis at 40/3, not at the nearby tick labeled 10; the split objective is max, not min. Parts that were not on the board (the wiped table of bases, remarks after the theorem, the sign-convention note) carry an “Added for study” tag. Three new practice questions with three hints each; one uses a small made-up model and is labeled as such.

No other board photos for this course were found in earlier Claude Code or Codex sessions or in WeChat temporary files. The photos show people and are not part of this repository or the site; `content/source-coverage.json` lists them by hash only.

`python3 scripts/audit-board-correctness.py` recomputes every basis, both pictures, all reduced costs and the practice models with exact fractions and HiGHS. `test-board-correctness.cjs` checks the new pages, figures, labels and practice. Desktop and 390 px mobile layouts were checked headlessly with Playwright; a CSS fix keeps KaTeX's hidden MathML inside each horizontal scroller, so wide formulas no longer make whole pages scroll sideways on phones.

## 18 November update

Synchronized all seven current Learn courses successfully; Decision Making added `Midterm Exam.zip` with a transportation workbook and quarterly cash-flow LP. No newer lecture deck was found. Recreated 20 supplied board photos as readable notes on standard form, both pottery simplex paths, tableau pivots, matrix notation, Gaussian elimination, rank, bases and basic/nonbasic variables. The original photos are archived only in the private course notes folder. Added the complete quarterly financing model and an independently solved schedule. The exact early-November class date is unspecified; the second photo batch is dated 18 November.

Added both Homework 7 problems with algebraic dictionaries, full tableaux and hidden practice solutions. The handout labels them final-exam material, excluded from the midterm. Reconciled newly available official Homework 4–6 keys with the existing worked models. The Homework 5 key refers some solver answers to a separate code file that was not present in the synced inventory; companion code remains labeled as such.

The midterm is marked complete. Current released transportation and cash-flow solution models are distinct from the older question paper explicitly dated 5 November 2025. No separate current-year question paper was found. Recreated all problems in that older paper with independently derived solutions. No personal submissions, marks, grades, grading notices or screenshots enter this repository or the public site.

`python3 scripts/audit-board-exam.py` checks every published new tableau against its original coefficient matrix, enumerates all six pottery bases, solves both Homework 7 models, sweeps the pastry sensitivity curve, verifies transportation flows/dual prices and reconciles all eight quarterly cash balances. Browser access was unavailable; native figures were rendered with Inkscape, and route, math, practice and print lifecycle behavior is checked with jsdom.

## 1 November update (historical)

Added the six-page Assignment 6 handout: the algebraic RHS sensitivity lesson, pottery/fertilizer examples, both capacity-planning models, native feasible-region and marginal-value diagrams, and two hint-based practice exercises. All 14 earlier source hashes still match; the new source brings coverage to 15 files and 241 pages/slides. Expected Solver results are independently calculated, not fabricated Excel reports. The handout requires actual Excel files plus the answer PDF in a ZIP.

## Source basis and corrections

The initial synchronized course-folder inventory was completed on 1 November 2026; the dated update above extends it with board notes and newer official materials. That initial inventory contains **195 lecture PDF pages**, **12 COPT tutorial slides**, and **34 assignment/answer-key pages** (241 pages/slides in total). The updated Chapter 3 file is `chapter03-2--5beb6393ab.pdf`; the earlier 22-page deck remains in the audit inventory as superseded. All 15 inventoried file hashes match the local synchronized sources. Original course PDFs and the PPTX remain outside this repository. Personal submissions, student identifiers, course contacts and another student's defense presentation are not included.

`content/source-coverage.json` maps every source page to a topic or explicitly identifies title/administrative context. Source hashes identify the versions used. `content/lecture-audit.json` records the 27 October visible-page audit and its corrections. Topic and section labels separate visible lecture statements from worked derivations and added modeling assumptions. This inventory is an audit trail, not a guarantee that all spoken lectures, future materials or exam questions are represented. The reader’s “Lecture references” disclosures identify source pages.

Notable clarifications are stated where they matter:

- The visible Chapter 1 total-cost formula correctly adds fixed and variable cost. An earlier reader warning mistook a PDF text-layer artifact for a slide typo; that warning has been removed.
- The intended pottery clay row is `4x1 + 3x2 <= 120`. The revised Chapter 3 still contains the older mistyped COPT screenshot and its 1,600 result. The separate COPT 8.0.7 tutorial corrects the row and gives (24,8), objective 1,360.
- At the feasible pottery point (5,10), clay usage is 50, not the printed 70.
- At fare $38, the teaching text corrects the observed total to 65 (57 business plus 8 leisure). The original printed 60 is retained only in the audit record. The fitted demand curves are unchanged.
- Willow Valley uses 2 labor hours per bowl, not 1. Its earlier reader transcription and derived results have been corrected. The overwritten labor RHS is retained as a parameter rather than asserted as certain.
- A technology coefficient of 1.33 is distinguished from the rounded value of 4/3.
- All ten Chapter 4 formulation pages are visibly blank. The reader separates visible problem data from explicitly derived models, with inventory/timing assumptions and the DEA convention stated.
- The final uncertain-investment slide gives incomplete probabilities for project B. The reader does not invent the missing outcome.
- The Assignment 2 answer key swaps the coordinates of a nonoptimal claims-staffing corner and rounds the optimum cost down incorrectly; the reader shows direct-substitution corrections.
- In the Assignment 3 farm answer, $520 corn profit makes all-corn optimal but not uniquely optimal; uniqueness needs a strict increase.
- Assignment 3 Excel sensitivity values are explicitly derived expectations, not fabricated Excel reports. Assignment 4 and 5 worked solutions are labeled as derived, with their modeling conventions stated.
- The new benchmark discussion is a dated course snapshot, not a current solver recommendation.

Explanatory derivations and worked results are author additions based on the stated model data. This is an independent study aid, not an official university publication.

## Develop and verify

Requires Node.js 18 or later (CI uses Node 22).

```sh
npm ci
npm test
npm run build
python3 -m http.server 8000 --directory .build/site
```

Edit `content/lectures.json`, then regenerate its browser bundle:

```sh
node scripts/build-lecture-content.cjs
node scripts/build-practice-content.cjs
```

`npm test` checks every route, rendered math, search (including native tables and mathematical notation), keyboard-addressable controls, home experiment, state restoration, print preparation/restoration, asynchronous print dialogs, failed print calls and extreme experiment settings, local links, numerical models and page mapping. The independent `scripts/audit-models.py` audit uses NumPy and SciPy/HiGHS to solve 22 source-based models and sweep the sensitivity boundaries. It checks the worked numerical results separately from the browser calculations. Run it with `python3 scripts/audit-models.py` when those optional Python dependencies are installed. `python3 scripts/audit-assignment6.py` checks both new capacity models against HiGHS across 329 RHS values each, including both sides of every breakpoint and the interior dual prices. `python3 scripts/audit-assignments.py` independently checks the Assignment 1–4 numerical results, unboundedness, and sensitivity endpoints. The downloadable COPT pottery and Assignment 5 programs were run with COPT 8.0.7; their results were checked against the worked models. Native SVG diagrams were rendered with Inkscape for visual inspection.

Practice questions live in `content/practice.json`; `practice-index.js` contains only lightweight reader links, while `practice-content.js` loads full exercises on the practice page. Homework wording is restated from the course files; added hints and solver exercises are labeled. Official answer keys are distinguished from independently derived answers, and expected Excel values do not pretend an actual workbook was run.

The DOM tests cover all 88 topics and 52 practice exercises, source tables, code blocks, downloads, material-index routes, privacy exclusions, and source-page coverage, visible-source fidelity regressions, and lecture audit coverage, as well as the existing controls and print lifecycle. Practice tests exercise progressive hints, hidden solutions, graphs, comparison checks, notes, reset, session restoration, blocked storage, invalid routes and lecture entry points. They do not replace a browser rendering engine. Browser layout and actual print-dialog rendering were not visually tested in this environment because no browser surface was available.

Only an explicit allowlist of runtime files is copied into `.build/site`. Built HTML references content-hashed script/style URLs so a refreshed page loads the corrected course content rather than reusing an older cached bundle. GitHub Actions runs the checks and publishes successful `main` builds to GitHub Pages. Source PDFs, local review images and test dependencies are not deployed.

## Credits

Course material: Associate Professor Hai Jiang, Tsinghua University. [Official profile](https://www.ie.tsinghua.edu.cn/eng/info/1051/1023.htm). Mathematical typesetting: [KaTeX](https://katex.org/), distributed with its license. Lecturer portrait rights remain with the original owner. No blanket license is asserted over third-party course material.
