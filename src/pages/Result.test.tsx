// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Provider, createStore } from "jotai";
import { Suspense } from "react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import Result from "./Result";
import type { QuestionResult } from "../quiz-core";

const { students, questions } = vi.hoisted(() => {
  const makeStudent = (id: string, age: string, school: string): unknown => ({
    id,
    fullName: `姓${id} 名`,
    name: id,
    school,
    grade: "1年生",
    club: "部活",
    age,
    birthday: "1月1日",
    height: "160cm",
    hobby: "趣味",
    weaponName: "銃",
    cv: "CV",
    portraitImage: `images/${id}.png`,
    availableFrom: "2026-04-21",
    skills: { ex: "", normal: "", passive: "", sub: "" },
  });
  // a と b は学園・部活が同じで年齢で分かれる。c は学園から違う
  const a = makeStudent("a", "15歳", "学園A");
  const b = makeStudent("b", "16歳", "学園A");
  const c = makeStudent("c", "15歳", "学園C");
  const hints = [
    { type: "school", label: "学園", value: "学園A / 1年生" },
    { type: "club", label: "部活", value: "部活" },
    { type: "age", label: "年齢", value: "15歳" },
  ];
  const key = { version: 2, baseDate: "2026-05-01", seed: 1 };
  const makeQuestion = (student: unknown) => ({ student, hints, key });
  return {
    students: [a, b, c],
    questions: [makeQuestion(a), makeQuestion(a), makeQuestion(a), makeQuestion(a)],
  };
});

// 印は quiz-core の内部で ./quiz から問題を作り直すので、index ではなくそのモジュールを差し替える
vi.mock("../quiz-core/quiz", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../quiz-core/quiz")>();
  return { ...actual, createQuestionSet: vi.fn().mockReturnValue(questions) };
});

vi.mock("../store/students", async () => {
  const { atom } = await import("jotai");
  return { allStudentsAtom: atom(async () => students) };
});

const result = (overrides: Partial<QuestionResult>): QuestionResult => ({
  studentId: "a",
  usedHintCount: 1,
  correct: true,
  userAnswer: "姓a 名",
  score: 10,
  ...overrides,
});

const results: QuestionResult[] = [
  result({ usedHintCount: 1 }), // brilliant（候補2人）
  result({ usedHintCount: 3 }), // perfect
  result({ usedHintCount: 1, correct: false, score: 0, userAnswer: "x" }), // 誤答はバッジなし
  result({ usedHintCount: 1, correct: false, score: 0, userAnswer: null }), // パスもなし
];

const defaultState = { results, masterKey: { version: 2, baseDate: "2026-05-01", seed: 1 } };

const renderResult = async (state: unknown = defaultState) => {
  const store = createStore();
  await act(async () => {
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[{ pathname: "/result", state }]}>
          <Suspense fallback={null}>
            <Result />
          </Suspense>
        </MemoryRouter>
      </Provider>,
    );
  });
};

const BRILLIANT_LABEL = "Brilliant 候補が2人いるうちに勝負して正解！";
const PERFECT_LABEL = "Perfect 1人に絞れた瞬間に正解！ かんぺき～";

describe("Result - Perfect / Brilliant の印", () => {
  it("正解した問題にだけ、タイル・表・カードの3か所へ印を出す", async () => {
    await renderResult();

    expect(screen.getAllByRole("button", { name: BRILLIANT_LABEL })).toHaveLength(3);
    expect(screen.getAllByRole("button", { name: PERFECT_LABEL })).toHaveLength(3);
  });

  it("吹き出しに呼び名と説明の文言を持つ", async () => {
    await renderResult();

    expect(screen.getAllByText("Perfect").length).toBeGreaterThan(0);
    expect(screen.getAllByText("1人に絞れた瞬間に正解！").length).toBeGreaterThan(0);
    expect(screen.getAllByText("かんぺき～").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Brilliant").length).toBeGreaterThan(0);
    expect(screen.getAllByText("候補が2人いるうちに勝負して正解！").length).toBeGreaterThan(0);
  });

  it("タップで開いた印は1つだけで、もう一度押すか別の印を押すと切り替わる", async () => {
    await renderResult();
    const [first, second] = [
      screen.getAllByRole("button", { name: BRILLIANT_LABEL })[0],
      screen.getAllByRole("button", { name: PERFECT_LABEL })[0],
    ];
    const bubbleOf = (button: HTMLElement) =>
      within(button.parentElement!).getByText(/正解！/).parentElement!;

    expect(bubbleOf(first).className).toContain("invisible");
    fireEvent.click(first);
    expect(bubbleOf(first).className).not.toContain("invisible");

    fireEvent.click(second);
    expect(bubbleOf(first).className).toContain("invisible");
    expect(bubbleOf(second).className).not.toContain("invisible");

    fireEvent.click(second);
    expect(bubbleOf(second).className).toContain("invisible");
  });
});

describe("Result - 受け取った state", () => {
  it("masterKey のない古い形の state は、結果がないものとして扱う", async () => {
    await renderResult({ results });

    expect(screen.getByText("結果データがありません")).toBeTruthy();
  });
});
