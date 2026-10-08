import { LocateFixed } from "lucide-react";
import type { Ref } from "react";
import type { Hint } from "../../quiz-core";

interface HintCardProps {
  hint: Hint;
  revealed: boolean;
  justRevealed?: boolean;
  /** 回答後に開いたヒント。値は出すが、面は自分で開いたカード（白）と区別して未開示のまま */
  revealedAfterAnswer?: boolean;
  /** 回答後に、このヒントで答えが決まったことを透かしで示す */
  identifying?: boolean;
  /** 透かしをピント合わせの動きで出すか。その画面で回答した直後だけ true にし、再表示では動かさない */
  animateIdentifying?: boolean;
  className?: string;
  /** 呼び出し側が scrollIntoView するために渡す */
  ref?: Ref<HTMLDivElement>;
}

function HintCard({
  hint,
  revealed,
  justRevealed = false,
  revealedAfterAnswer = false,
  identifying = false,
  animateIdentifying = false,
  className = "",
  ref,
}: HintCardProps) {
  const whiteFace = revealed && !revealedAfterAnswer;

  return (
    <div
      ref={ref}
      className={`relative flex min-h-[84px] flex-col justify-center gap-1.5 overflow-hidden rounded-2xl border px-3.5 py-2.5 text-left ${
        whiteFace ? "border-ba-blue/40 bg-white" : "border-transparent bg-ba-sky-1/60"
      } transition-[background-color,border-color] duration-500 motion-reduce:transition-none starting:border-transparent starting:bg-ba-sky-1/60 ${justRevealed ? "ba-shine" : ""} ${className}`}
    >
      {/* ラベルの不透明度を下げると AA を割るため、未開示との差は背景色だけで付ける */}
      <span className="text-xs font-bold text-ba-ink-soft">{hint.label}</span>
      {/* 未開示でも値の行ぶんの高さを確保し、開示でラベル位置がずれないようにする */}
      <span
        className={`text-sm leading-snug transition-opacity duration-500 motion-reduce:transition-none starting:opacity-0 lg:text-base ${
          revealed ? "opacity-100" : "opacity-0"
        } ${revealedAfterAnswer ? "font-medium text-ba-ink-soft" : "font-bold text-ba-navy"}`}
        aria-hidden={!revealed}
      >
        {revealed ? hint.value : "\u3000"}
        {revealedAfterAnswer && <span className="sr-only">（回答後に開示）</span>}
      </span>
      {/* 値に重なっても読めるよう薄くしている。動かさないときは値と同じフェードで出す */}
      {identifying && (
        <>
          <LocateFixed
            aria-hidden
            strokeWidth={1.75}
            className={`pointer-events-none absolute -right-1.5 -bottom-2.5 size-16 text-ba-blue opacity-[0.16] ${
              animateIdentifying
                ? "ba-lock-focus"
                : "transition-opacity duration-500 motion-reduce:transition-none starting:opacity-0"
            }`}
          />
          <span className="sr-only">このヒントで答えが決まる</span>
        </>
      )}
    </div>
  );
}

export default HintCard;
