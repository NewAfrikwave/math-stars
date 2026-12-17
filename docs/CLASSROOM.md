# My classroom

The [fourth release](https://github.com/NewAfrikwave/math-stars/pull/52) brought Firefly Grove and Sky Harbor to production. This classroom follow-up is a separate local build.

## Family walkthrough

Choose **My classroom** on learner home. The bookshelf opens Reading, the chalkboard opens Math and the experiment table opens Science. The learner can also open the math worlds, animated books or pet shop.

**My week** offers two math lessons, two books and one discovery activity in any order. Math follows the selected grade, saved practice and unlocked lessons. Reading respects the chosen starting point and unfinished books. Discovery uses the preceding week’s practice to suggest a game. A different completed discovery stop also counts. The plan updates with practice and starts a new week each Monday on the device calendar. The family practice recap shows the same goals. A completed lesson practiced again or a reread book counts once in a week.

**Pond stories** adds original animated scenes to three books already on the shelf. Try *A Fin*, *A Duck at the Dock* or *The Paper Boat*. Build the word, follow the sentences, then answer the story question and find the sentence that supports the answer. Reduced motion starts the story paused and removes animated movement.

**Pet & shop** offers three pets, four coat colors, six preset names and four accessories. The pet appears in the classroom. The first completion of each distinct math lesson or full book earns two acorns, including past work. Replays never add acorns. Learners can preview an accessory, check the subtraction, then confirm. Acorns have no cash value. Purchases require a connection and a synced profile. They leave lesson stars, Arcade coins and family rewards unchanged.

## Design and verification

The design takes cues from ABCmouse’s [classroom](https://support.abcmouse.com/hc/en-us/articles/34386779355671-Navigating-My-Classroom-in-ABCmouse) and [virtual rewards](https://support.abcmouse.com/hc/en-ca/articles/360048194433-What-are-Tickets-and-how-are-they-used). The classroom illustration, pet designs, pond scenes and five-activity plan were created for Math Stars.

The server calculates the acorn balance and writes a unique purchase receipt in a serializable transaction. The regular journal endpoint rejects client-written receipts. Family data exports include the learner journal. The existing database schema supports the update.

The production-mode Webpack build, TypeScript, changed-file lint and 164 tests passed. Local Chromium checks on phone and desktop layouts covered grade-appropriate math, science navigation, three stories, a saved pet, an accessory purchase, reloads, duplicate purchases, insufficient acorns and a matching family recap. Two simultaneous purchase requests exceeding the available balance yielded one purchase and one rejection. Testing used an isolated database. Physical tablets, cross-device offline synchronization, speech playback and educational outcomes remain unverified.
