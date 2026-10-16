import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAtomValue } from "jotai";
import Button from "../components/common/Button";
import AnswerBadgeMark from "../components/quiz/AnswerBadgeMark";
import {
  getQuestionOutcome,
  getQuestionSetAnswerBadges,
  getScoreRank,
  summarizeResults,
} from "../quiz-core";
import type { QuestionResult, QuestionOutcome, QuizKey } from "../quiz-core";
import { allStudentsAtom } from "../store/students";

interface ResultState {
  results: QuestionResult[];
  masterKey: QuizKey;
}

function outcomeLabel(outcome: QuestionOutcome): string {
  if (outcome === "correct") return "正解";
  if (outcome === "wrong") return "誤答";
  return "パス";
}

function outcomeClass(outcome: QuestionOutcome): string {
  if (outcome === "correct") return "bg-ba-correct-soft text-ba-correct";
  if (outcome === "wrong") return "bg-ba-wrong-soft text-ba-wrong";
  return "bg-ba-bg text-ba-ink-soft";
}

function hintCountLabel(count: number): string {
  return `${count}/10`;
}

// 左端の列の判定に使うので、タイルのグリッドの className（grid-cols-3 sm:grid-cols-5）と一致させる。
// Tailwind はクラス名を静的に解析するため、className 側は定数から組み立てずリテラルで書く
const TILE_COLUMNS = { base: 3, sm: 5 } as const;

