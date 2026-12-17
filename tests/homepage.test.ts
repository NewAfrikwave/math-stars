import { expect, test } from "bun:test";
import { ARCADE_GAME_KEYS, createArcadeQuestions } from "../src/lib/arcade";

test("early Treasure Hunt comparisons always have one larger number, even on tied rolls", () => {
  for (const level of ["preschool", "kindergarten"] as const) {
    for (const roll of [0, 0.26, 0.55, 0.76, 0.99]) {
      const [task] = createArcadeQuestions("treasure-match", level, 5, () => roll);
      const [a, b] = task.prompt.match(/\d+/g)!.map(Number);
      expect(a).not.toBe(b);
      expect(Math.max(a, b)).toBeLessThanOrEqual(5);
      expect(task.choices[task.answerIndex]).toBe(String(Math.max(a, b)));
    }
  }
});

test("each Arcade sample offers three playable multiple-choice questions at every grade", () => {
  for (const level of ["preschool", "kindergarten", "grade1", "grade2", "grade3", "grade4"] as const) {
    for (const key of ARCADE_GAME_KEYS) {
      const rounds = createArcadeQuestions(key, level, 5, () => 0.4).slice(0, 3);
      expect(rounds).toHaveLength(3);
      for (const round of rounds) {
        expect(new Set(round.choices).size).toBe(round.choices.length);
        expect(round.choices[round.answerIndex]).toBeTruthy();
      }
    }
  }
});
