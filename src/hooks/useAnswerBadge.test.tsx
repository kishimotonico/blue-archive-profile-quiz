// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { useAnswerBadge } from "./useAnswerBadge";
import type { QuestionResult, QuizQuestion, RoundState, Student } from "../quiz-core";

const { student } = vi.hoisted(() => ({
  student: {
    id: "s1",
    fullName: "テスト 太郎",
    name: "タロウ",
    school: "テスト学園",
    grade: "1年生",
    club: "テスト部",
    age: "15歳",
    birthday: "1月1日",
    height: "160cm",
    hobby: "テスト",
    weaponName: "テスト銃",
    cv: "テストCV",
    portraitImage: "images/s1.png",
    availableFrom: "2026-04-21",
    skills: { ex: "", normal: "", passive: "", sub: "" },
  } satisfies Student,
}));

// 同期で解決する atom にして Suspense を不要にする
vi.mock("../store/students", async () => {
  const { atom } = await import("jotai");
  return { allStudentsAtom: atom([student]) };
});

const question: QuizQuestion = {
  student,
  hints: [{ type: "school", label: "学園", value: "テスト学園 / 1年生" }],
  key: { version: 2, baseDate: "2026-04-21", seed: 1 },
};

describe("useAnswerBadge", () => {
  const answered = (result: Partial<QuestionResult>): RoundState => ({
    status: "answered",
    question,
    result: {
      studentId: "s1",
      usedHintCount: 1,
      correct: true,
      userAnswer: "タロウ",
      score: 10,
      ...result,
    },
  });

  it("回答前は null（印で答えが決まったことが漏れないように）", () => {
    const round: RoundState = { status: "playing", question, revealedHintCount: 1 };
    const { result } = renderHook(() => useAnswerBadge(round));
    expect(result.current).toBeNull();
  });

  it("答えが決まった瞬間に正解すると印を返す", () => {
    const { result } = renderHook(() => useAnswerBadge(answered({})));
    expect(result.current).toEqual({ kind: "perfect" });
  });

  it("不正解なら null", () => {
    const { result } = renderHook(() =>
      useAnswerBadge(answered({ correct: false, userAnswer: "ハナコ", score: 0 })),
    );
    expect(result.current).toBeNull();
  });
});
