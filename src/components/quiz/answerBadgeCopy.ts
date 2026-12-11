import { Locate, Zap, type LucideIcon } from "lucide-react";
import type { AnswerBadge } from "../../quiz-core";

interface AnswerBadgeCopy {
  title: string;
  /** 説明は行ごとに持ち、行の中では折り返さない。幅に任せて折り返すと文の途中で切れて読みにくいため */
  lines: string[];
  Icon: LucideIcon;
}

export function getAnswerBadgeCopy(badge: AnswerBadge): AnswerBadgeCopy {
  switch (badge.kind) {
    case "perfect":
      return { title: "Perfect", lines: ["1人に絞れた瞬間に正解！", "かんぺき～"], Icon: Locate };
    case "brilliant":
      return {
        title: "Brilliant",
        lines: [`候補が${badge.candidateCount}人いるうちに勝負して正解！`],
        Icon: Zap,
      };
  }
}
