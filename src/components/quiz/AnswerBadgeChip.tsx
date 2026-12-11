import type { AnswerBadge } from "../../quiz-core";
import { getAnswerBadgeCopy } from "./answerBadgeCopy";

interface AnswerBadgeChipProps {
  badge: AnswerBadge;
}

const KIND_CLASS: Record<AnswerBadge["kind"], string> = {
  perfect: "border border-ba-border text-ba-ink-soft",
  brilliant: "bg-ba-blue/10 text-ba-blue",
};

// 動きは値と同じフェードだけにする。結果の演出（ba-pop など）と競合させないため
function AnswerBadgeChip({ badge }: AnswerBadgeChipProps) {
  const { title, lines, Icon } = getAnswerBadgeCopy(badge);

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold transition-opacity duration-500 motion-reduce:transition-none starting:opacity-0 ${KIND_CLASS[badge.kind]}`}
    >
      <Icon aria-hidden size={12} />
      {title}
      <span className="sr-only">{lines.join(" ")}</span>
    </span>
  );
}

export default AnswerBadgeChip;
