# Connected math and reading paths

The [second release](https://github.com/NewAfrikwave/math-stars/pull/50) added kindergarten, a reading check and Memory garden. This follow-up is a separate local build.

## What changed

ABCmouse describes [separate subject paths](https://support.abcmouse.com/hc/en-us/articles/34386400234263-Getting-Started-with-the-Learning-Paths-in-ABCmouse) and a [family report](https://support.abcmouse.com/hc/en-us/articles/34852322476695-Progress-Tracking-for-Parents-in-ABCmouse) that shows a child's current unit, future units and completed work. The new Math Stars views use the existing lesson sequence, reading choices, saved practice and original stories.

| Starting point | What to try |
| --- | --- |
| Learner home → My learning paths → Math | Pick a topic or resume the suggested lesson. A locked lesson names its prerequisite. Twenty lessons link to a related game when that skill is up next in its topic. |
| Learner home → My learning paths → Reading | Open any of 30 books in 10 sets. Build the word, answer a question and identify the sentence supporting the answer. Resume a partially read book after returning. |
| Explorer kit → Grown-ups → Practice recap | Switch subjects, check what comes next, expand the unit list and try an activity together. Each math topic has its own activity. |
| Reading starting point → Story clues | The new long-vowel sets use six four-sentence stories with questions about cause, intent and inference. A previously started book still comes first. |

## How progress works

Math uses the selected grade's lessons. A saved practice checkpoint takes priority, including a replay. Family totals and average lesson scores exclude other grades. Earlier work remains saved. Stars still reflect the full learner account. Extra games keep their own evidence and cannot complete a lesson.

Reading counts a book once when the child identifies a supporting sentence. The reading starting point orders the sets, and switching it preserves progress. Finishing an activity with help still counts as completion. The recent practice recap reports assistance separately.

## Verification and limits

The production-mode Webpack build, TypeScript, lint on changed TypeScript files and 155 automated tests passed. Tests walked all 117 math lessons and checked all 30 books. Chromium checks used isolated local profiles on desktop and phone widths. They covered a locked lesson, launching a related game, completing a kindergarten lesson, resuming a story after refresh, finding evidence, and checking both family reports. A test profile with two completed lessons across different grades showed one completion for its current grade and retained both records.

The live kindergarten sample was tested without signing into a family account. The new local work requires no schema change. Physical tablets, cross-device offline sync, reading difficulty and learning gains still need hands-on evaluation.
