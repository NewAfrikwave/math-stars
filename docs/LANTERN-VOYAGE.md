# Adventure Academy · The Lantern Voyage

Phase 11 follows [Pip’s math workshop](https://github.com/NewAfrikwave/math-stars/pull/57). The [ABCmouse Learning Paths overview](https://support.abcmouse.com/hc/en-us/articles/34386400234263-Getting-Started-with-the-Learning-Paths-in-ABCmouse) informed the themed journey, visible progress and chapter rewards. The Lantern Voyage is an original Math Stars story. Its new illustrated map was made with image generation. The boat, route, animated effects and pins are rendered in the app.

## Explore the voyage

Select a learner, open **Adventure Academy** beside **Skill Compass**, then choose **Start voyage**. Meet Pip and Luma and help the boats get home for Lantern Night. Each chapter has two math questions and a puzzle. The speaker uses a browser voice when available and sound is enabled. The story also appears in text. Reduced motion disables decorative animation.

| Chapter | Island puzzle | Pin |
| --- | --- | --- |
| Maple Harbor | Load numbered crates in ascending order | Golden Anchor |
| Windmill Hill | Repeat a signal flag pattern | Wind Spinner |
| Crystal Cove | Choose a set of crystals with the target sum | Violet Prism |
| Beacon Point | Follow a series of directions on a grid | Guiding Light |

Tap a crystal again to remove it or choose **Undo** to remove the last selection. On the other islands an incorrect move keeps the correct part of the sequence and gives a clue. Visit **Pins** to replay a finished chapter. Lighting all four islands earns the title **Keeper of the Light** for that grade.

## How the journey adapts

The story order stays fixed across Preschool through Grade 4. The four grade-specific math skills each appear once, in an order chosen from Skill Compass, lesson completion and workshop data. Topics completed with workshop support receive extra priority. With no history, the first chapter starts at the middle difficulty. The second math question becomes easier after support or harder after independent success, within the three available levels. Puzzle difficulty changes with the grade.

The practice journal holds one bounded record per learner, grade and chapter. It stores the selected skill, starting level, support flags, completed tasks and puzzle moves. Closing and reopening resumes the saved challenge. Replays are temporary and keep the original results. Existing offline sync queues moves until the connection returns. On two devices editing the same chapter, the latest update wins.

Open **Explorer kit → Grown-ups → Adventure Academy → See the voyage log** to see independent and supported results. Academy pins do not change grades, lesson locks, star totals, placement or saved lesson checkpoints.

## Verification

Run `bun test tests/lantern-voyage.test.ts` to check all grade routes, validation, resumption, clues and personalization. Before release, also run the full test suite, type checks, lint and production build. Test the map, keyboard navigation, narrow phones, profile switches, a connection interruption and a completed replay in a browser.
