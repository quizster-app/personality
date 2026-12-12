"use client";

import { ArrowLeft, ArrowRight, Clock, ListChecks } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { buildReport } from "@/lib/assessment/report";
import { decodeShare, encodeShare, scoreTest } from "@/lib/assessment/scoring";
import type { Answers } from "@/lib/assessment/types";
import type { Question, ReportCopy, TestDefinition } from "@/lib/schemas";
import { QuestionItem } from "./question-item";
import { ResultReport } from "./result-report";

type Stage = { kind: "intro" } | { kind: "answering"; page: number } | { kind: "result" };

interface Saved {
  answers: Answers;
  page: number;
}

const SHARE_PARAM = "r";

// Browser-only values are read through useSyncExternalStore so the server render
// (no hash, no storage) and the hydrated client agree, then update after hydration.
const subscribeHash = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};
const subscribeStorage = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};
const getHash = () => window.location.hash;
const noValue = () => null;

function parseSaved(raw: string | null): Saved | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Saved;
    const ok = parsed && typeof parsed.answers === "object" && Object.keys(parsed.answers).length > 0;
    return ok ? { answers: parsed.answers, page: Number(parsed.page) || 0 } : null;
  } catch {
    return null;
  }
}

/**
 * Runs a whole test in the browser: answering, scoring and the report.
 * Nothing is sent to a server. Progress is kept in localStorage; results live in the
 * URL fragment (#r=…), which browsers never send to servers and search engines don't index.
 */
export function Assessment({
  definition,
  questions,
  reportCopy,
  traitHrefs,
}: {
  definition: TestDefinition;
  questions: Question[];
  reportCopy: ReportCopy;
  traitHrefs: Record<string, string>;
}) {
  const storageKey = `quizster:${definition.slug}:progress:v1`;
  const ownKey = `quizster:${definition.slug}:own-results`;
  const input = useMemo(() => ({ test: definition, questions }), [definition, questions]);
  const pageCount = Math.ceil(questions.length / definition.itemsPerPage);

  const [stage, setStage] = useState<Stage>({ kind: "intro" });
  const [answers, setAnswers] = useState<Answers>({});
  const topRef = useRef<HTMLDivElement>(null);

  const hash = useSyncExternalStore(subscribeHash, getHash, () => "");
  const savedRaw = useSyncExternalStore(subscribeStorage, () => localStorage.getItem(storageKey), noValue);
  const saved = useMemo(() => parseSaved(savedRaw), [savedRaw]);

  // A valid result in the URL fragment is shown unless the visitor is answering.
  const encoded = new URLSearchParams(hash.slice(1)).get(SHARE_PARAM);
  const hashResult = useMemo(() => (encoded ? decodeShare(input, encoded) : null), [encoded, input]);
  const showResult = hashResult !== null && stage.kind !== "answering";
  // Results this browser tab produced itself aren't labeled "shared" after a reload.
  const isShared = showResult && !(sessionStorage.getItem(ownKey) ?? "").split(" ").includes(encoded ?? "");

  // Persist progress while answering (writing to an external system).
  useEffect(() => {
    if (stage.kind !== "answering") return;
    localStorage.setItem(storageKey, JSON.stringify({ answers, page: stage.page } satisfies Saved));
  }, [answers, stage, storageKey]);

  const scrollToTop = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  function start(resume: boolean) {
    if (resume && saved) {
      setAnswers(saved.answers);
      setStage({ kind: "answering", page: Math.min(saved.page, pageCount - 1) });
    } else {
      localStorage.removeItem(storageKey);
      setAnswers({});
      setStage({ kind: "answering", page: 0 });
    }
    scrollToTop();
  }

  function finish() {
    const code = encodeShare(scoreTest(input, answers));
    sessionStorage.setItem(ownKey, `${sessionStorage.getItem(ownKey) ?? ""} ${code}`.trim());
    localStorage.removeItem(storageKey);
    // replaceState doesn't fire "hashchange"; the setStage below re-renders and re-reads the hash.
    window.history.replaceState(null, "", `#${SHARE_PARAM}=${code}`);
    setStage({ kind: "result" });
    scrollToTop();
  }

  function retake() {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setAnswers({});
    setStage({ kind: "answering", page: 0 });
    scrollToTop();
  }

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;

  return (
    <div ref={topRef} className="scroll-mt-24" id="take-the-test">
      {stage.kind !== "answering" && !showResult && (
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <ListChecks className="size-4" aria-hidden /> {questions.length} statements
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden /> About {definition.estimatedMinutes} minutes
            </span>
          </div>
          <p className="mt-4 leading-relaxed">{definition.instructions}</p>
          <p className="mt-3 text-sm text-muted-foreground">
            Your answers stay in your browser. Nothing is sent to us or stored on a server.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {saved ? (
              <>
                <Button size="lg" onClick={() => start(true)}>
                  Resume ({Object.keys(saved.answers).length}/{questions.length} answered)
                  <ArrowRight className="size-4" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => start(false)}>
                  Start over
                </Button>
              </>
            ) : (
              <Button size="lg" onClick={() => start(false)}>
                Start the test
                <ArrowRight className="size-4" />
              </Button>
            )}
          </div>
        </div>
      )}

      {stage.kind === "answering" && (
        <AnsweringView
          page={stage.page}
          pageCount={pageCount}
          perPage={definition.itemsPerPage}
          questions={questions}
          options={definition.scale.options}
          answers={answers}
          answeredCount={answeredCount}
          onAnswer={(id, value) => setAnswers((prev) => ({ ...prev, [id]: value }))}
          onPage={(page) => {
            setStage({ kind: "answering", page });
            scrollToTop();
          }}
          onFinish={finish}
        />
      )}

      {showResult && (
        <ResultReport
          report={buildReport(definition, reportCopy, hashResult)}
          shareUrl={`${window.location.origin}${window.location.pathname}#${SHARE_PARAM}=${encoded}`}
          isShared={isShared}
          onRetake={retake}
          traitHrefs={traitHrefs}
        />
      )}
    </div>
  );
}

