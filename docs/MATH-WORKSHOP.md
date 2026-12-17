# Pip’s math workshop

Phase 10 builds on [Skill Compass](https://github.com/NewAfrikwave/math-stars/pull/56). The [ABCmouse classroom](https://support.abcmouse.com/hc/en-us/articles/34386779355671-Navigating-My-Classroom-in-ABCmouse) and its [guided learning and exploration modes](https://support.abcmouse.com/hc/en-us/articles/14561393041047-Understanding-Guided-Learning-vs-Exploration-in-ABCmouse-Classic) informed the two ways to play. The teacher, models, explanations and challenges are original to Math Stars.

## Try the classroom

Choose a learner and open **My classroom → Math workshop**. The classroom resumes an unfinished build first. Otherwise it uses the completed Skill Compass check to suggest a skill, with the first unfinished topic as a fallback. Learners can choose any of four topics for their grade. After a check, the **Whiteboard** button on a Skill Compass card opens that exact topic.

1. In **Guided**, select **Play demo** or use **Next step** to move at your own pace. Pip introduces the task, demonstrates a strategy and shows a complete example.
2. In **Build together**, use the hint and number controls to make a model. Tap star trays, shapes, rows or fraction strips to change them directly. Select **Check my work** for feedback.
3. In **Your turn**, solve a new problem. Asking for a clue or checking an incorrect answer marks the final build as supported. Changing pieces before checking is part of exploration.
4. In **Explore**, try your own numbers. Return to Guided to resume the saved model. A replay keeps the previous completion until the learner finishes again.

The colored pencils draw on the graph paper with touch, pen or mouse. Use the hand to interact with the model again. Undo and clear affect drawings only. Sketches are temporary and clear when changing steps, topics or modes. Number selectors and buttons work with a keyboard. Drawing is never required to complete a build.

## Activities

| Level | Four workshop topics |
|---|---|
| Preschool | Count stars, compare sets, build polygons, join sets |
| Kindergarten | Count, compare, add, take away |
| Grade 1 | Add and subtract within ten, build tens and ones, compare numbers |
| Grade 2 | Add and subtract within twenty, build hundreds, arrange arrays |
| Grade 3 | Multiply equal groups, share equally, build place values, shade fractions |
| Grade 4 | Multiply and divide using tens and ones, match equivalent fractions, measure area |

## Family and device behavior

Grown-ups can see the current step and whether the last final build was independent or supported in the practice recap. A workshop completion does not award stars, affect placement, unlock graded lessons or replace a lesson checkpoint. The workshop records the model, step, help flag and latest outcome in the existing learner journal. Each topic has one bounded record. This uses existing offline sync and requires no database migration. Free play and sketches are never uploaded.

Read-aloud uses the device voice when sound is on. If a voice is unavailable, captions and the timed demonstration still work. Reduced-motion settings turn off decorative movement and display the final arrangement of each demonstration step immediately.

## Checks

Run `bun test tests/workshop.test.ts` for model math, reachability, journal validation and resume order. The full suite also exercises Skill Compass and other learning features. Before release, verify the production build and type checks, then walk through a guided build, a supported attempt, free exploration, profile switching, drawing, a family recap and a direct link from Skill Compass.
