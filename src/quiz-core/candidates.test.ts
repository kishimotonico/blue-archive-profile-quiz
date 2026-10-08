import { describe, it, expect } from "vitest";
import { getAnswerBadge, getCandidateCounts, getIdentifyingHintIndex } from "./candidates";
import type { Hint, QuizQuestion, Student } from "./types";

const makeStudent = (id: string, overrides: Partial<Student> = {}): Student => ({
  id,
  fullName: `姓${id} 名`,
  name: id,
  school: "学園A",
  grade: "1年生",
  club: "部活A",
  age: "15歳",
  birthday: "1月1日",
  height: "160cm",
  hobby: "趣味",
  weaponName: "銃",
  cv: "CV",
  portraitImage: `images/${id}.png`,
  availableFrom: "2026-04-21",
  skills: { ex: "", normal: "", passive: "", sub: "" },
  ...overrides,
});

// a と b は学園・部活が同じで、年齢で初めて分かれる。c は学園から違う
const a = makeStudent("a");
const b = makeStudent("b", { age: "16歳" });
const c = makeStudent("c", { school: "学園C" });
const students = [a, b, c];

const hints: Hint[] = [
  { type: "school", label: "学園", value: "学園A / 1年生" },
  { type: "club", label: "部活", value: "部活A" },
  { type: "age", label: "年齢", value: "15歳" },
];

const makeQuestion = (baseDate = "2026-05-01", questionHints = hints): QuizQuestion => ({
  student: a,
  hints: questionHints,
  key: { version: 2, baseDate, seed: 1 },
});

describe("getCandidateCounts", () => {
  it("先頭から順にヒントを重ねたときの候補数を返す", () => {
    expect(getCandidateCounts(students, makeQuestion())).toEqual([2, 2, 1]);
  });

  it("baseDate より後に出題対象になった生徒は数えない", () => {
    const lateTwin = makeStudent("twin", { availableFrom: "2026-06-01" });
    const all = [...students, lateTwin];
    expect(getCandidateCounts(all, makeQuestion("2026-05-01"))).toEqual([2, 2, 1]);
    expect(getCandidateCounts(all, makeQuestion("2026-07-01"))).toEqual([3, 3, 2]);
  });
});

describe("getIdentifyingHintIndex", () => {
  it("候補が初めて1人になったヒントの index を返す", () => {
    expect(getIdentifyingHintIndex(students, makeQuestion())).toBe(2);
  });

  it("1枚目で1人になるなら 0", () => {
    expect(getIdentifyingHintIndex([a, c], makeQuestion())).toBe(0);
  });
});

describe("getAnswerBadge", () => {
  it("候補が2人以上残っている段階では lucky と候補数を返す", () => {
    expect(getAnswerBadge(students, makeQuestion(), 1)).toEqual({
      kind: "lucky",
      candidateCount: 2,
    });
    expect(getAnswerBadge(students, makeQuestion(), 2)).toEqual({
      kind: "lucky",
      candidateCount: 2,
    });
  });

  it("初めて1人になった枚数なら perfect", () => {
    expect(getAnswerBadge(students, makeQuestion(), 3)).toEqual({
      kind: "perfect",
      candidateCount: 1,
    });
  });

  it("1枚目で1人になる場合も perfect", () => {
    expect(getAnswerBadge([a, c], makeQuestion(), 1)).toEqual({
      kind: "perfect",
      candidateCount: 1,
    });
  });

  it("1人になった後のヒントでは null", () => {
    expect(getAnswerBadge([a, c], makeQuestion(), 2)).toBeNull();
    expect(getAnswerBadge([a, c], makeQuestion(), 3)).toBeNull();
  });

  it("ヒントで1人に決まった後、立ち絵まで開いて正解したら null", () => {
    expect(getAnswerBadge(students, makeQuestion(), 4)).toBeNull();
  });

  it("ヒントでは1人に決まらないとき、立ち絵で正解すれば perfect", () => {
    const twin = makeStudent("twin");
    expect(getAnswerBadge([a, twin], makeQuestion(), 3)).toEqual({
      kind: "lucky",
      candidateCount: 2,
    });
    expect(getAnswerBadge([a, twin], makeQuestion(), 4)).toEqual({
      kind: "perfect",
      candidateCount: 1,
    });
  });
});
