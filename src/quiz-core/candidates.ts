import { getHintValue } from "./hints";
import type { QuizKey } from "./key";
import { createQuestionSet } from "./quiz";
import { getQuestionOutcome } from "./result";
import { getStudentPool } from "./students";
import type { QuestionResult, QuizQuestion, Student } from "./types";

/**
 * 正解の仕方に付ける印。
 * perfect は候補が初めて1人になった瞬間に答えた。brilliant は候補が残っているうちに勝負して当てた
 */
export type AnswerBadge = { kind: "perfect" } | { kind: "brilliant"; candidateCount: number };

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

/** 正解した問題にだけ、開示したヒント数から Perfect / Brilliant を返す */
export function getAnswerBadge(
  students: readonly Student[],
  question: QuizQuestion,
  result: QuestionResult,
): AnswerBadge | null {
  if (getQuestionOutcome(result) !== "correct") return null;

  // 立ち絵は最後のヒントとして扱い、見れば必ず1人に決まる
  const counts = [...getCandidateCounts(students, question), 1];
  const candidateCount = counts[result.usedHintCount - 1];

  if (candidateCount >= 2) return { kind: "brilliant", candidateCount };
  if (result.usedHintCount === findIdentifyingIndex(counts) + 1) return { kind: "perfect" };
  return null;
}

/**
 * 問題セットの結果それぞれの印。
 * 保存形式を変えないよう、印は記録せず masterKey から問題を作り直して求める
 */
export function getQuestionSetAnswerBadges(
  students: readonly Student[],
  masterKey: QuizKey,
  results: readonly QuestionResult[],
): (AnswerBadge | null)[] {
  const questions = createQuestionSet([...students], masterKey, results.length);
  return results.map((result, i) => getAnswerBadge(students, questions[i], result));
}
