"use client";

import { useId, useState } from "react";
import type { ComponentPropsWithRef } from "react";

import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";
import { BROWSER_ANALYTICS } from "@/lib/analytics/analytics";
import type { Analytics } from "@/lib/analytics/analytics";

/** The prompt's copy, from `STRINGS.feedback` in src/content/strings.ts. */
interface FeedbackPromptCopy {
  question: string;
  positiveLabel: string;
  negativeLabel: string;
  thanks: string;
}

interface FeedbackPromptProps extends ComponentPropsWithRef<"section"> {
  copy: FeedbackPromptCopy;
  /** Receives `feedback_sent`; tests pass their own instance. */
  analytics?: Analytics;
}

const SECTION_CLASSES =
  "flex flex-col gap-component-md rounded-lg border border-border-default bg-background-subtle p-component-lg";

const ANSWERS = [
  { isHelpful: true, icon: "thumbs-up", labelKey: "positiveLabel" },
  { isHelpful: false, icon: "thumbs-down", labelKey: "negativeLabel" },
] as const;

/** Asks whether the page was useful and sends the answer as `feedback_sent`. */
export function FeedbackPrompt({
  copy,
  analytics = BROWSER_ANALYTICS,
  className,
  ...props
}: FeedbackPromptProps) {
  const headingId = useId();
  const [isHelpful, setIsHelpful] = useState<boolean>();

  function handleAnswer(answer: boolean) {
    setIsHelpful(answer);
    analytics.track("feedback_sent", { is_helpful: answer });
  }

  return (
    <section
      aria-labelledby={headingId}
      className={[SECTION_CLASSES, className].filter(Boolean).join(" ")}
      {...props}
    >
      <h2 id={headingId} className="text-lg leading-tight font-semibold">
        {copy.question}
      </h2>
      <div className="flex flex-wrap gap-component-sm">
        {ANSWERS.map((answer) => (
          <Button
            key={answer.icon}
            aria-pressed={isHelpful === answer.isHelpful}
            onClick={() => {
              handleAnswer(answer.isHelpful);
            }}
          >
            <Icon name={answer.icon} />
            {copy[answer.labelKey]}
          </Button>
        ))}
      </div>
      <p role="status" className="text-sm leading-normal text-foreground-muted">
        {isHelpful === undefined ? null : copy.thanks}
      </p>
    </section>
  );
}
