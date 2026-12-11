import { useAtomValue } from "jotai";
import { getAnswerBadge, type AnswerBadge, type RoundState } from "../quiz-core";
import { allStudentsAtom } from "../store/students";

/** 回答後だけ、正解の仕方に付ける印を返す */
export function useAnswerBadge(round: RoundState): AnswerBadge | null {
  const allStudents = useAtomValue(allStudentsAtom);
  return round.status === "answered"
    ? getAnswerBadge(allStudents, round.question, round.result)
    : null;
}
