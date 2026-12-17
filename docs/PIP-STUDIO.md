# Learn with Pip

Phase 8 builds on [Star Valley release 54](https://github.com/NewAfrikwave/math-stars/pull/54). This local branch adds a guided math library. The [ABCmouse introduction](https://support.abcmouse.com/hc/en-gb/articles/4919113704855-Getting-Started-with-ABCmouse-Watch-the-Intro-Video) informed the combination of guided steps and independent exploration.

## Walkthrough

On learner home, choose **Learn with Pip** below the four adventure cards. The same button appears inside the classroom and on individual lesson pages. Each grade offers two animated lessons above a full list of its topics.

Choose **Play lesson** to advance through the explanation. **Pause** stops narration and holds the current step. Resume starts that step again. The round arrow repeats only the current step. Use **Normal** to switch to slower speech. Device narration depends on a browser voice. The screen keeps captions available, including when sound is muted. The new player uses the browser speech API and sends no audio requests to the Math Stars speech endpoint.

- Preschool covers counting and adding within five.
- Kindergarten covers counting and completing ten.
- Grade 1 covers addition and subtraction within ten.
- Grade 2 covers making ten and arrays.
- Grade 3 covers equal groups and equivalent fractions.
- Grade 4 covers multiplication by parts and equivalent fractions.

The 12 animated lessons have two interactive checks each. Try an incorrect choice or select **Show me a step** for another explanation. The other 105 lessons use the existing teaching material in short narrated steps and pause for a prediction before revealing the answer.

## Progress

The last step and guided results use the learner’s explorer journal. **Grown-ups → Practice recap → See guided lessons** shows the latest review per topic. For animated lessons the report indicates whether the final answer involved a hint or retry. Guided review does not award grade credit or change practice scores. Existing lesson prerequisites and saved practice take precedence.

## Verification

The local production build passed, along with type checking, linting of changed files and 175 automated tests. Chromium checks covered all six grades, two learner profiles, returning to a saved step, a locked lesson, a scored-practice handoff and parent reporting. Browser speech events confirmed progression. Simulated voice callbacks checked pause, speed, replay and unavailable voices. Listening quality and mobile device voices still need evaluation on the devices families use.
