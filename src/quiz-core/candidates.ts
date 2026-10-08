import { getHintValue } from "./hints";
import { getStudentPool } from "./students";
import type { QuizQuestion, Student } from "./types";

export type AnswerBadge = { kind: "perfect" | "lucky"; candidateCount: number };

/** i 番目の値は、先頭 i+1 枚のヒントすべてに一致する生徒の数 */
export function getCandidateCounts(students: readonly Student[], question: QuizQuestion): number[] {
  // 全生徒ではなく出題当時の対象で数える。生徒が増えても過去問の結果が変わらないようにするため
  const pool = getStudentPool([...students], question.key.baseDate);
  return question.hints.map((_, i) => {
    const used = question.hints.slice(0, i + 1);
    return pool.filter((s) => used.every((h) => getHintValue(s, h.type) === h.value)).length;
  });
}

function findIdentifyingIndex(counts: readonly number[]): number {
  return counts.indexOf(1);
}

/** 候補が初めて1人になったヒントの index */
export function getIdentifyingHintIndex(
  students: readonly Student[],
  question: QuizQuestion,
): number {
  return findIdentifyingIndex(getCandidateCounts(students, question));
}

/**
 * 開示したヒント数から Perfect / Lucky を返す。
 * 正解かどうかは見ない（呼び出し側が判断する）
 */
export function getAnswerBadge(
  students: readonly Student[],
  question: QuizQuestion,
  usedHintCount: number,
): AnswerBadge | null {
  const counts = getCandidateCounts(students, question);
  // 立ち絵の段階は「ヒント全部」として扱う
  const n = Math.min(usedHintCount, question.hints.length);
  const candidateCount = counts[n - 1];

  if (candidateCount >= 2) return { kind: "lucky", candidateCount };
  if (n === findIdentifyingIndex(counts) + 1) return { kind: "perfect", candidateCount: 1 };
  return null;
}
