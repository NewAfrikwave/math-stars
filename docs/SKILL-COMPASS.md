# Skill Compass

Phase 9 builds on [Learn with Pip](https://github.com/NewAfrikwave/math-stars/pull/55). The [ABCmouse description of personalized learning](https://support.abcmouse.com/hc/en-us/articles/34386069711767-How-ABCmouse-Personalizes-Learning) informed the choice to adapt math practice independently of reading. Math Stars uses its own questions, models, rules and lesson links.

## Try it

1. Select a learner. Choose **Skill Compass** below the current lesson, then **Start skill check**.
2. Answer or choose **Not sure**. Each skill appears twice, starting at the middle difficulty. The second question is harder after a correct answer and easier otherwise. Use the speaker for device narration when sound is enabled and a browser voice is available.
3. Choose **See my plan**. Try Pip’s pick, practice any of the four skills, or choose **Learn with Pip** for an explanation. Each practice set has four questions. Leaving after a response saves the next position. A clue stays visible after resuming.
4. Open **Explorer kit → Grown-ups** and find **Skill Compass** in the learner’s practice recap. Expand the four skills to see independent and assisted work. Try the suggested activity away from the screen.
5. A new check keeps the prior results visible to grown-ups until all eight responses are in. Completing it starts a fresh plan and retains the prior check for comparison.

## Coverage

| Grade | Sampled math skills |
| --- | --- |
| Preschool | Counting, comparing, shapes, joining sets |
| Kindergarten | Counting, comparing, adding, taking away |
| Grade 1 | Adding to ten, subtracting, tens and ones, comparing |
| Grade 2 | Adding to twenty, subtracting, place value, arrays |
| Grade 3 | Equal groups, sharing equally, place value, fractions |
| Grade 4 | Multiplication, division, equivalent fractions, area |

## How the plan works

Zero, one or two correct responses set the initial practice level to Warm-up, On track or Challenge. A recent guided lesson completed with help can soften the starting level. During a set, two consecutive independent successes raise the difficulty by one step. A missed, skipped or assisted response lowers it by one. The next set starts at the resulting level.

Unfinished sets come first. The plan rotates away from skills already practiced today, favors skills needing more support and uses lesson completion and guided work to break ties. The daily count uses the device’s calendar. Replaying a skill keeps its daily credit. The small question sample supports practice choices only. It does not measure full-grade mastery or change placement, reading, lesson locks, scores, stars or a saved lesson.

## Storage and verification

Each learner has one versioned check record and up to four current set records per grade in the existing practice journal. The app stores response codes and regenerates questions from the grade, skill, attempt, set and position. No schema migration or external inference service is needed. An interrupted connection queues updates in the existing browser journal. The latest update wins per record when two devices work on the same skill. Use one device at a time for a set.

Run `bun test tests/skill-compass.test.ts` for grade links, generated items, adaptation, saved state, daily rotation, retakes and journal validation. Also run the full test suite, TypeScript and a production build before release.
