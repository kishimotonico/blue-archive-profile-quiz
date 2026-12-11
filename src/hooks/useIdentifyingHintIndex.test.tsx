// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { useIdentifyingHintIndex } from "./useIdentifyingHintIndex";
import type { QuizQuestion, RoundState, Student } from "../quiz-core";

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

describe("useIdentifyingHintIndex", () => {
  it("回答前は答えが決まっていても null（印で答えが決まったことが漏れないように）", () => {
    const round: RoundState = { status: "playing", question, revealedHintCount: 1 };
    const { result } = renderHook(() => useIdentifyingHintIndex(round));
    expect(result.current).toBeNull();
  });

  it("回答後は答えが決まったヒントの index を返す", () => {
    const round: RoundState = {
      status: "answered",
      question,
      result: { studentId: "s1", usedHintCount: 1, correct: true, userAnswer: "タロウ", score: 10 },
    };
    const { result } = renderHook(() => useIdentifyingHintIndex(round));
    expect(result.current).toBe(0);
  });
});
