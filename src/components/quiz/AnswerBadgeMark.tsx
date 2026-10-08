import { Lightbulb, Locate } from "lucide-react";
import type { AnswerBadge } from "../../quiz-core";

const BADGE_COPY: Record<
  AnswerBadge["kind"],
  (badge: AnswerBadge) => { title: string; description: string }
> = {
  perfect: () => ({ title: "Perfect", description: "最少のヒント数で正解！ かんぺき～" }),
  lucky: ({ candidateCount }) => ({
    title: "Lucky",
    description: `候補がまだ${candidateCount}人いるうちに正解！`,
  }),
};

// 吹き出しの位置は、印を置く場所ごとに右端の揃え方が違う。
// tile は印をタイルの右上に重ね、吹き出しの右端をタイルの右端に合わせて画面外へ出さない
const PLACEMENT = {
  tile: { mark: "absolute top-1.5 right-1.5", bubble: "-right-1.5 max-w-[8.5rem]", tail: "right-3" },
  inline: { mark: "relative", bubble: "right-0 max-w-56", tail: "right-1.5" },
} as const;

interface AnswerBadgeMarkProps {
  badge: AnswerBadge;
  placement: keyof typeof PLACEMENT;
  /** タップで開いている状態。ホバーとキーボードフォーカスは CSS で出す */
  open: boolean;
  onToggle: () => void;
}

function AnswerBadgeMark({
  badge,
  placement,
  open,
  onToggle,
}: AnswerBadgeMarkProps) {
  const { title, description } = BADGE_COPY[badge.kind](badge);
  const position = PLACEMENT[placement];
  const Icon = badge.kind === "perfect" ? Locate : Lightbulb;

  return (
    <span className={`group inline-flex size-5 items-center justify-center ${position.mark}`}>
      <button
        type="button"
        aria-label={`${title} ${description}`}
        onClick={onToggle}
        className={`flex size-5 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ba-blue ${
          badge.kind === "perfect" ? "text-ba-ink-soft/60" : "text-ba-blue"
        }`}
      >
        <Icon aria-hidden size={14} strokeWidth={badge.kind === "perfect" ? 1.5 : 2.25} />
      </button>
      {/* aria-label に同じ文言があるので読み上げからは外す */}
      <span
        aria-hidden
        className={`pointer-events-none absolute bottom-full z-10 mb-2 w-max rounded-lg [word-break:auto-phrase] bg-ba-navy px-2.5 py-1.5 text-left text-white ${position.bubble} ${
          open ? "visible" : "invisible group-hover:visible group-has-[:focus-visible]:visible"
        }`}
      >
        <span className="block text-[13px] font-bold leading-snug">{title}</span>
        <span className="block text-[11.5px] font-normal leading-snug text-white/80">
          {description}
        </span>
        <span className={`absolute -bottom-1 size-2 rotate-45 bg-ba-navy ${position.tail}`} />
      </span>
    </span>
  );
}

export default AnswerBadgeMark;
