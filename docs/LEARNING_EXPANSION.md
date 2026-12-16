# Learning expansion

This follow-up to the [discovery path review](DISCOVERY_PATH_REVIEW.md) builds on the production release from pull request 49. The new features are available in the local preview.

## Try it with a new learner

1. Choose **Kindergarten** in the grade sampler or create a kindergarten learner. Open **Count with Pip**, finish **Apple picking**, and check that **One more step** unlocks. Each of five topics has its own starting lesson and a follow-up. The ten lessons cover counting, comparison, joining and taking away, making ten and building teen numbers, shapes and heights.
2. Open **Reading & phonics** and select **Try the reading check**. The six questions cover short vowels, letter teams and story clues. Accept the suggested starting point to guide book suggestions and reading games. An unfinished book takes priority. In **Grown-ups**, the family can change the starting point or restore **Follow math grade**. The journal saves the choice for each learner and discards the individual answers.
3. After a completed math lesson, open **Memory garden** from home to see the next check. The first question becomes available after three days. A session includes up to three due lessons, with one question from each. Stars stay unchanged. The family recap shows the latest result and the next due date for each checked skill.

## Interpreting results

An independent answer advances the review interval from three days to seven, fourteen and thirty. A hint or a miss brings the question back the next day. Independent success after that moves the interval back to three days. Later regular lesson practice starts a fresh schedule. Each lesson keeps one compact record with the most recent outcome, gap, next interval and check count for this sequence. The existing journal handles storage without a database migration.

The reading check is an informal starting suggestion. Each math check is a sample of performance. Curriculum difficulty, reading placement accuracy and longer-term learning outcomes still need evaluation with children and educators.

## Verification

The production-mode Webpack build, TypeScript, lint on changed TypeScript files and 151 tests passed. Automated checks exercised 1,000 kindergarten questions, reading recommendations, grade separation, and review scheduling through thirty days. A generator smoke test verified one review question per lesson across all 117 lessons.

Chromium checks used a separate local SQLite database and a test learner. They covered a five-question kindergarten lesson, the next unlock, a simulated three-day gap, an independent review, unchanged stars, a phone-width reading check, a reading game, and a PIN-protected parent change. The saved reading choice and review outcome were checked through the local API. Physical tablets and cross-device offline sync remain unverified.
