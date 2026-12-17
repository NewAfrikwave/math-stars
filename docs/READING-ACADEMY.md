# Reading Academy

Phase 12 builds on [The Lantern Voyage](https://github.com/NewAfrikwave/math-stars/pull/58). [ABCmouse’s read-along library](https://support.abcmouse.com/hc/en-us/articles/360048193873-Read-to-Me-Books-in-ABCmouse-Classic) informed the choice of independent reading and narration. Math Stars uses original stories and six new sets of illustrations created with image generation.

## Find a book

Choose a learner and open **Reading Academy** under **Choose an adventure**. You can also enter from the reading path or **My little bookshelf**.

- **Storybooks** offers six four-page illustrated books. The featured book resumes the most recent unfinished story, including games. Otherwise the reading check or family setting guides the suggestion. The default follows grade.
- **Phonics books** offers the 30 existing titles and the next suggestion on the phonics path. These keep their original readers, progress and activities.
- **Favorites** shows books marked with a heart for the current learner. Search looks across all 36 titles, including topic labels and focus words.
- **Reading check** reuses the six-question placement activity. Changing the starting point changes suggestions and leaves all books accessible.

| Book | Sound focus | Vocabulary |
| --- | --- | --- |
| A Cap in the Wind | Short a | gust, nap |
| Kip Can Dig | Short i | pit, sprout |
| A Shell to Share | sh | snug, empty |
| The Rain Train | Long a spelled ai | peers, waddles |
| A Pocket of Night | Long i spelled igh | faint, vanished |
| How Beavers Build | str blend | barrier, habitat |

## Read together

**Read to me** starts on the current page and turns pages until the end of the book. The current line is highlighted. Individual word highlighting depends on timing events from the browser voice. Tap a word to stop the continuous reading and hear that word. Underlined words include definitions and examples. **Slow voice** and **Large text** are optional. New illustrated stories use browser speech synthesis. Text and definitions remain usable when the voice is unavailable or muted.

Each illustrated book has four games covering a sound pattern, vocabulary, comprehension and textual evidence. The reader can look back at the text without losing a game. Clues and incorrect attempts flag that game as supported. Rereading preserves first completion results. Listening to the text does not reduce credit.

**Word Quest** gives three words at a time. It prioritizes unfinished or supported vocabulary, uses the current reading starting point and story history, and revisits practiced words in sentence context. It tracks word outcomes separately from story games.

## Families and saved progress

Open **Explorer kit → Grown-ups** and expand **See reading skills**. The recap shows books finished, reading skills practiced independently or with help, Word Quest activity, and suggestions for practicing together. The six new titles have their own records. They do not replace reading path requirements, change math grades or grant math stars.

The learner journal stores a bounded bookmark for each illustrated book, favorite flags and word results. Existing synchronization queues offline changes and resolves conflicting edits by the latest update. New grade packs include the six illustration files. Narration voices depend on the device.

## Verification

Run `bun test tests/reading-academy.test.ts` for content, vocabulary coverage, progress validation and recommendations. Also run the full test suite, type checks, lint and a production build. Browser walkthroughs should cover all story pages and games, the original bookshelf, narration, missing voices, profile switching, reconnection, replay and the family recap.