function ResultContent({ results, masterKey }: ResultState) {
  const allStudents = useAtomValue(allStudentsAtom);
  const navigate = useNavigate();
  // 吹き出しをタップで開く印は常に1つ。キーは置き場所ごとに分け、同じ問題の別の表示と連動させない
  const [openBadgeId, setOpenBadgeId] = useState<string | null>(null);
  const toggleBadge = (id: string) => setOpenBadgeId((current) => (current === id ? null : id));

  const studentMap = new Map(allStudents.map((s) => [s.id, s]));

  // 吹き出しの開閉のたびに全問の候補を数え直さないようにする
  const badges = useMemo(
    () => getQuestionSetAnswerBadges(allStudents, masterKey, results),
    [allStudents, masterKey, results],
  );

  const totalQuestions = results.length;
  const { totalScore, correctCount, maxScore: maxPossibleScore } = summarizeResults(results);

  return (
    <div className="min-h-[calc(100dvh-var(--header-height))]">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="font-display text-2xl font-black text-ba-navy mb-6">クイズ結果</h1>

          <div className="bg-white border border-ba-border rounded-2xl p-8 mb-6">
            <div className="text-center">
              <div className="font-display text-6xl font-black text-ba-blue mb-4">{totalScore}</div>
              <div className="text-xl text-ba-ink-soft mb-2">/ {maxPossibleScore} 点</div>
              <div className="text-sm text-ba-ink-soft">
                {correctCount} / {totalQuestions} 問正解
              </div>
            </div>
          </div>

          <div className="bg-white border border-ba-border rounded-2xl p-6 mb-6">
            <h2 className="font-display text-lg font-black text-ba-navy mb-4">問題ごとのスコア</h2>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {results.map((r, index) => {
                const outcome = getQuestionOutcome(r);
                const badge = badges[index];
                return (
                  <div
                    key={index}
                    className={`relative p-3 rounded-lg text-center ${outcomeClass(outcome)}`}
                  >
                    {badge && (
                      <AnswerBadgeMark
                        badge={badge}
                        placement={{
                          type: "tile",
                          leftmost: {
                            base: index % TILE_COLUMNS.base === 0,
                            sm: index % TILE_COLUMNS.sm === 0,
                          },
                        }}
                        open={openBadgeId === `tile-${index}`}
                        onToggle={() => toggleBadge(`tile-${index}`)}
                      />
                    )}
                    <div className="text-xs">Q{index + 1}</div>
                    <div className="font-bold text-lg tabular-nums">
                      {r.score}
                      <span className="text-xs font-normal">点</span>
                    </div>
                    <div className="text-xs opacity-80">{getScoreRank(r.score)}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-ba-border rounded-2xl p-6 mb-6">
            <h2 className="font-display text-lg font-black text-ba-navy mb-4">詳細</h2>

            {/* 吹き出しは印の上に開く。overflow で切られないよう上に余白を取り、h2 の mb と相殺する */}
            <div className="hidden md:block overflow-x-auto pt-4 -mt-4">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-ba-border text-ba-ink-soft">
                    <th className="pb-2 pr-4 font-medium">#</th>
                    <th className="pb-2 pr-4 font-medium">生徒</th>
                    <th className="pb-2 pr-4 font-medium">結果</th>
                    <th className="pb-2 pr-4 font-medium">開示ヒント</th>
                    <th className="pb-2 pr-4 font-medium">あなたの回答</th>
                    <th className="pb-2 font-medium">得点</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, index) => {
                    const outcome = getQuestionOutcome(r);
                    const student = studentMap.get(r.studentId);
                    const badge = badges[index];
                    return (
                      <tr key={index} className="border-b border-ba-border/60 last:border-0">
                        <td className="py-3 pr-4 text-ba-ink-soft">{index + 1}</td>
                        <td className="py-3 pr-4">
                          <div className="font-medium text-ba-navy">
                            {student?.fullName ?? r.studentId}
                          </div>
                          <div className="text-xs text-ba-ink-soft">{student?.school}</div>
                        </td>
                        <td className="py-3 pr-4">
                          {/* 印は「どう正解したか」なので結果ラベルに付ける。点数の隣だと桁数で行ごとに位置がずれる。
                              印（size-5）とラベルは同じ高さなので、印の有無で行の高さは変わらない */}
                          <div className="flex items-center gap-1">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${outcomeClass(outcome)}`}
                            >
                              {outcomeLabel(outcome)}
                            </span>
                            {badge && (
                              <AnswerBadgeMark
                                badge={badge}
                                placement={{ type: "inline" }}
                                open={openBadgeId === `row-${index}`}
                                onToggle={() => toggleBadge(`row-${index}`)}
                              />
                            )}
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-ba-ink-soft">
                          {hintCountLabel(r.usedHintCount)}
                        </td>
                        <td className="py-3 pr-4 text-ba-ink-soft">{r.userAnswer ?? "—"}</td>
                        <td className="py-3 text-ba-navy">
                          <span className="font-bold tabular-nums">{r.score}点</span>
                          <span className="ml-1 text-xs text-ba-ink-soft">
                            {getScoreRank(r.score)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-3">
              {results.map((r, index) => {
                const outcome = getQuestionOutcome(r);
                const student = studentMap.get(r.studentId);
                const badge = badges[index];
                return (
                  <div key={index} className="border border-ba-border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-ba-ink-soft">Q{index + 1}</span>
                      <div className="flex items-center gap-1">
                        {/* ラベルを右端に固定したまま、その左に印を置く */}
                        {badge && (
                          <AnswerBadgeMark
                            badge={badge}
                            placement={{ type: "inline" }}
                            open={openBadgeId === `card-${index}`}
                            onToggle={() => toggleBadge(`card-${index}`)}
                          />
                        )}
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${outcomeClass(outcome)}`}
                        >
                          {outcomeLabel(outcome)}
                        </span>
                      </div>
                    </div>
                    <div className="font-medium text-sm mb-2 text-ba-navy">
                      {student?.fullName ?? r.studentId}
                    </div>
                    <div className="text-xs text-ba-ink-soft mb-2">{student?.school}</div>
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                      <dt className="text-ba-ink-soft">開示ヒント</dt>
                      <dd className="text-ba-navy">{hintCountLabel(r.usedHintCount)}</dd>
                      <dt className="text-ba-ink-soft">あなたの回答</dt>
                      <dd className="text-ba-navy">{r.userAnswer ?? "—"}</dd>
                      <dt className="text-ba-ink-soft">得点</dt>
                      <dd className="text-ba-navy">
                        <span className="font-bold tabular-nums">{r.score}点</span>{" "}
                        <span className="text-ba-ink-soft">{getScoreRank(r.score)}</span>
                      </dd>
                    </dl>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Link だと a > button の入れ子になる */}
          <div className="space-y-3">
            <Button variant="accent" className="w-full" onClick={() => navigate("/regular")}>
              もう一度プレイ
            </Button>
            <Button variant="secondary" className="w-full" onClick={() => navigate("/")}>
              ホームに戻る
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as ResultState | null;

  // masterKey がないのはデプロイ前に開いた画面の再読み込みだけなので、結果がないのと同じに扱う
  if (!state?.results || !state.masterKey) {
    return (
      <div className="min-h-[calc(100dvh-var(--header-height))]">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="font-display text-2xl font-black text-ba-navy mb-8">結果</h1>
            <p className="text-ba-ink-soft mb-8">結果データがありません</p>
            <Button variant="primary" onClick={() => navigate("/")}>
              ホームに戻る
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <ResultContent results={state.results} masterKey={state.masterKey} />;
}

export default Result;
