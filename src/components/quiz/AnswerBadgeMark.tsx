import { Lightbulb, Locate } from "lucide-react";
import type { AnswerBadge } from "../../quiz-core";

// 説明は行ごとに持ち、行の中では折り返さない。幅に任せて折り返すと文の途中で切れて読みにくいため
const BADGE_COPY: Record<
  AnswerBadge["kind"],
  (badge: AnswerBadge) => { title: string; lines: string[] }
> = {
  perfect: () => ({ title: "Perfect", lines: ["最少のヒント数で正解！", "かんぺき～"] }),
  lucky: ({ candidateCount }) => ({
    title: "Lucky",
    lines: [`候補がまだ${candidateCount}人いるうちに正解！`],
  }),
};

// 吹き出しは基本的に左へ伸ばし、右端を印の置き場所の右端に揃える。
// タイルの左端の列だけは左へ伸ばすと画面から出るので、右へ伸ばす。列数は画面幅で変わるため sm 以上を別に持つ
const BUBBLE_SIDE = {
  inline: { bubble: "right-0", tail: "right-1.5" },
  tile: { bubble: "-right-1.5", tail: "right-3" },
  tileLeftmost: { bubble: "left-0", tail: "left-1.5" },
  smTile: { bubble: "sm:-right-1.5 sm:left-auto", tail: "sm:right-3 sm:left-auto" },
  smTileLeftmost: { bubble: "sm:left-0 sm:right-auto", tail: "sm:left-1.5 sm:right-auto" },
} as const;

function bubbleSide(placement: AnswerBadgeMarkProps["placement"]) {
  if (placement.type === "inline") return [BUBBLE_SIDE.inline];
  return [
    placement.leftmost.base ? BUBBLE_SIDE.tileLeftmost : BUBBLE_SIDE.tile,
    placement.leftmost.sm ? BUBBLE_SIDE.smTileLeftmost : BUBBLE_SIDE.smTile,
  ];
}

interface AnswerBadgeMarkProps {
  badge: AnswerBadge;
  /** tile はタイルの右上に重ねる。leftmost はグリッドの左端の列か（sm 未満と以上で列数が違う） */
  placement: { type: "inline" } | { type: "tile"; leftmost: { base: boolean; sm: boolean } };
  /** タップで開いている状態。ホバーとキーボードフォーカスは CSS で出す */
  open: boolean;
  onToggle: () => void;
}

function AnswerBadgeMark({ badge, placement, open, onToggle }: AnswerBadgeMarkProps) {
  const { title, lines } = BADGE_COPY[badge.kind](badge);
  const sides = bubbleSide(placement);
  const bubbleClass = sides.map((side) => side.bubble).join(" ");
  const tailClass = sides.map((side) => side.tail).join(" ");
  const markClass = placement.type === "tile" ? "absolute top-1.5 right-1.5" : "relative";
  const Icon = badge.kind === "perfect" ? Locate : Lightbulb;

  return (
    <span className={`group inline-flex size-5 items-center justify-center ${markClass}`}>
      <button
        type="button"
        aria-label={`${title} ${lines.join(" ")}`}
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
        className={`pointer-events-none absolute bottom-full z-10 mb-2 w-max rounded-lg bg-ba-navy px-2.5 py-1.5 text-left whitespace-nowrap text-white ${bubbleClass} ${
          open ? "visible" : "invisible group-hover:visible group-has-[:focus-visible]:visible"
        }`}
      >
        <span className="block text-[13px] font-bold leading-snug">{title}</span>
        {lines.map((line) => (
          <span key={line} className="block text-[11.5px] font-normal leading-snug text-white/80">
            {line}
          </span>
        ))}
        <span className={`absolute -bottom-1 size-2 rotate-45 bg-ba-navy ${tailClass}`} />
      </span>
    </span>
  );
}

export default AnswerBadgeMark;
