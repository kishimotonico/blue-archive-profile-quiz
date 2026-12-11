import { useAtomValue } from "jotai";
import { getIdentifyingHintIndex, type RoundState } from "../quiz-core";
import { allStudentsAtom } from "../store/students";

/** 回答後だけ、答えが決まったヒントの index を返す。回答前に印が漏れないよう null にする */
export function useIdentifyingHintIndex(round: RoundState): number | null {
  const allStudents = useAtomValue(allStudentsAtom);
  return round.status === "answered" ? getIdentifyingHintIndex(allStudents, round.question) : null;
}
