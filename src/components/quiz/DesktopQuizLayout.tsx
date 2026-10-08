import { useRef } from "react";
import { flushSync } from "react-dom";
import { getPlayerRevealedHintCount, getRoundView } from "../../quiz-core";
import { useIdentifyingHintIndex } from "../../hooks/useIdentifyingHintIndex";
import Button from "../common/Button";
import HintList from "./HintList";
import QuizPlayArea from "./QuizPlayArea";
import QuizTitleRow from "./QuizTitleRow";
import RoundResultSummary from "./RoundResultSummary";
import StudentPortrait from "./StudentPortrait";
import type { QuizLayoutProps } from "./quizLayoutTypes";

function DesktopQuizLayout({
  modeLabel,
  heading,
  round,
  actions,
  answer,
  afterAnswer,
  justAnswered,
  focusHintOnStart,
  primaryButtonRef,
}: QuizLayoutProps) {
  const justRevealedHintRef = useRef<HTMLDivElement>(null);

  const identifyingIndex = useIdentifyingHintIndex(round);
  const { student, answered, correct, portraitState, visibleHintCount, nextStep } =
    getRoundView(round);

  // flushSync で DOM を確定させないと、開示前を基準にスクロールしてしまう
  const handleReveal =
    nextStep === "hint"
      ? () => {
          flushSync(() => actions.reveal());
          justRevealedHintRef.current?.scrollIntoView({ block: "nearest" });
        }
      : actions.reveal;

  const playArea = (
    <QuizPlayArea
      autoFocusHintButton={focusHintOnStart && round.status === "playing"}
      round={round}
      actions={{ reveal: handleReveal, giveUp: actions.giveUp }}
      answer={answer}
    />
  );

  return (
    <div className="flex h-full gap-4 p-4">
      <div className="flex-1 flex flex-col min-h-0 min-w-0">
        <QuizTitleRow
          modeLabel={modeLabel}
          heading={heading}
          round={round}
          status={afterAnswer.status}
          className="py-1.5"
        />

        <div className="flex-1 overflow-y-auto min-h-0">
          <HintList
            hints={round.question.hints}
            visibleCount={visibleHintCount}
            playerRevealedCount={getPlayerRevealedHintCount(round)}
            animateReveal={round.status === "playing"}
            layout="desktop"
            identifyingIndex={identifyingIndex}
            animateIdentifying={justAnswered}
            justRevealedRef={justRevealedHintRef}
          />
        </div>
      </div>

      <aside className="flex w-[380px] xl:w-[420px] shrink-0 flex-col gap-3 min-h-0">
        <StudentPortrait student={student} state={portraitState} correct={correct} />
        {/* 回答前後の面を同じグリッドセルに重ね、常に mount したまま invisible で切り替えて高さを揃える。
            grid-cols-1 と min-w-0 が無いと、w-full の子が親の幅を無視して右カラムがはみ出す */}
        <div className="grid grid-cols-1 shrink-0 rounded-2xl border border-ba-border bg-white p-4">
          <div
            className={`col-start-1 row-start-1 flex min-w-0 flex-col justify-center ${answered ? "invisible" : ""}`}
          >
            {playArea}
          </div>
          <div
            className={`col-start-1 row-start-1 flex min-w-0 flex-col justify-center ${answered ? "" : "invisible"}`}
          >
            <RoundResultSummary round={round} justAnswered={justAnswered} />
            <div className="mt-3 w-full">
              <Button
                ref={primaryButtonRef}
                variant="accent"
                className="w-full"
                onClick={afterAnswer.primaryAction.onClick}
              >
                {afterAnswer.primaryAction.label}
              </Button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default DesktopQuizLayout;
