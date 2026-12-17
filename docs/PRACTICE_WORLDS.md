# Pip’s math worlds

The third release shipped in [pull request 51](https://github.com/NewAfrikwave/math-stars/pull/51). This follow-up is a separate local build.

## Try it

On learner home, choose **Pip’s math worlds**. Both activities also appear under Math on the discovery path. Choose a world, watch a worked example, and select **My turn**. Pause, step, and replay controls support self-paced learning. The reduced-motion setting starts the demonstration paused.

| World | Early skills | Later skills |
| --- | --- | --- |
| Firefly Grove | Count lanterns and combine sets of lights | Multiply equal groups and divide a total into equal shares |
| Sky Harbor | Count forward along a number line | Move in equal steps, subtract by jumping left and work in tenths |

Two correct answers in a row without a clue or retry raise the difficulty one step. Using a clue or retrying a missed answer makes the following puzzle one step easier. Three difficulty settings stay within each grade. Worked examples use a separate task. They do not earn credit.

Finish a set of three puzzles to earn the world’s sticker. In the explorer room, choose it and then a shelf. Earn both stickers to unlock the Aurora scarf in **Accessories**. It works on human and animal characters. Replaying a world preserves earlier rewards and does not change lesson stars.

The family practice recap shows total puzzles solved in each world for the current grade, how many in the latest set were solved without a clue or retry, and the next difficulty. Saved progress uses the existing learner journal, with one compact entry per grade and world. No database migration is needed.

## Benchmark

ABCmouse’s [activity overview](https://support.abcmouse.com/hc/en-us/articles/34386014106135-ABCmouse-Plan-Comparison) describes themed environments and personalized activities. Its [reward guide](https://support.abcmouse.com/hc/en-ca/articles/360048194433-What-are-Tickets-and-how-are-they-used) explains how finished work unlocks personalization. Math Stars uses original illustrated worlds with its existing room, sticker collection and character studio.

## Checks

The production Webpack build, TypeScript, changed-file lint and 159 automated tests passed. The generator tests checked 4,320 worked example and practice cases across six grades, two worlds and three settings.

Chromium checks used separate local preschool and Grade 4 profiles with desktop and phone layouts. They covered demonstration controls, reduced motion, solving and retrying, reloading after a mistake, changing difficulty, leftward subtraction, both sticker milestones, shelf placement, equipping the scarf and parent reporting. The third release was verified on the public site by deployment identity, client assets and a completed public sample. No live family accounts were used.

The practice worlds have yet to be evaluated with children or on physical tablets. Cross-device offline conflicts and read-aloud playback were outside these browser checks.
