# Math Stars learning experience review

December 16, 2026 · Reviewed against main at f59e9da

## Findings and changes

The original home screen already resumed a curriculum lesson, but the daily path was a static card among activities. A learner could finish two stops and still see the same invitation. The new home strip shows the next stop and today's progress. The illustrated map lets the learner resume an unfinished stop, jump to a different one, browse by subject, or visit their room.

| Area | Finding | Change |
| --- | --- | --- |
| Daily practice | With no recent need, a fixed fallback could keep presenting the same math pair. | Rotate grade-appropriate skills and review unresolved clues or assisted attempts from the previous seven days. Today's work affects the next day's plan. |
| Feedback | Required demonstrations could be interpreted as a need for intervention. | Record demonstrations separately. Prefer an actual attempt when both exist. Preserve the history of using a clue before succeeding independently. |
| Challenge | Several activities shared numbers across grades. | Add Star Builders across all five existing levels and vary the number ranges in the orchard, number line, rounding and subtraction activities. |
| Motivation | The existing three-sticker crown was hidden in character settings. | Show the sticker goal while collecting and invite the learner to try on the crown when available. Daily stars mark stops and do not change the lesson star balance. |
| Family progress | The recap showed a final outcome without the path or earlier support. | Show today's plan, a seven-day count of distinct finished stops and which skills moved from help to independent work. Replays count once per stop per day. |
| First visit | Grade selection only displayed text. The Arcade preview covered three of six games. | A child can try a grade-specific problem without an account. All six games appear in the preview. |

## What a family can try

| Level | Star Builders practice |
| --- | --- |
| Preschool | Fill a five-frame and count the missing stars. |
| Grade 1 | Complete ten and connect the parts to an addition equation. |
| Grade 2 | Complete twenty, then cross ten to reach another target. |
| Grade 3 | Shade equal parts and represent a fraction from a short story. |
| Grade 4 | Match equivalent lengths using smaller pieces, then reverse the comparison. |

Each path activity starts with its existing saved steps for that day. Star Builders gives one guided example and two practice tasks. A clue or error on an independent task leads to a fresh example. The family recap summarizes recent performance. One correct answer is insufficient evidence of lasting mastery.

## Benchmark and remaining gaps

I used ABCmouse’s public documentation for [learning paths](https://support.abcmouse.com/hc/en-us/articles/34386400234263-Getting-Started-with-the-Learning-Paths-in-ABCmouse), [daily activities](https://support.abcmouse.com/hc/en-us/articles/34386745954839-How-to-Access-Daily-Learning-Quest-or-Today-s-Recommended-Activities) and [parent progress tracking](https://support.abcmouse.com/hc/en-us/articles/34852322476695-Progress-Tracking-for-Parents-in-ABCmouse). The map uses Math Stars artwork, curriculum, journal and rewards.

1. **Connect daily practice to the full curriculum.** The main lesson sequence and the discovery journal still track different evidence. Map lesson objectives to discovery skills before using one to infer mastery of the other.
2. **Add dedicated kindergarten content and separate reading placement.** The current five levels jump from preschool to grade 1. Reading and math still share a level. Both additions need curriculum review, progression rules and learner testing.
3. **Measure retention.** Check the same skill with a new problem several days later. Track independent success separately from assisted completion, and validate the difficulty with children and educators.

## Verification

The production Webpack build, TypeScript, lint on changed source files, and 147 automated tests passed. Chromium checks covered all five public samples and a Grade 4 learner, including small screens, saved progress after reload, help and fresh practice, all three daily stops, equipping the crown, and the PIN-protected recap. Local tests used an isolated SQLite database. No production family records were used.

The journal format is additive. Historical assisted records remain unchanged. Older sessions cannot reliably distinguish a required demonstration from requested help. Physical tablets, cross-device offline synchronization and classroom learning outcomes remain unverified.
