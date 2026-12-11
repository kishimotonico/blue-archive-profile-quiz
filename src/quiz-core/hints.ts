import type { Student, Hint, HintType } from "./types";
import { extractFamilyName } from "./students";
import { shuffleV1, shuffleV2 } from "./random";

const HINT_LABELS: Record<HintType, string> = {
  school: "学園",
  club: "部活",
  age: "年齢",
  birthday: "誕生日",
  height: "身長",
  hobby: "趣味",
  weaponName: "武器",
  cv: "CV",
  familyName: "姓",
};

function formatSchoolHintValue(student: Student): string {
  return student.grade ? `${student.school} / ${student.grade}` : student.school;
}

// 並び順は shuffle への入力順そのもので、出題結果を決める。変えると過去の QuizKey が再現できなくなる
const HINT_ORDER: readonly HintType[] = [
  "school",
  "club",
  "age",
  "birthday",
  "height",
  "hobby",
  "weaponName",
  "cv",
  "familyName",
];

export function getHintValue(student: Student, type: HintType): string {
  switch (type) {
    case "school":
      return formatSchoolHintValue(student);
    case "familyName":
      return extractFamilyName(student.fullName);
    default:
      return student[type];
  }
}

function buildHints(student: Student): Hint[] {
  return HINT_ORDER.map((type) => ({
    type,
    label: HINT_LABELS[type],
    value: getHintValue(student, type),
  }));
}

export function generateHintsV1(student: Student, seed: number): Hint[] {
  return shuffleV1(buildHints(student), seed);
}

export function generateHintsV2(student: Student, seed: number): Hint[] {
  return shuffleV2(buildHints(student), seed);
}