function AnsweringView({
  page,
  pageCount,
  perPage,
  questions,
  options,
  answers,
  answeredCount,
  onAnswer,
  onPage,
  onFinish,
}: {
  page: number;
  pageCount: number;
  perPage: number;
  questions: Question[];
  options: TestDefinition["scale"]["options"];
  answers: Answers;
  answeredCount: number;
  onAnswer: (id: string, value: number) => void;
  onPage: (page: number) => void;
  onFinish: () => void;
}) {
  const pageQuestions = questions.slice(page * perPage, (page + 1) * perPage);
  const pageComplete = pageQuestions.every((q) => answers[q.id] !== undefined);
  const isLast = page === pageCount - 1;
  const progress = Math.round((answeredCount / questions.length) * 100);

  return (
    <div>
      <div className="sticky top-0 z-10 md:top-16 -mx-4 mb-6 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border sm:px-4">
        <div className="flex justify-between text-sm">
          <span className="font-medium">
            Page {page + 1} of {pageCount}
          </span>
          <span className="tabular-nums text-muted-foreground">
            {answeredCount}/{questions.length} answered
          </span>
        </div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Test progress"
        >
          <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="space-y-4">
        {pageQuestions.map((q, i) => (
          <QuestionItem
            key={q.id}
            question={q}
            number={page * perPage + i + 1}
            options={options}
            value={answers[q.id]}
            onChange={(value) => onAnswer(q.id, value)}
          />
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <Button variant="outline" onClick={() => onPage(page - 1)} disabled={page === 0}>
          <ArrowLeft className="size-4" />
          Back
        </Button>
        {isLast ? (
          <Button onClick={onFinish} disabled={answeredCount < questions.length}>
            See my results
            <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button onClick={() => onPage(page + 1)} disabled={!pageComplete}>
            Next
            <ArrowRight className="size-4" />
          </Button>
        )}
      </div>
      {!pageComplete && <p className="mt-3 text-right text-xs text-muted-foreground">Answer every statement on this page to continue.</p>}
    </div>
  );
}
